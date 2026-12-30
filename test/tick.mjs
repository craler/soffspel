import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import TickGame from '../games/tick/game.js'

const marks=['Blixt','Dödskalle','Låga','Timglas']
const words=['blixten','dödskallen','lågan','timglaset']
const nouns=['en blixt','en dödskalle','en låga','ett timglas']
const wires=[...marks,'Stjärna','Måne','Krona','Nyckel']
const wireWords=[...words,'stjärnan','månen','kronan','nyckeln']
const palette=['#f64235','#36a5ff','#ffd33e','#30d58b','#cb81fc','#ff8e31','#f8f2de','#ff64b7']
const modules=['timers','radar','pairs','signal','switches','safe','route',
  'pressure','gears','punch','fuses','radio',
  'mirror','shadow','prism','scope','film','grid','focus',
  'balance','bolts','rings','coolant','belts','lockpick','springs',
  'pulse','relay','binary','antenna','patch','stamp','echo']
const cardLength={signal:3,route:5,pressure:2,gears:3}
const answerLength={switches:4,signal:3,safe:3,route:5,gears:3,fuses:4,radio:2}
const ids=n=>Array.from({length:n},(_,i)=>i)
const sorted=items=>items.slice().sort()
function incorrect(choice){
  if(!Array.isArray(choice)) return (choice+1)%4
  if(choice.length===5||(choice.length===4&&new Set(choice).size===4)) return choice.slice().reverse()
  return [choice[0]===0?1:0,...choice.slice(1)]
}

// En reproducerbar kortlek utan antaganden om hur många slumptal varje modul drar.
function seeded(t,seed=127){
  return t.mock.method(Math,'random',()=>((seed=seed*16807%2147483647)/2147483647))
}

function withModule(t,module,n=2,stage=0){
  const roll=seeded(t)
  const game=setup(n)
  for(let trial=0;trial<200;trial++){
    const initial=game.start()
    roll.mock.resetCalls()
    if(initial.tick.modules[stage]===module) return {...game,initial}
    game.act('reset')
  }
  assert.fail('Saknar testomgång för '+module)
}

function setup(n=3){
  let time=100000
  const room=new Room(()=>time)
  const keys=ids(n).map(i=>room.join('P'+i))
  const act=(op,key=room.host,value,version=room.version)=>room.act({op,key,value,version})
  const start=()=>act('start',room.host,'tick')
  const phone=i=>act('poll',keys[i]).tick
  const answer=(i,choice,attempt=0,version)=>act('tick',keys[i],{choice,attempt},version)
  const solution=i=>{
    const {modules,stage,question,source}=phone(i)
    return TickGame.solve(modules[stage],question,phone(source).clue,act('poll').tick.roomHints)
  }
  return {room,keys,act,start,phone,answer,solution,advance:ms=>{time+=ms}}
}

test('Samma klassiska skript och spelregler i webbläsaren som på servern',async()=>{
  const source=(await Promise.all(['optics','mechanics','signals','game'].map(file=>
    readFile(new URL('../games/tick/'+file+'.js',import.meta.url),'utf8')))).join('\n;\n')
  const local=runInNewContext(source+'\nTickGame')
  assert.deepEqual(Object.keys(local),Object.keys(TickGame))
  const g=local.start(2,100)
  const choice=local.solve(g.modules[0],local.view(g,0,100).question,local.view(g,1,100).clue,local.view(g,-1,100).roomHints)
  assert.equal(local.answer(g,0,{choice,attempt:0},100),false)
  assert.equal(local.view(g,-1,180099).remainingMs,1)
  assert.equal(local.view(g,-1,180100).status,'lost')
})

test('Tider väljs efter minsta, största eller exakt angivet sekundtal',()=>{
  const times=[19,59,5,9]
  assert.equal(TickGame.solve('timers','Vilken bomb smäller först?',times),2)
  assert.equal(TickGame.solve('timers','Vilken bomb smäller sist?',times),1)
  for(const [i,time] of ['19','59','05','09'].entries())
    assert.equal(TickGame.solve('timers','Vilken bomb visar 00:'+time+'?',times),i)
  assert.equal(TickGame.solve('timers','Vilken bomb visar 00:25?',times),-1)
})

test('Tryck kan jämföras åt båda håll. Skillnaden är alltid positiv och noll är en tillåten felgissning',t=>{
  for(let a=1;a<=9;a++) for(let b=1;b<=9;b++){
    if(a===b) continue
    assert.equal(TickGame.solve('pressure','Vilket tryck är högst?',[a,b]),a>b?a:b)
    assert.equal(TickGame.solve('pressure','Vilket tryck är lägst?',[a,b]),a<b?a:b)
    assert.equal(TickGame.solve('pressure','Hur stor är skillnaden?',[a,b]),a<b?b-a:a-b)
  }
  const {answer,solution,advance}=withModule(t,'pressure')
  assert.throws(()=>answer(0,10))
  assert.equal(answer(0,0).tick.mistakes,1)
  advance(1000)
  assert.deepEqual(answer(0,solution(0),1).tick.ready,[0])
})

test('Samtliga åtta kombinationer av mellanhjul fungerar för båda startriktningarna',()=>{
  const expected=['010','011','001','000','101','100','110','111']
  for(const [i,result] of expected.entries()){
    const clue=i.toString(2).padStart(3,'0').split('').map(Number)
    const directions=result.split('').map(Number)
    assert.deepEqual(TickGame.solve('gears','A går medurs. Hur går B, C och D?',clue),directions)
    assert.deepEqual(TickGame.solve('gears','A går moturs. Hur går B, C och D?',clue),directions.map(bit=>1-bit))
  }
})

test('Hålkort använder positionerna 1–9 i frågan och 0–8 i svaret. Endast ett hål ska överlappa',()=>{
  const question='Vilket hål delar vi av 1, 4, 6, 9?'
  assert.equal(TickGame.solve('punch',question,[0,1,2,4]),0)
  assert.equal(TickGame.solve('punch',question,[1,2,6,8]),8)
  assert.equal(TickGame.solve('punch',question,[1,2,4,6]),-1)
  assert.equal(TickGame.solve('punch',question,[0,1,2,3]),-1)
  assert.equal(TickGame.solve('punch','Vilket hål delar vi av 2, 4, 6, 8?',[0,3,4,6]),3)
})

test('Längdordning anger positioner från kortast eller längst och lämnar bilden orörd',()=>{
  const lengths=Object.freeze([7,3,9,1])
  assert.deepEqual(TickGame.solve('fuses','Kortast först. I vilken ordning?',lengths),[3,1,0,2])
  assert.deepEqual(TickGame.solve('fuses','Längst först. I vilken ordning?',lengths),[2,0,1,3])
  assert.equal(TickGame.solve('fuses','Kortast först. I vilken ordning?',[7,3,9,7]),-1)
})

test('TV:ns två olika UV-märken styr radiokanalens båda siffror och ändras inte vid omladdning',t=>{
  const channels=[9,1,4,5],combinations=new Set()
  for(let value=0;value<1000;value++){
    const serial=String(value).padStart(3,'0')
    const [a,b]=TickGame.uvMarks({serial})
    assert.ok(a!==b&&ids(4).includes(a)&&ids(4).includes(b))
    combinations.add([a,b].join(''))
    assert.deepEqual(TickGame.uvMarks({serial,wall:'7'}),[a,b])
    assert.deepEqual(TickGame.solve('radio','Vilken kanal visar UV-märkena?',channels,{serial}),[channels[a],channels[b]])
    assert.deepEqual(TickGame.solve('radio','Vilken kanal blir det baklänges?',channels,{serial}),[channels[b],channels[a]])
  }
  assert.equal(combinations.size,12)
  assert.equal(TickGame.solve('radio','Vilken kanal visar UV-märkena?',channels),-1)
  const {room,answer,solution,phone,advance}=withModule(t,'radio')
  const before=solution(0)
  const miss=answer(0,[0,0])
  assert.equal(miss.tick.mistakes,1)
  assert.deepEqual(miss.tick.lastWrong,[0,0])
  room.g=JSON.parse(JSON.stringify(room.g))
  assert.deepEqual(solution(0),before)
  assert.equal('roomHints' in phone(0),false)
  advance(1000)
  assert.deepEqual(answer(0,before,1).tick.ready,[0])
})

test('Varje märke kan efterfrågas i varje riktning och kopplas till en siffra eller kabel',()=>{
  assert.deepEqual(TickGame.marks,marks)
  assert.deepEqual(TickGame.wireMarks,wires)
  for(let offset=0;offset<4;offset++){
    const clue=marks.map((_,i)=>marks[(i+offset)%4])
    for(const [i,word] of words.entries())
      assert.equal(TickGame.solve('radar','Var är bomben med '+word+'?',clue),(i+4-offset)%4)
  }
  const digits=[9,2,0,8],hints={wall:'6',serial:'083',cables:[3,6,2,7,0,4,1,5]}
  for(const [i,word] of words.entries())
    assert.deepEqual(TickGame.solve('safe','Vilken siffra har '+word+'?',digits,hints),[digits[i],6,3])
  for(const [i,word] of wireWords.entries())
    assert.equal(TickGame.solve('wires','Vilken bokstav hör till '+word+'?',wires.slice().reverse(),hints),hints.cables[7-i])
  assert.equal(TickGame.solve('safe','Vilken siffra har lågan?',digits),-1)
  assert.equal(TickGame.solve('wires','Vilken bokstav hör till månen?',wires),-1)
})

test('Båda frågetyperna fungerar för alla sex par, även diagonalerna',()=>{
  const pairs=['01','13','23','02','03','12']
  assert.deepEqual(TickGame.pairs,pairs)
  for(const [choice,pair] of pairs.entries()){
    for(const [i,mark] of marks.entries()){
      const singles=marks.filter(other=>other!==mark)
      const clue=marks.map((_,j)=>pair.includes(String(j))?mark:singles.pop())
      assert.equal(TickGame.solve('pairs','Vilka två bomber har samma märke?',clue),choice)
      assert.equal(TickGame.solve('pairs','Vilka två bomber har '+nouns[i]+'?',clue),choice)
      assert.equal(TickGame.solve('pairs','Vilka två bomber har '+nouns[(i+1)%4]+'?',clue),-1)
    }
  }
})

test('Båda signalriktningarna och alla brytarlägen ger rätt sekvens utan att ändra kortet',()=>{
  const signals=Object.freeze(['Dödskalle','Blixt','Timglas'])
  assert.deepEqual(TickGame.solve('signal','I vilken ordning blinkar märkena?',signals),[1,0,3])
  assert.deepEqual(TickGame.solve('signal','Vilken är ordningen baklänges?',signals),[3,0,1])
  assert.deepEqual(TickGame.solve('signal','Vilken är ordningen baklänges?',['Låga','Blixt','Låga']),[2,0,2])
  for(let i=1;i<15;i++){
    const clue=Object.freeze(i.toString(2).padStart(4,'0').split('').map(Number))
    assert.deepEqual(TickGame.solve('switches','Vilka pilar pekar upp?',clue),clue)
    assert.deepEqual(TickGame.solve('switches','Vilka pilar pekar ner?',clue),clue.map(x=>1-x))
    assert.deepEqual(TickGame.solve('switches','Vilka brytare ska stå ner?',clue),clue.map(x=>1-x))
  }
})

test('Spåret kan läsas åt båda håll. Radbyte, diagonal, hopp och upprepade rutor avvisas',t=>{
  const path=Object.freeze([0,1,4,3,6])
  const forward='Hur går spåret från A till B?',back='Hur går spåret från B till A?'
  assert.deepEqual(TickGame.solve('route',forward,path),path)
  assert.deepEqual(TickGame.solve('route',back,path),[6,3,4,1,0])
  const {phone,solution,answer,advance}=withModule(t,'route',8)
  const before=phone(0)
  for(const bad of [null,'01436',[0,1,4,3],[0,1,4,3,6,7],[0,1,2,3,4],[0,3,4,8,7],
    [0,2,5,4,7],[0,3,4,3,6],[-1,0,1,4,3],[6,7,8,9,10],[0,1,4,3,'6'],[0,1,4,3,6.5]]){
    assert.equal(TickGame.solve('route',forward,bad),-1)
    assert.throws(()=>answer(0,bad))
  }
  assert.deepEqual(phone(0),before)
  const correct=solution(0)
  const miss=answer(0,correct.slice().reverse())
  assert.equal(miss.tick.remainingMs,205000)
  assert.equal(miss.tick.mistakes,1)
  advance(1000)
  assert.throws(()=>answer(0,correct))
  assert.deepEqual(answer(0,correct,1).tick.ready,[0])
})

test('Bara värden startar och avbryter, bara mobilerna löser låsen',()=>{
  for(const n of [0,1,2.5,9]) assert.throws(()=>TickGame.start(n))
  const {room,keys,act,start}=setup(1)
  assert.throws(start)
  room.join('P1')
  assert.throws(()=>act('start'))
  assert.throws(()=>act('start',keys[0],'tick'))
  const initial=start()
  assert.throws(()=>room.join('P2'))
  for(const op of ['start','next','prev','revealChain','skip','remove','tick'])
    assert.throws(()=>act(op,room.host,{choice:0,attempt:0}))
  for(const op of ['start','send','leave','close','reset']) assert.throws(()=>act(op,keys[0]))
  assert.deepEqual(act('poll'),initial)
  assert.deepEqual(act('close'),{closed:true})
  assert.equal(room.g,null)
})

function checkBomb(tick,n){
  assert.ok([0,1,2,3].includes(tick.model))
  assert.ok(Number.isInteger(tick.seed)&&tick.seed>=0&&tick.seed<=65535)
  assert.equal(tick.colors.length,n)
  assert.equal(new Set(tick.colors).size,n)
  assert.ok(tick.colors.every(color=>palette.includes(color)))
  assert.equal(tick.modules.length,4)
  assert.equal(new Set(tick.modules).size,4)
  assert.equal(tick.modules[3],'wires')
  assert.ok(tick.modules.slice(0,3).every(id=>modules.includes(id)))
  const {serial,wall,cables}=tick.roomHints
  assert.match(serial,/^\d{3}$/)
  assert.equal(new Set(serial).size,3)
  assert.match(wall,/^\d$/)
  assert.deepEqual(sorted(cables),ids(n))
  if(n>2) assert.notDeepEqual(cables,ids(n))
}

test('TV-ledtrådarna är privata för värden och kartan är omblandad även när kortleken behåller sin ordning',t=>{
  t.mock.method(Math,'random',()=>0.99999)
  const {act,start,phone}=setup(8)
  const {tick}=start()
  checkBomb(tick,8)
  assert.equal(tick.model,3)
  assert.equal(tick.roomHints.serial,'012')
  assert.equal(tick.roomHints.wall,'9')
  assert.equal(tick.seed,65535)
  const original=structuredClone(tick.roomHints)
  tick.roomHints.cables.reverse()
  tick.roomHints.wall='1'
  assert.deepEqual(act('poll').tick.roomHints,original)
  assert.equal('roomHints' in phone(1),false)
})

test('Modell och trio varierar även när värden startar om och slumpen är konstant',t=>{
  t.mock.method(Math,'random',()=>0.5)
  assert.deepEqual(TickGame.palette,palette)
  assert.deepEqual(TickGame.models,['Klassikern','Kassaskåpet','Reaktorn','Väckarklockan'])
  const {act,start}=setup(8)
  const a=start().tick
  act('reset')
  const b=start().tick
  checkBomb(b,8)
  assert.notEqual(b.model,a.model)
  assert.notDeepEqual(sorted(b.modules),sorted(a.modules))
  const old=Object.freeze({model:a.model,modules:Object.freeze(a.modules.slice().reverse())})
  const c=TickGame.start(8,0,old)
  assert.notEqual(c.model,a.model)
  assert.notDeepEqual(sorted(c.modules),sorted(a.modules))
})

test('Ingen gåta upprepas på elva rundor, även när värden byter spel däremellan',t=>{
  const roll=seeded(t)
  assert.deepEqual(sorted(TickGame.challenges),sorted(modules))
  assert.equal(new Set(modules).size,33)
  const {act,start}=setup(4)
  const models=new Set()
  let previous
  for(let deck=0;deck<5;deck++){
    const seen=[]
    for(let i=0;i<11;i++){
      const {tick}=start()
      roll.mock.resetCalls()
      checkBomb(tick,4)
      assert.ok(!('remaining' in tick))
      if(previous){
        assert.notEqual(tick.model,previous.model)
        for(const id of tick.modules.slice(0,3)) assert.ok(!previous.modules.includes(id))
      }
      seen.push(...tick.modules.slice(0,3))
      models.add(tick.model)
      previous=tick
      act('reset')
      if(i===4){act('start');act('reset')}
    }
    assert.deepEqual(sorted(seen),sorted(modules))
  }
  assert.equal(models.size,4)
})

function checkPuzzle(module,clue,question,n){
  if(TickGame.kits[module]){
    const kit=TickGame.kits[module]
    assert.ok(kit.title && kit.lead && kit.help)
    assert.ok(Array.isArray(clue)&&clue.length>0&&clue.every(Number.isInteger))
    assert.ok(typeof question==='string'&&question.trim())
    assert.equal(typeof kit.mount,'function')
    assert.equal(typeof kit.picture,'function')
    return
  }
  const length=module==='wires'?n:cardLength[module]??4
  assert.equal(clue.length,length)
  assert.equal(typeof question,'string')
  if(module==='route'){
    assert.ok(['Hur går spåret från A till B?','Hur går spåret från B till A?'].includes(question))
    assert.equal(new Set(clue).size,5)
    assert.ok(clue.every(x=>Number.isInteger(x)&&x>=0&&x<=8))
    const steps=clue.slice(1).map((next,i)=>{
      const current=clue[i],distance=Math.abs(next-current)
      assert.ok(distance===3||(distance===1&&Math.floor(next/3)===Math.floor(current/3)))
      return distance
    })
    assert.ok(steps.slice(1).filter((step,i)=>step!==steps[i]).length>=2)
  }else if(module==='gears'){
    assert.ok(clue.every(x=>x===0||x===1))
    assert.ok(['A går medurs. Hur går B, C och D?','A går moturs. Hur går B, C och D?'].includes(question))
  }else if(module==='signal'){
    assert.ok(clue.every(mark=>marks.includes(mark)))
    assert.notEqual(clue[0],clue[1])
    assert.notEqual(clue[1],clue[2])
    assert.ok(['I vilken ordning blinkar märkena?','Vilken är ordningen baklänges?'].includes(question))
  }else if(module==='switches'){
    assert.deepEqual(sorted([...new Set(clue)]),[0,1])
    assert.ok(['Vilka pilar pekar upp?','Vilka pilar pekar ner?'].includes(question))
  }else{
    assert.equal(new Set(clue).size,module==='pairs'?3:length)
    if(module==='timers'){
      assert.ok(clue.every(s=>Number.isInteger(s)&&s>=5&&s<=59))
      assert.match(question,/^Vilken bomb (smäller (först|sist)|visar 00:\d{2})\?$/)
    }else if(module==='punch'){
      assert.deepEqual(clue,sorted(clue))
      assert.ok(clue.every(x=>Number.isInteger(x)&&x>=0&&x<=8))
      assert.match(question,/^Vilket hål delar vi av [1-9], [1-9], [1-9], [1-9]\?$/)
      const mask=question.match(/\d/g).map(x=>Number(x)-1)
      assert.deepEqual(mask,sorted([...new Set(mask)]))
      assert.equal(clue.filter(x=>mask.includes(x)).length,1)
    }else if(['pressure','fuses','radio'].includes(module)){
      assert.ok(clue.every(x=>Number.isInteger(x)&&x>=1&&x<=9))
      if(module==='pressure') assert.ok(['Vilket tryck är högst?','Vilket tryck är lägst?','Hur stor är skillnaden?'].includes(question))
      if(module==='fuses') assert.ok(['Kortast först. I vilken ordning?','Längst först. I vilken ordning?'].includes(question))
      if(module==='radio') assert.ok(['Vilken kanal visar UV-märkena?','Vilken kanal blir det baklänges?'].includes(question))
    }else if(module==='safe'){
      assert.ok(clue.every(s=>Number.isInteger(s)&&s>=0&&s<=9))
      assert.ok(words.some(word=>question==='Vilken siffra har '+word+'?'))
    }else if(module==='wires'){
      assert.ok(clue.every(mark=>wires.includes(mark)))
      assert.ok(wireWords.some(word=>question==='Vilken bokstav hör till '+word+'?'))
    }else{
      assert.ok(clue.every(mark=>marks.includes(mark)))
      if(module==='radar') assert.ok(words.some(word=>question==='Var är bomben med '+word+'?'))
      else assert.ok(['samma märke',...nouns].some(noun=>question==='Vilka två bomber har '+noun+'?'))
    }
  }
}

for(let n=2;n<=8;n++) test(`Alla ${n} spelare behöver varandras ledtrådar i varje modul`,t=>{
  const played=new Set()
  const roll=seeded(t,n)
  const {keys,act,start,phone,answer,advance}=setup(n)
  for(let run=0;run<11;run++){
    if(run) act('reset')
    const initial=start()
    roll.mock.resetCalls()
    let version=initial.version
    const {model,seed,colors,modules:order,roomHints}=initial.tick
    const common={model,seed,colors,modules:order,mistakes:0}
    const duration=n>4?210000:180000
    checkBomb(initial.tick,n)
    const helped=keys.map(()=>new Set()),cut=[]
    for(let stage=0;stage<4;stage++){
      const module=order[stage]
      played.add(module)
      const tv=act('poll').tick
      const state={...common,status:'playing',stage,remainingMs:duration-1000*stage,ready:[],cut:[]}
      assert.deepEqual(tv,{...state,roomHints})
      const phones=keys.map((_,i)=>phone(i))
      assert.equal(new Set(phones.map(p=>JSON.stringify(p.clue))).size,n)
      if(module==='route'){
        const paths=phones.map(p=>[p.clue.join(''),p.clue.slice().reverse().join('')].sort()[0])
        assert.equal(new Set(paths).size,n)
      }
      for(const [i,p] of phones.entries()){
        const {clue,question,target,source}=p
        assert.deepEqual(p,{...state,clue,question,target,source,attempt:0,lastWrong:null,retryMs:0})
        checkPuzzle(module,clue,phones[target].question,n)
        assert.notEqual(i,target)
        assert.equal(phones[target].source,i)
        assert.equal(phones[source].target,i)
        helped[i].add(target)
        assert.equal(helped[i].size,Math.min(n-1,stage+1))
      }
      advance(1000)
      for(const [i,p] of phones.entries()){
        const choice=TickGame.solve(module,p.question,phones[p.source].clue,roomHints)
        const limit={timers:4,radar:4,pairs:6,wires:n,pressure:10,punch:9}[module]
        const kit=TickGame.kits[module]
        if(kit) assert.ok(kit.valid(choice),module)
        else if(limit) assert.ok(Number.isInteger(choice)&&choice>=0&&choice<limit)
        else assert.equal(choice.length,answerLength[module])
        assert.throws(()=>answer(i,kit?null:limit??0,0,version))
        const result=answer(i,choice,0,version)
        if(module==='wires') cut.push(choice)
        assert.deepEqual(result.tick.cut,cut)
        if(i<n-1){
          assert.equal(result.version,version)
          assert.deepEqual(result.tick.ready,ids(i+1))
          assert.deepEqual(result.tick.clue,p.clue)
          assert.equal(result.tick.question,p.question)
          assert.equal(result.tick.target,p.target)
        }else{
          assert.equal(result.version,version+1)
          assert.throws(()=>answer(0,choice,0,version),/ändrats/)
        }
        assert.throws(()=>answer(i,choice,0,version))
      }
      version++
    }
    advance(duration)
    const final=act('poll')
    assert.equal(final.version,version)
    const complete={...common,status:'won',stage:3,remainingMs:duration-4000,ready:ids(n),cut}
    assert.deepEqual(final.tick,{...complete,roomHints})
    assert.deepEqual(sorted(cut),ids(n))
    assert.deepEqual(phone(0),complete)
    assert.throws(()=>answer(0,0))
  }
  assert.deepEqual(sorted([...played]),sorted([...modules,'wires']))
})

test('En miss kostar fem sekunder en gång och spärrar bara den egna mobilen',t=>{
  const {keys,act,initial,phone,solution,answer,advance}=withModule(t,'timers',3)
  const {version}=initial
  const correct=solution(0),wrong=incorrect(correct)
  const before=phone(0)
  for(const value of [null,1,{},[0],{choice:correct},{choice:correct,attempt:'0'},
    ...[-1,10,0.5,'1',null].map(choice=>({choice,attempt:0}))])
    assert.throws(()=>act('tick',keys[0],value))
  assert.deepEqual(phone(0),before)
  const miss=answer(0,wrong)
  assert.equal(miss.version,version)
  assert.deepEqual(miss.tick,{...before,remainingMs:175000,mistakes:1,attempt:1,lastWrong:wrong,retryMs:1000})
  assert.equal(phone(1).lastWrong,null)
  assert.equal(phone(1).attempt,0)
  assert.equal(answer(1,solution(1),0,version).version,version)
  advance(999)
  assert.equal(phone(0).retryMs,1)
  assert.throws(()=>answer(0,wrong,1))
  assert.throws(()=>answer(0,correct,1))
  advance(1)
  assert.throws(()=>answer(0,wrong,0))
  assert.equal(phone(0).mistakes,1)
  assert.equal(phone(0).remainingMs,174000)
  assert.deepEqual(answer(0,correct,1).tick.ready,[1,0])
  const next=answer(2,solution(2),0,version)
  assert.equal(next.tick.mistakes,1)
  assert.equal(next.tick.remainingMs,174000)
  assert.equal(phone(0).lastWrong,null)
  assert.equal(phone(0).attempt,0)
  assert.throws(()=>answer(0,wrong,0,version))
})

for(const [id,limit] of Object.entries({switches:2,signal:4,gears:2,radio:10,fuses:4}))
test('Listor med fel längd eller ogiltiga värden avvisas i '+id,t=>{
  const {answer,phone,solution}=withModule(t,id)
  const correct=solution(0),before=phone(0)
  assert.equal(correct.length,answerLength[id])
  for(const bad of [null,1,correct.join(''),correct.slice(1),[...correct,0],Array(correct.length),
    ...[false,'0',-1,0.5,null,limit].map(x=>[x,...correct.slice(1)])])
    assert.throws(()=>answer(0,bad))
  if(id==='fuses') assert.throws(()=>answer(0,[0,1,1,3]))
  assert.deepEqual(phone(0),before)
  const wrong=incorrect(correct),expected=wrong.slice()
  const miss=answer(0,wrong)
  wrong.fill(77)
  miss.tick.lastWrong.fill(99)
  assert.deepEqual(phone(0).lastWrong,expected)
  assert.equal(phone(0).mistakes,1)
})

test('Varje mobil får vända en gång under kodlåset utan att påverka tid, svar eller version',t=>{
  const {room,keys,act,initial,phone,solution,answer,advance}=withModule(t,'safe',2,1)
  const inspect=i=>act('inspect',keys[i])
  assert.throws(()=>inspect(0))
  answer(0,solution(0))
  answer(1,solution(1))
  advance(2345)
  const before=act('poll')
  const task=phone(0),other=phone(1),choices=[solution(0),solution(1)]
  assert.throws(()=>act('inspect',room.host))
  assert.throws(()=>act('inspect',keys[0],undefined,initial.version),/ändrats/)
  const result=inspect(0)
  assert.equal(result.version,before.version)
  assert.deepEqual(result.tick,{...task,inspected:true})
  assert.equal('roomHints' in result.tick,false)
  assert.equal('inspections' in result.tick,false)
  assert.deepEqual(inspect(0),result)
  assert.deepEqual(phone(1),other)
  assert.deepEqual(act('poll').tick,{...before.tick,inspections:1})
  assert.deepEqual(inspect(1).tick,{...other,inspected:true})
  assert.deepEqual(phone(0),result.tick)
  assert.deepEqual(act('poll').tick,{...before.tick,inspections:2})
  assert.equal(room.version,before.version)
  assert.equal(room.g.deadline,280000)
  const first=answer(0,choices[0],0,before.version)
  assert.equal(first.tick.inspected,true)
  assert.equal(first.tick.mistakes,0)
  const next=answer(1,choices[1],0,before.version)
  assert.equal(next.version,before.version+1)
  assert.equal(next.tick.stage,2)
  assert.equal(next.tick.remainingMs,before.tick.remainingMs)
  assert.equal('inspected' in next.tick,false)
  assert.equal('inspections' in act('poll').tick,false)
  assert.throws(()=>inspect(1))
  answer(0,solution(0))
  answer(1,solution(1))
  assert.throws(()=>inspect(0))
  assert.throws(()=>act('inspect',keys[0],undefined,before.version),/ändrats/)
})

test('En begäran att vända precis när tiden går ut visar slutresultatet bara en gång',t=>{
  const {keys,initial:{version},act,advance}=withModule(t,'safe')
  advance(180000)
  const result=act('inspect',keys[0])
  assert.equal(result.version,version+1)
  assert.equal(result.tick.status,'lost')
  assert.equal(result.tick.inspected,undefined)
  assert.equal(result.tick.roomHints,undefined)
  assert.equal(act('poll').tick.inspections,undefined)
  assert.throws(()=>act('inspect',keys[1]))
  assert.equal(act('poll').version,version+1)
})

test('Kodlåset kräver både bilden och två ledtrådar från rummet i rätt ordning',t=>{
  const {initial:{tick},solution,answer,phone,advance}=withModule(t,'safe')
  const correct=solution(0)
  assert.deepEqual(correct.slice(1),[Number(tick.roomHints.wall),Number(tick.roomHints.serial[2])])
  for(const bad of [correct.join(''),correct[0],correct.slice(1),[...correct,0],[0,'5',3],[10,2,3],[-1,2,3]])
    assert.throws(()=>answer(0,bad))
  for(let pos=0;pos<3;pos++){
    const wrong=correct.slice()
    wrong[pos]=(wrong[pos]+1)%10
    const result=answer(0,wrong,pos)
    assert.equal(result.tick.mistakes,pos+1)
    assert.deepEqual(result.tick.ready,[])
    assert.equal('roomHints' in result.tick,false)
    advance(1000)
  }
  assert.equal(phone(0).remainingMs,162000)
  assert.deepEqual(answer(0,correct,3).tick.ready,[0])
})

test('Fel kabel förblir hel. En kapad kabel kan inte ge fler poäng eller straff',()=>{
  const {room,keys,start,solution,answer,phone,advance,act}=setup(4)
  start()
  for(let stage=0;stage<3;stage++) for(const i of ids(keys.length)) answer(i,solution(i))
  const {version}=room
  const choices=keys.map((_,i)=>solution(i))
  assert.deepEqual(sorted(choices),ids(4))
  const miss=answer(1,choices[0])
  assert.equal(miss.tick.mistakes,1)
  assert.deepEqual(miss.tick.cut,[])
  assert.deepEqual(answer(0,choices[0]).tick.cut,[choices[0]])
  advance(1000)
  assert.throws(()=>answer(1,choices[0],1),/redan klippt/)
  assert.throws(()=>answer(0,choices[0]))
  assert.equal(room.version,version)
  const before=phone(1)
  room.g=JSON.parse(JSON.stringify(room.g))
  assert.deepEqual(phone(1),before)
  assert.deepEqual(answer(1,choices[1],1).tick.cut,choices.slice(0,2))
  assert.equal(act('poll').tick.mistakes,1)
  const copy=phone(1)
  copy.cut.length=0
  copy.modules.length=0
  copy.colors.fill('x')
  assert.deepEqual(act('poll').tick.cut,choices.slice(0,2))
  assert.deepEqual(phone(0).modules,before.modules)
  assert.deepEqual(phone(0).colors,before.colors)
  answer(3,choices[3])
  const win=answer(2,choices[2])
  assert.equal(win.tick.status,'won')
  assert.deepEqual(win.tick.cut,[choices[0],choices[1],choices[3],choices[2]])
})

for(const end of ['poll','svar','tidsstraff']) test('Förlust registreras en gång vid '+end,t=>{
  const {act,initial,answer,solution,advance}=withModule(t,'timers')
  const {version,tick}=initial
  answer(1,solution(1))
  const correct=solution(0)
  advance(end==='tidsstraff'?176000:180000)
  const last=end==='poll'?act('poll'):answer(0,end==='svar'?correct:incorrect(correct))
  assert.equal(last.version,version+1)
  const {roomHints,...publicPart}=tick
  const lost={...publicPart,status:'lost',remainingMs:0,ready:[1],mistakes:end==='tidsstraff'?1:0}
  assert.deepEqual(last.tick,end==='poll'?{...lost,roomHints}:lost)
  advance(10000)
  assert.throws(()=>answer(0,correct))
  assert.equal(act('poll').version,last.version)
  assert.deepEqual(act('poll').tick,{...lost,roomHints})
  assert.equal(act('reset').tick,undefined)
})

test('En sovande mobil återfår sin uppgift, tiden går och ingen kan hoppas över',()=>{
  const {act,start,answer,solution,advance,phone}=setup(2)
  const {version}=start()
  const first=phone(0)
  answer(1,solution(1))
  advance(16000)
  assert.deepEqual(act('poll').online,[false,false])
  assert.throws(()=>act('skip'))
  assert.deepEqual(phone(0),{...first,remainingMs:164000,ready:[1]})
  assert.deepEqual(act('poll').online,[true,false])
  assert.equal(answer(0,solution(0),0,version).tick.stage,1)
})

for(const older of [true,false]) test('Äldre runda migreras en enda gång utan extra tid, '+(older?'siffror':'bildkort'),t=>{
  const {room,act,phone,solution,answer,advance}=withModule(t,'radar',2,1)
  answer(0,solution(0))
  const {version}=answer(1,solution(1))
  answer(0,incorrect(solution(0)))
  const previous=phone(0)
  for(const key of ['modules','model','seed','colors','cut','roomHints']) delete room.g[key]
  room.g.deadline-=60000
  if(older) for(const seat of room.g.seats){
    seat.clue=1
    delete seat.question
  }
  advance(9000)
  const reloaded=act('poll')
  assert.equal(reloaded.version,version+1)
  checkBomb(reloaded.tick,2)
  assert.deepEqual(reloaded.tick.modules,['timers','radar','pairs','wires'])
  assert.equal(reloaded.tick.stage,1)
  assert.equal(reloaded.tick.mistakes,1)
  assert.equal(reloaded.tick.remainingMs,106000)
  const first=phone(0)
  assert.equal(first.clue.length,4)
  if(!older){
    assert.deepEqual(first.clue,previous.clue)
    assert.equal(first.question,previous.question)
    assert.equal(first.attempt,1)
  }
  assert.throws(()=>answer(0,1,0,version),/ändrats/)
  first.clue[0]='Ändrad'
  assert.notEqual(phone(0).clue[0],'Ändrad')
  assert.deepEqual(act('poll'),reloaded)
  assert.deepEqual(answer(0,solution(0),first.attempt).tick.ready,[0])
})

test('Samma platser mellan spelen, sena eller felriktade svar påverkar ingen ny runda',()=>{
  const {room,keys,act,start,answer,advance}=setup()
  const lobby=act('poll')
  const a=start()
  advance(180001)
  const reset=act('reset')
  assert.equal(room.g,null)
  assert.deepEqual(reset.names,lobby.names)
  assert.deepEqual(reset.avatars,lobby.avatars)
  const relay=act('start')
  assert.equal(relay.step,0)
  assert.throws(()=>answer(0,0,0,a.version))
  assert.throws(()=>answer(0,0))
  assert.deepEqual(act('poll'),{...relay,online:[true,false,false]})
  act('reset')
  const b=start()
  assert.throws(()=>act('send',keys[0],'data:image/png;base64,AAAA',relay.version))
  assert.throws(()=>act('reset',room.host,undefined,a.version))
  assert.throws(()=>answer(0,0,0,a.version))
  assert.deepEqual(act('poll'),b)
})

test('Varje moment kan övas lokalt utan att ett TV-rum eller andra spelare behövs',()=>{
  assert.throws(()=>TickGame.exercise('okänt'))
  for(const id of [...modules,'wires']){
    for(const model of [0,1,2,3]){
      const g=TickGame.exercise(id,model,1234)
      const tv=TickGame.view(g,-1,1234)
      assert.deepEqual(tv.modules,[id])
      assert.equal(tv.model,model)
      const selections=[]
      for(let i=0;i<g.order.length;i++){
        const t=TickGame.view(g,i,1234)
        const buddy=TickGame.view(g,t.source,1234)
        const choice=TickGame.solve(id,t.question,buddy.clue,tv.roomHints)
        assert.notEqual(choice,-1)
        if(id==='wires')selections.push(choice)
        TickGame.answer(g,i,{attempt:0,choice},1234)
      }
      assert.equal(g.status,'won')
      assert.deepEqual(g.cut,selections)
      if(id==='wires')assert.equal(new Set(selections).size,4)
    }
  }
})
