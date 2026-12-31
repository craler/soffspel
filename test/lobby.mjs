import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
import Relay from '../games/ritstafetten/game.js'

const image='data:image/png;base64,AAAA'
const initial={game:'tick',mode:'duo',level:3,extra:60}
const timed={game:'relay',pack:'rebus',seconds:30}
const quiz={game:'klur',pack:'puzzle',level:3,count:5,seconds:60}
function table(config){
  let time=1000
  const room=new Room(()=>time,config)
  const keys=Array.from({length:3},(_,i)=>room.join('Test '+i))
  const act=(op,value,i=-1,version=room.version)=>
    room.act({op,value,key:i<0?room.host:keys[i],version})
  const read=i=>act('poll',undefined,i)
  return {room,keys,act,read,tick:ms=>{time+=ms}}
}

test('Värdens spel, ordval och tempo följer med i lobbyn även när en telefon ansluter samtidigt',()=>{
  const {room,act,keys,read}=table(initial)
  assert.deepEqual(read(-1).lobby,initial)
  const version=room.version
  const other=room.join('Ny')
  assert.deepEqual(act('setup',timed,-1,version).lobby,timed)
  assert.deepEqual(room.act({key:other,op:'poll'}).lobby,timed)
  assert.throws(()=>act('setup',initial,-1,version))
  assert.throws(()=>act('setup',initial,1))
  for(const [i,key] of keys.entries()){
    const s=read(i)
    assert.deepEqual(s.lobby,timed)
    s.lobby.seconds=0
    assert.deepEqual(read(i).lobby,timed)
    assert.ok(!JSON.stringify(s).includes(key))
  }
  const lobby=act('setup',{...quiz,secret:'ska inte följa med'})
  assert.deepEqual(lobby.lobby,quiz)
  act('start',quiz)
  assert.throws(()=>act('setup',initial))
  assert.deepEqual(act('reset').lobby,quiz)
  assert.throws(()=>act('setup',initial,-1,lobby.version))
  assert.deepEqual(act('setup',initial).avatars,lobby.avatars)
  assert.ok(act('start',initial).tick.duos)
  assert.deepEqual(act('reset').lobby,initial)
})

test('Ogiltiga inställningar ändrar aldrig rumsversion eller spel',()=>{
  const {room,act,read}=table(initial)
  const saved=room.version
  for(const choice of [null,42,'rita',{game:'annat'},{...quiz,pack:'prototype'},
    {...initial,level:0},{...initial,extra:120},{...initial,mode:'solo'},
    {...timed,seconds:8},{...timed,seconds:'30'},{...timed,pack:'__proto__'}]){
    assert.throws(()=>act('setup',choice))
    assert.throws(()=>act('start',choice))
    assert.equal(room.version,saved)
    assert.deepEqual(read(-1).lobby,initial)
  }
  delete room.lobby
  assert.deepEqual(read(0).lobby,Relay.settings())
})

test('Korta ord och bildrebusar kan användas flera hela varv och bytas utan omedelbara upprepningar',()=>{
  let deck,previous=[]
  for(const pack of ['rebus','short','mixed','short','rebus']){
    for(let i=0;i<32;i++){
      const game=Relay.start(8,deck,{pack})
      deck=game.deck
      const words=game.chains.map(c=>c[0].text)
      assert.equal(new Set([...words,...previous]).size,words.length+previous.length)
      if(pack==='rebus') assert.ok(words.every(Relay.parts))
      if(pack==='short') assert.ok(words.every(w=>w.length<=6))
      previous=words
    }
  }
})

test('Sista penndraget får nå värden. Tomma svar hoppas över en gång och blandade uppdrag får rätt signal',()=>{
  const {act,read,tick}=table(timed)
  const start=act('start',timed)
  assert.equal(start.phase,'draw')
  assert.deepEqual(start.clock,{seconds:30,remainingMs:30000})
  const old=read(0).task.item.text
  act('send',image,0)
  assert.throws(()=>act('send',image,0))
  tick(30001)
  assert.equal(read(-1).clock.remainingMs,0)
  const sent=act('send',image,1)
  assert.equal(sent.version,start.version)
  tick(Relay.grace)
  const middle=read(-1)
  assert.equal(middle.version,start.version+1)
  assert.equal(middle.phase,'both')
  assert.equal(middle.clock.remainingMs,30000)
  assert.equal(read(0).task.draw,true)
  assert.equal(read(1).task.draw,false)
  assert.equal(read(1).task.item.image,image)
  assert.equal(read(2).task.draw,false)
  assert.throws(()=>act('send',image,2,start.version))
  act('send',image,0)
  act('send','Sko',1)
  act('send','Horn',2)
  assert.equal(read(0).task.item.text,'Horn')
  assert.equal(read(1).task.item.image,image)
  tick(32000)
  const gallery=read(-1)
  assert.equal(gallery.show.items[0].text,old)
  assert.equal(gallery.clock,undefined)
  assert.equal(read(-1).version,gallery.version)
  assert.equal(read(1).show,true)
  const reset=act('reset')
  assert.deepEqual(reset.lobby,timed)
  assert.throws(()=>act('send','sent',2,middle.version))
})

test('En sovande flik kan varken tömma flera steg eller väcka en klocka i nästa spel',()=>{
  const {act,read,tick}=table(timed)
  const start=act('start',timed)
  tick(300000)
  const late=act('send',image,0,start.version)
  assert.equal(late.step,1)
  assert.equal(late.clock.remainingMs,30000)
  assert.notEqual(late.task.item.image,image)
  assert.equal(read(-1).phase,'draw')
  tick(450)
  act('skip')
  assert.equal(read(1).clock.remainingMs,30000)
  act('reset')
  const fresh=act('start',Relay.settings())
  tick(400000)
  assert.equal(read(1).version,fresh.version)
  assert.equal(read(1).clock,undefined)
  assert.equal(read(1).step,0)
})
