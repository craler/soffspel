import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'

const image='data:image/png;base64,AAAA'
const id=i=>i.toString(16).padStart(32,'a')
function setup(n=3){
  let time=0
  const room=new Room(()=>time)
  const keys=Array.from({length:n},(_,i)=>room.join('P'+i,id(i)))
  const act=(op,key=room.host,value,version=room.version)=>room.act({op,key,value,version})
  return {room,keys,act,tick:ms=>{time+=ms}}
}

test('Alla behåller sin figur när platser frigörs, fylls och spelar igen',()=>{
  const {room,keys,act}=setup(8)
  assert.deepEqual(act('poll').avatars,[0,1,2,3,4,5,6,7])
  act('remove',room.host,2)
  const moved=act('poll',keys[3])
  assert.equal(moved.i,2)
  assert.equal(moved.avatars[moved.i],3)
  room.join('Ny')
  const lobby=act('poll')
  assert.deepEqual(lobby.avatars,[0,1,3,4,5,6,7,2])
  assert.deepEqual(act('start').avatars,lobby.avatars)
  for(let i=0;i<8;i++) act('skip')
  assert.deepEqual(act('poll',keys[4]).avatars,lobby.avatars)
  assert.deepEqual(act('reset').avatars,lobby.avatars)
})

test('En sovande mobil återfår uppdraget och närvaro ändrar aldrig turen',()=>{
  const {keys,act,tick}=setup()
  tick(14999)
  const lobby=act('poll',keys[0])
  assert.deepEqual(lobby.online,[true,true,true])
  tick(1)
  assert.deepEqual(act('poll').online,[true,false,false])
  const {version}=act('start',undefined,undefined,lobby.version)
  const before=act('poll',keys[1]).task
  tick(20000)
  assert.deepEqual(act('poll').online,[false,false,false])
  const after=act('poll',keys[1])
  assert.deepEqual(after.online,[false,true,false])
  assert.equal(after.version,version)
  assert.deepEqual(after.task,before)
  act('send',keys[1],image,version)
  tick(20000)
  assert.deepEqual(act('poll',keys[1]).ready,[1])
  assert.equal(act('poll',keys[1]).task,null)
  assert.throws(()=>act('send',keys[1],image,version),/Redan skickat/)
  assert.equal(act('skip').step,1)
  assert.equal(act('poll',keys[2]).task.item.image,image)
})

test('Bara den egna platsen får lämnas efter en ändrad spelarlista',()=>{
  const {room,keys,act}=setup()
  const old=act('poll').version
  room.join('P3')
  assert.throws(()=>act('start',room.host,undefined,old))
  assert.throws(()=>act('leave',room.host))
  assert.throws(()=>act('remove',keys[0],0))
  const current=act('poll').version
  act('remove',room.host,0)
  assert.throws(()=>act('remove',room.host,0,current))
  assert.deepEqual(act('leave',keys[1],1,old),{left:true})
  assert.deepEqual(act('poll').names,['P2','P3'])
  assert.throws(()=>act('poll',keys[0]),/Platsen finns inte kvar/)
  assert.throws(()=>act('leave',keys[1]),/Platsen finns inte kvar/)
})

test('Sena meddelanden från en avbruten runda får inte påverka nästa',()=>{
  const {room,keys,act}=setup()
  const lobby=act('poll').version
  const {version}=act('start')
  act('send',keys[1],image)
  assert.throws(()=>act('leave',keys[2]))
  assert.throws(()=>act('reset',keys[2]))
  act('reset')
  assert.equal(room.g,null)
  assert.throws(()=>act('leave',keys[0],undefined,lobby))
  act('start')
  for(const op of ['skip','reset']) assert.throws(()=>act(op,room.host,undefined,version))
  assert.throws(()=>act('send',keys[0],image,version))
  assert.deepEqual(act('poll').ready,[])
  assert.equal(act('poll').step,0)
})

test('Tappat anslutningssvar kan hämtas igen i fullt rum och under spelet',()=>{
  const {room,keys,act,tick}=setup(8)
  const lobby=act('poll')
  assert.equal(room.join(' P1 ',id(1).toUpperCase()),keys[1])
  assert.deepEqual(act('poll'),lobby)
  const {version}=act('start')
  tick(30000)
  assert.equal(room.join('P1',id(1)),keys[1])
  assert.equal(act('poll').online[1],true)
  assert.equal(room.version,version)
  assert.throws(()=>room.join('P2',id(1)),/redan ett namn/)
  assert.throws(()=>room.join('P1',id(12)))
  for(const key of [room.host,...keys]){
    const data=JSON.stringify(act('poll',key))
    for(const secret of [room.host,...keys,...keys.map((_,i)=>id(i))]) assert.ok(!data.includes(secret))
  }
})

test('Ett förbrukat anslutnings-ID kan aldrig återta en frigjord plats',()=>{
  const {room,keys,act}=setup()
  act('remove',room.host,0)
  act('leave',keys[1])
  for(const i of [0,1]) assert.throws(()=>room.join('P'+i,id(i)),/Platsen finns inte kvar/)
  const next=room.join('P0',id(3))
  assert.notEqual(next,keys[0])
  assert.throws(()=>room.join('P0',id(0)))
  assert.throws(()=>act('poll',keys[0]))
  assert.deepEqual(act('poll').names,['P2','P0'])
})

test('Ogiltiga anslutningar tar ingen plats eller version',()=>{
  const {room,act}=setup()
  const lobby=act('poll')
  for(const value of [null,12,'',id(4)+'a','x'.repeat(32),[id(4)]]) assert.throws(()=>room.join('Ny',value))
  for(const name of ['  ',' p0 ',null,{}]) assert.throws(()=>room.join(name,id(4)))
  assert.deepEqual(act('poll'),lobby)
  const key=room.join('Måne',id(4))
  assert.equal(room.join('Ma\u030ane',id(4)),key)
  assert.throws(()=>room.join('MA\u030aNE'))
})

test('Bara värden får visa hela kedjan och nästa uppdrag hålls dolt',()=>{
  const {room,keys,act}=setup()
  assert.throws(()=>act('revealChain'))
  act('start')
  assert.throws(()=>act('revealChain'))
  act('send',keys[0],image)
  act('skip')
  act('send',keys[1],'Månen')
  act('skip')
  act('skip')
  assert.throws(()=>act('revealChain',keys[1]))
  const {version}=act('next')
  const {show}=act('revealChain')
  assert.equal(show.index,0)
  assert.equal(show.stage,3)
  assert.equal(show.items.length,4)
  assert.equal(show.items[2].text,'Månen')
  assert.equal(show.items[3].skip,true)
  assert.equal(show.last,false)
  assert.throws(()=>act('revealChain'))
  assert.equal(act('prev').show.stage,2)
  assert.throws(()=>act('revealChain',room.host,undefined,version))
  act('revealChain')
  assert.equal(act('next').show.stage,0)
  assert.equal(act('revealChain').show.index,1)
  act('next')
  assert.equal(act('revealChain').show.last,true)
  assert.equal(act('poll',keys[2]).show,true)
})

for(const phase of ['lobbyn','rundan','visningen']) test('Värden kan stänga och tömma rummet i '+phase,()=>{
  const {room,keys,act}=setup()
  const host=room.host
  if(phase!=='lobbyn'){
    act('start')
    act('send',keys[1],image)
    if(phase==='visningen') for(let i=0;i<3;i++) act('skip')
  }
  assert.throws(()=>act('close',keys[1]))
  assert.throws(()=>act('close',host,undefined,room.version-1))
  assert.deepEqual(act('close'),{closed:true})
  assert.equal(room.g,null)
  assert.equal(room.players.length,0)
  assert.equal(room.usedIds.size,0)
  assert.throws(()=>act('poll',keys[1]),/Rummet finns inte kvar/)
  assert.throws(()=>act('poll',host),/Rummet finns inte kvar/)
  assert.throws(()=>room.join('P1',id(1)),/Rummet finns inte kvar/)
})
