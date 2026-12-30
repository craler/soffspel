import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import TickGame from '../games/tick/game.js'

function setup(n=3){
  let time=100000
  const room=new Room(()=>time)
  const keys=Array.from({length:n},(_,i)=>room.join('P'+i))
  const act=(op,key=room.host,value,version=room.version)=>room.act({op,key,value,version})
  const start=()=>act('start',room.host,'tick')
  const phone=i=>act('poll',keys[i]).tick
  const answer=(i,choice,attempt=0,version)=>act('tick',keys[i],{choice,attempt},version)
  const solution=i=>phone(phone(i).source).clue
  return {room,keys,act,start,phone,answer,solution,advance:ms=>{time+=ms}}
}

test('TICK! kan laddas som vanligt skript och spelas med samma tidsregler som på servern',async()=>{
  const source=await readFile(new URL('../games/tick/game.js',import.meta.url),'utf8')
  const local=runInNewContext(source+'\nTickGame')
  assert.deepEqual(Object.keys(local),Object.keys(TickGame))
  const g=local.start(2,100)
  assert.equal(local.answer(g,0,{choice:local.view(g,1,100).clue,attempt:0},100),false)
  assert.equal(local.view(g,-1,120099).remainingMs,1)
  assert.equal(local.view(g,-1,120100).status,'lost')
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

for(let n=2;n<=8;n++) test(`Alla ${n} spelare behöver varandras ledtrådar i varje steg`,()=>{
  const {keys,act,start,phone,answer,advance}=setup(n)
  let {version}=start()
  const helped=keys.map(()=>new Set())
  for(let stage=0;stage<3;stage++){
    const tv=act('poll').tick
    assert.deepEqual(tv,{status:'playing',stage,remainingMs:120000-1000*stage,ready:[],mistakes:0})
    const phones=keys.map((_,i)=>phone(i))
    for(const [i,p] of phones.entries()){
      const {clue,target,source}=p
      assert.deepEqual(p,{...tv,clue,target,source,attempt:0,lastWrong:null,retryMs:0})
      assert.ok(Number.isInteger(clue)&&clue>=0&&clue<4)
      assert.notEqual(i,target)
      assert.equal(phones[target].source,i)
      assert.equal(phones[source].target,i)
      helped[i].add(target)
      assert.equal(helped[i].size,Math.min(n-1,stage+1))
    }
    advance(1000)
    for(const [i,p] of phones.entries()){
      const choice=phones[p.source].clue
      const result=answer(i,choice,0,version)
      if(i<n-1){
        assert.equal(result.version,version)
        assert.deepEqual(result.tick.ready,keys.slice(0,i+1).map((_,k)=>k))
        assert.equal(result.tick.clue,p.clue)
        assert.equal(result.tick.target,p.target)
      }else{
        assert.equal(result.version,version+1)
        assert.throws(()=>answer(0,choice,0,version),/ändrats/)
      }
      assert.throws(()=>answer(i,choice,0,version))
    }
    version++
  }
  advance(120000)
  const final=act('poll')
  assert.equal(final.version,version)
  assert.deepEqual(final.tick,{status:'won',stage:2,remainingMs:117000,ready:keys.map((_,i)=>i),mistakes:0})
  assert.deepEqual(phone(0),final.tick)
  assert.throws(()=>answer(0,0))
})

test('En miss kostar fem sekunder en gång och spärrar bara den egna mobilen',()=>{
  const {keys,act,start,phone,solution,answer,advance}=setup()
  const {version}=start()
  const correct=solution(0),wrong=(correct+1)%4
  const before=phone(0)
  for(const value of [null,1,{},[0],{choice:correct},{choice:correct,attempt:'0'},
    ...[-1,4,0.5,'1',null].map(choice=>({choice,attempt:0}))])
    assert.throws(()=>act('tick',keys[0],value))
  assert.deepEqual(phone(0),before)
  const miss=answer(0,wrong)
  assert.equal(miss.version,version)
  assert.deepEqual(miss.tick,{...before,remainingMs:115000,mistakes:1,attempt:1,lastWrong:wrong,retryMs:1000})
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
  assert.equal(phone(0).remainingMs,114000)
  assert.deepEqual(answer(0,correct,1).tick.ready,[1,0])
  const next=answer(2,solution(2),0,version)
  assert.equal(next.tick.mistakes,1)
  assert.equal(next.tick.remainingMs,114000)
  assert.equal(phone(0).lastWrong,null)
  assert.equal(phone(0).attempt,0)
  assert.throws(()=>answer(0,wrong,0,version))
})

for(const end of ['poll','svar','tidsstraff']) test('Förlust registreras en gång vid '+end,()=>{
  const {act,start,answer,solution,advance}=setup(2)
  const {version}=start()
  answer(1,solution(1))
  const correct=solution(0)
  advance(end==='tidsstraff'?116000:120000)
  const last=end==='poll'?act('poll'):answer(0,end==='svar'?correct:(correct+1)%4)
  assert.equal(last.version,version+1)
  assert.deepEqual(last.tick,{status:'lost',remainingMs:0,stage:0,ready:[1],mistakes:end==='tidsstraff'?1:0})
  advance(10000)
  assert.throws(()=>answer(0,correct))
  assert.equal(act('poll').version,last.version)
  assert.deepEqual(act('poll').tick,last.tick)
  assert.equal(act('reset').tick,undefined)
})

test('En sovande mobil återfår sin uppgift, tiden går och ingen kan hoppas över',()=>{
  const {act,start,answer,solution,advance,phone}=setup(2)
  const {version}=start()
  const first=phone(0)
  answer(1,first.clue)
  advance(16000)
  assert.deepEqual(act('poll').online,[false,false])
  assert.throws(()=>act('skip'))
  assert.deepEqual(phone(0),{...first,remainingMs:104000,ready:[1]})
  assert.deepEqual(act('poll').online,[true,false])
  assert.equal(answer(0,solution(0),0,version).tick.stage,1)
})

test('Samma platser mellan spelen, sena eller felriktade svar påverkar ingen ny runda',()=>{
  const {room,keys,act,start,answer,advance}=setup()
  const lobby=act('poll')
  const a=start()
  advance(120001)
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
