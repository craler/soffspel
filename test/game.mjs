import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
import game from '../games/ritstafetten/game.js'
const image='data:image/png;base64,AAAA'
test('Åtta olika korta startord även när slumpen alltid väljer första kortet',t=>{
  t.mock.method(Math,'random',()=>0)
  const g=game.start(8)
  const prompts=g.chains.map((_,i)=>game.task(g,i).item.text)
  assert.equal(new Set(prompts).size,8)
  assert.equal(prompts[0],'Skohorn')
  assert.equal(game.parts('Skohorn'),'Sko + horn')
  assert.equal(game.parts('Tandborste'),'Tand + borste')
  assert.equal(game.parts('Måne'),undefined)
  assert.deepEqual(game.start(8).chains,g.chains)
  assert.deepEqual(game.task(g,0),{draw:true,item:{text:'Skohorn'}})
})

test('Alla 240 kort är ett ord var och varje delning ger tillbaka startordet',()=>{
  let deck,parts=0
  const words=new Set()
  for(let i=0;i<30;i++){
    const g=game.start(8,deck)
    deck=g.deck
    for(const [card] of g.chains){
      const word=card.text
      assert.match(word,/^[A-ZÅÄÖ][a-zåäöé]{1,11}$/)
      assert.ok(!words.has(word))
      words.add(word)
      const hint=game.parts(word)
      if(!hint) continue
      assert.equal(hint.split(' + ').length,2)
      assert.equal(hint.replace(' + ',''),word)
      parts++
    }
  }
  assert.equal(words.size,240)
  assert.equal(parts,164)
})

test('Samma rum behåller ordhögen genom avbrott, spelbyte och omlottning',()=>{
  const r=new Room(), keys=Array.from({length:7},(_,i)=>r.join('P'+i))
  const act=(op,key=r.host,value)=>r.act({op,key,value,version:r.version})
  const seen=new Set()
  let previous=[]
  for(let i=0;i<72;i++){
    const {task,deck,relayDeck}=act('start')
    assert.equal(task,null)
    assert.equal(deck,undefined)
    assert.equal(relayDeck,undefined)
    const words=keys.map(k=>{
      const view=act('poll',k)
      assert.equal(view.relayDeck,undefined)
      assert.deepEqual(act('poll',k).task,view.task)
      return view.task.item.text
    })
    assert.equal(new Set([...words,...previous]).size,words.length+previous.length)
    for(const word of words){
      if(seen.size===240) seen.clear()
      assert.ok(!seen.has(word))
      seen.add(word)
    }
    previous=words
    act('reset')
    if(i===2){
      act('start',r.host,{game:'tick',mode:'live'})
      act('reset')
    }
  }
})

test('Hela ordet finns kvar i kedjan även om man delar det. Gissningen får vara en mening',t=>{
  t.mock.method(Math,'random',()=>0)
  const g=game.start(1)
  assert.equal(game.parts(game.task(g,0).item.text),'Sko + horn')
  game.send(g,0,image)
  assert.deepEqual(game.task(g,0),{draw:false,item:{i:0,image}})
  game.send(g,0,'En sko bredvid ett horn')
  assert.deepEqual(game.task(g,0),{draw:true,item:{i:0,text:'En sko bredvid ett horn'}})
  game.send(g,0,image)
  assert.equal(game.reveal(g).items[0].text,'Skohorn')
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
