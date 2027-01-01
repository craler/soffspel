import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import TickEvents from '../games/tick/events.js'
import TickGame from '../games/tick/game.js'

function playExtra(room,keys,bonus,expected){
  const stage=bonus.after
  const host=op=>room.act({op,key:room.host})
  const read=i=>room.act({op:'poll',key:keys[i]}).tick
  const submit=(i,value,version=room.version)=>room.act({op:'tick',key:keys[i],version,value})
  const event=(i,event,data={})=>submit(i,{event,...data})
  assert.notEqual(bonus.ask,bonus.show)
  const {ask,show}=bonus,version=room.version
  const radio=bonus.kind==='radio'
  room.g=JSON.parse(JSON.stringify(room.g))
  for(const i of keys.keys()){
    const hand=read(i)
    assert.equal(hand.bonusSeconds,90)
    assert.equal(hand.remainingMs,expected)
    assert.equal(hand.live.phase,radio?'broadcast':'blackout')
    assert.equal(hand.clue,undefined)
    assert.equal(hand.question,undefined)
    assert.equal(hand.skip,undefined)
    assert.throws(()=>event(i,'skip',{bid:0,stage,action:'propose'}))
    if(i!==ask&&i!==show){
      assert.deepEqual(hand.live,{phase:radio?'broadcast':'blackout',waiting:true})
      assert.throws(()=>event(i,'propose',{bid:0}))
      assert.throws(()=>event(i,radio?'scan':'pickup',{seq:1,frequency:900}))
    }
  }
  event(ask,'propose',{bid:0})
  for(const i of keys.keys())if(i!==show)assert.throws(()=>event(i,'buy',{bid:1}))
  event(show,'decline',{bid:1})
  if(radio){
    const {frequency}=read(ask).live
    assert.equal(read(show).live.frequency,undefined)
    assert.throws(()=>event(show,'tune',{frequency}))
    event(ask,'tune',{frequency})
    const digits=read(ask).live.code
    assert.match(digits,/^[0-9]{4}$/)
    assert.equal(read(show).live.code,undefined)
    event(show,'transmit',{digits,attempt:0})
  }else{
    assert.deepEqual(read(ask).live.positions,[0,1,2,3,4,5])
    assert.deepEqual(read(show).live.positions,[])
    assert.throws(()=>event(show,'pickup'))
    event(ask,'pickup')
    const {tiles}=host('poll').tick.live
    const digits=read(ask).live.order.map(mark=>tiles.find(v=>v.mark===mark).pair).join('')
    let seq=0
    for(const [x,y] of TickEvents.points)event(show,'aim',{seq:++seq,x,y})
    event(ask,'code',{digits,attempt:0})
  }
  assert.throws(()=>submit(ask,{event:'propose',bid:0},version))
  assert.equal(room.version,version+1)
  assert.equal(read(ask).live,undefined)
  assert.equal(read(ask).remainingMs,expected)
  assert.equal(read(ask).bonusSeconds,undefined)
}

for(let n=2;n<=8;n++){
  test('Par i tur med '+n+' spelare · en fråga åt gången under hela kortleken',()=>{
    const r=new Room(()=>1000)
    const keys=Array.from({length:n},(_,i)=>r.join('Test '+i))
    const host=(op,value)=>r.act({op,key:r.host,version:r.version,value})
    const hand=i=>r.act({op:'poll',key:keys[i]}).tick
    const seen=new Set(),draws=[]
    let after=1
    for(let k=0;k<15;k++){
      const level=k%5+1,extra=k%2?60:0
      const {tick:t}=host('start',{game:'tick',mode:'duo',level,extra})
      assert.equal(t.remainingMs,(TickGame.levels[level-1].seconds+(n>4?30:0)+extra)*1000)
      assert.equal(t.live,undefined)
      const bonus=t.extraTask
      const card=bonus?.kind||'none'
      assert.notEqual(card,draws.at(-1))
      draws.push(card)
      if(draws.length%3===0)assert.deepEqual(draws.slice(-3).sort(),['none','radio','uv'])
      if(bonus){
        assert.equal(bonus.after,after)
        after=3-after
      }
      const turns=keys.map(()=>0)
      for(const [stage,id] of t.modules.entries()){
        if(stage===bonus?.after)playExtra(r,keys,bonus,t.remainingMs+90000)
        const {ask,show}=t.duos[stage]
        assert.notEqual(ask,show)
        turns[ask]++
        turns[show]++
        if(stage<3) seen.add(id)
        else assert.equal(id,'wires')
        const version=r.version
        const send=(i,value)=>r.act({key:keys[i],version,op:'tick',value})
        for(const i of keys.keys()){
          const h=hand(i)
          assert.deepEqual(h.duos,t.duos)
          assert.equal(h.stage,stage)
          assert.equal('question' in h,i===ask)
          assert.equal('source' in h,i===ask)
          assert.equal('clue' in h,i===show)
          assert.equal('target' in h,i===show)
          assert.equal(h.roomHints,undefined)
          if(i!==ask) assert.throws(()=>r.act({key:keys[i],version,op:'inspect'}))
        }
        assert.equal(hand(ask).source,show)
        assert.equal(hand(show).target,ask)
        const choice=TickGame.solve(id,hand(ask).question,hand(show).clue,t.roomHints)
        const answer={choice,attempt:0}
        for(const i of keys.keys()) if(i!==ask) assert.throws(()=>send(i,answer),/tur/)
        assert.equal(send(ask,answer).version,version+1)
        assert.throws(()=>send(ask,answer),/ändrats/)
      }
      assert.ok(Math.max(...turns)-Math.min(...turns)<=1 && Math.min(...turns)>0)
      const result=host('poll').tick
      assert.equal(result.status,'won')
      assert.equal(result.cut.length,1)
      assert.equal(result.remainingMs,t.remainingMs+(bonus?90000:0))
      assert.equal(result.mistakes,0)
      host('reset')
    }
    assert.equal(seen.size,45)
    const old=r.version
    const normal=host('start',{game:'tick',mode:'live'}).tick
    assert.ok(normal.live)
    assert.equal(normal.duos,undefined)
    assert.throws(()=>r.act({key:keys[1],op:'tick',version:old,value:{choice:1,attempt:0}}))
    assert.ok(keys.every((_,i)=>hand(i).question&&hand(i).clue))
    host('reset')
    assert.throws(()=>host('start',{game:'tick',mode:'duo',extra:'60'}))
    assert.throws(()=>host('start',{game:'tick',mode:'duo',extra:600}))
  })
}

test('Ett hopp före ett extrauppdrag drar en minut och ger uppdragets 90 sekunder exakt en gång',()=>{
  for(const kind of ['uv','radio']){
    const room=new Room(()=>1000)
    const keys=['Lo','Bo','Kim'].map(name=>room.join(name))
    room.previousTick={mix:{remaining:[kind]}}
    const host=op=>room.act({op,key:room.host,version:room.version,value:{game:'tick',mode:'duo'}})
    const t=host('start').tick
    const {ask,show}=t.duos[0]
    const version=room.version
    const jump=(i,action,bid)=>room.act({op:'tick',key:keys[i],version,value:{event:'skip',stage:0,action,bid}})
    jump(show,'propose',0)
    jump(ask,'buy',1)
    assert.throws(()=>jump(ask,'buy',1))
    assert.equal(host('poll').tick.skipped,0)
    playExtra(room,keys,t.extraTask,t.remainingMs+30000)
    assert.equal(host('poll').tick.stage,1)
  }
})

test('Värden kan hoppa över när någon i paret är borta, men aldrig när båda är med',()=>{
  let now=1000
  const room=new Room(()=>now)
  const keys=['Lo','Bo','Kim'].map(name=>room.join(name))
  room.previousTick={mix:{remaining:['none']}}
  const host=(op,value)=>room.act({op,key:room.host,version:room.version,value})
  const poll=i=>room.act({op:'poll',key:keys[i],version:room.version})
  const t=host('start',{game:'tick',mode:'duo'}).tick
  const {ask,show}=t.duos[0]
  assert.throws(()=>host('tickSkip'),/på plats/)
  now+=16000
  for(const i of [0,1,2]) if(i!==show) poll(i)
  assert.throws(()=>room.act({op:'tickSkip',key:keys[ask],version:room.version}))
  // Ett obesvarat förslag från den som är kvar får inte stå i vägen.
  room.act({op:'tick',key:keys[ask],version:room.version,value:{event:'skip',stage:0,action:'propose',bid:0}})
  const before=host('poll')
  assert.equal(before.online[show],false)
  const after=host('tickSkip')
  assert.equal(after.version,before.version+1)
  assert.equal(after.tick.stage,1)
  assert.equal(after.tick.skipped,0)
  assert.equal(after.tick.remainingMs,before.tick.remainingMs-60000)
  // Bara ett hopp per runda, även för värden.
  now+=16000
  assert.throws(()=>host('tickSkip'))
  assert.throws(()=>room.act({op:'tickSkip',key:room.host,version:before.version}))
})

test('Värden kan inte hoppa över när högst en minut återstår',()=>{
  let now=1000
  const room=new Room(()=>now)
  for(const name of ['Lo','Bo']) room.join(name)
  room.previousTick={mix:{remaining:['none']}}
  const host=(op,value)=>room.act({op,key:room.host,version:room.version,value})
  const {remainingMs}=host('start',{game:'tick',mode:'duo'}).tick
  now+=remainingMs-60000
  assert.throws(()=>host('tickSkip'))
  assert.equal(host('poll').tick.stage,0)
})

test('Rummet behåller blandningen vid avbrott, nivåbyte och byte till Klurklubben',()=>{
  const room=new Room(()=>1000)
  room.join('Lo')
  room.join('Kim')
  const host=(op,value)=>room.act({op,key:room.host,version:room.version,value})
  const seen=[]
  for(let level=1;level<=3;level++){
    const t=host('start',{game:'tick',mode:'duo',level}).tick
    seen.push(t.extraTask?.kind||'none')
    host('reset')
    host('start',{game:'klur',pack:'text',level:2,count:5,seconds:40})
    host('reset')
    room.previousTick=JSON.parse(JSON.stringify(room.previousTick))
  }
  assert.deepEqual(seen.sort(),['none','radio','uv'])
})

test('Gamla val av UV eller radio följer nu rummets ordning även i en återöppnad lobby',()=>{
  const room=new Room(()=>1000)
  room.join('Lo')
  room.join('Kim')
  room.previousTick={mix:{remaining:['none','uv','radio']}}
  const host=(op,mode)=>room.act({op,key:room.host,version:room.version,value:{game:'tick',mode,level:2}})
  for(const [mode,kind] of [['duoUV',undefined],['duoRadio','uv'],['duoUV','radio']]){
    assert.equal(host('setup',mode).lobby.mode,'duo')
    const t=host('start',mode).tick
    assert.ok(t.duos)
    assert.equal(t.extraTask?.kind,kind)
    assert.equal(t.remainingMs,180000)
    host('reset')
  }
})

test('Startsidan, spelbyte och tidigare länkar väljer två aktiva utan att visa gruppvalen',async()=>{
  const code=await readFile(new URL('../games/tick/ui.js',import.meta.url),'utf8')
  for(const hash of ['','#tick','#tick-par','#klurklubben','#tick-radiorum']){
    const ui=runInNewContext(code+'\nTickUI',{
      TickGame,TickProps:{names:{}},location:{hash},RoomClient:{read:()=>null},
      btn:(id,label)=>'<button data-id="'+id+'">'+label+'</button>'
    })
    const config=ui.selection()
    assert.equal(config.mode,'duo')
    assert.equal(ui.summary(2),'Blandat · 03:00 · −5 s per fel')
    const menu=ui.levelMenu()
    assert.match(menu,/Välj svårighetsgrad/)
    assert.doesNotMatch(menu,/Par i tur|Test|duoMode|uvMode|radioMode|liveMode|airMode|normalMode/)
    for(const mode of ['duoUV','duoRadio','live','air',undefined]){
      ui.configure({game:'tick',level:4,mode,extra:60})
      assert.equal(ui.selection().mode,'duo')
      assert.equal(ui.selection().level,4)
      assert.equal(ui.selection().extra,60)
      assert.equal(ui.summary(4),'Nivå 4 · 03:00 · −10 s per fel')
      assert.equal(ui.summary(5),'Nivå 4 · 03:30 · −10 s per fel')
    }
  }
})
