import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
import game from '../games/ritstafetten/game.js'
const image='data:image/png;base64,AAAA'
test('Alla åtta får olika figurer och olika motiv, även om slumpen väljer samma plats',t=>{
  t.mock.method(Math,'random',()=>0)
  const gameRound=game.start(8)
  const prompts=gameRound.chains.map((_,i)=>game.task(gameRound,i).item.text)
  const split=prompts.map(text=>text.split(/^((?:En|Ett) \S+) /))
  assert.equal(new Set(split.map(p=>p[1])).size,8)
  assert.equal(new Set(split.map(p=>p[2])).size,8)
  assert.ok(prompts.every(text=>text.length<=38))
  assert.deepEqual(game.start(8).chains,gameRound.chains)
})
for(let n=3;n<=8;n++)test(n+' mobiler, hela stafetten',()=>{
  const r=new Room(), keys=Array.from({length:n},(_,i)=>r.join('P'+i))
  const act=(op,key=r.host,value)=>r.act({op,key,value,version:r.version})
  assert.throws(()=>act('start',keys[0]))
  act('start')
  assert.throws(()=>r.join('Sen'))
  for(let step=0;step<n;step++){
    assert.equal(act('poll').task,null)
    const previous=r.version
    for(const [i,k] of keys.entries()){
      const task=act('poll',k).task
      assert.equal(task.item.i,step?(i+n-1)%n:undefined)
      assert.equal(task.draw,!Boolean(step%2))
      act('send',k,task.draw?image:'gissning')
      if(i<n-1){
        assert.equal(act('poll',k).task,null)
        assert.throws(()=>act('send',k,image))
      }
    }
    assert.throws(()=>r.act({op:'send',version:previous,key:keys[0],value:image}))
  }
  assert.equal(act('poll',keys[0]).show,true)
  let s=act('poll').show
  for(let i=0;i<n;i++)for(let j=0;j<=n;j++){
    assert.equal(s.index,i);assert.equal(s.items.length,j+1)
    if(!s.last)s=act('next').show
  }
  assert.equal(act('reset').names.length,n)
  assert.equal(r.g,null)
  act('start');act('send',keys[0],image);assert.equal(act('skip').step,1)
  act('reset');act('remove',r.host,1);assert.throws(()=>act('poll',keys[1]))
})
test('Övning på en skärm',()=>{
  const g=game.start(1)
  game.send(g,0,image);game.send(g,0,'en sol')
  assert.equal(game.task(g,0).item.text,'en sol')
  game.send(g,0,image);g.page=3
  assert.ok(game.reveal(g).last)
})
