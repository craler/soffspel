import {test} from 'node:test'
import assert from 'node:assert/strict'
import Game from '../games/tick/game.js'
import Locks from '../games/tick/locks.js'

test('Alla tolv lås går att läsa från rummets föremål och kompisens kort',()=>{
  const card=[8,1,6,0],hints={serial:'975',wall:'6',cables:[3,0,1,2]}
  // 975 mod 4 = 3, nästa UV-märke är 0. Plåten har 1 hål och 4 streck.
  // Vänster mätare står på 0, höger på 1. Datum 24/05.
  const cases=[
    ['Vilken siffra är näst högst på kortet?',[6,1,4]],
    ['Vad skiljer blixten och lågan i värde?',[1,2,4]],
    ['Vilka siffror har UV-märkena från höger?',[8,0,4]],
    ['Hur många siffror är jämna?',[5,3,9]],
    ['Högsta siffran av dödskallen och lågan?',[0,1,6]],
    ['Lägg ihop blixten och lågan. Sista siffran?',[4,5,7]],
    ['Vilka är de två mittersta siffrorna i storleksordning?',[1,6,6]],
    ['Lägsta siffran av lågan och timglaset?',[4,0,4]],
    ['Vilken siffra är näst lägst på kortet?',[0,1,8]],
    ['Vad skiljer dödskallen och timglaset i värde?',[1,1,7]],
    ['Hur många siffror är under 5?',[2,4,2]],
    ['Lägg ihop blixten och timglaset. Sista siffran?',[4,8,1]]
  ]
  assert.equal(cases.length,Locks.ids.length)
  for(const [j,[question,code]] of cases.entries()){
    const room={...hints,lock:j+1}
    assert.deepEqual(Game.solve('safe',question,card,room),code,'Lås '+room.lock)
    assert.equal(Game.solve('safe','Vilken siffra har timglaset?',card,room),-1)
    assert.equal(Game.solve('safe',question,card),-1)
    assert.equal(Game.solve('safe',question,[8,1,6],room),-1)
  }
  assert.deepEqual(Game.solve('safe','Vilken siffra har timglaset?',card,hints),[0,6,5])
})

test('Varje formulering fungerar även med nollor, två sladdar eller åtta spelare',()=>{
  for(const serial of ['012','108','728','920','980'])for(const n of [2,3,8])for(const id of Locks.ids){
    const room={serial,wall:'0',cables:Array.from({length:n},(_,i)=>n-1-i),lock:id}
    const p=Locks.get(id)
    assert.equal(p.labels.length,3)
    const card=Object.freeze([0,5,2,8])
    for(const text of p.prompts){
      const code=Game.solve('safe',text,card,room)
      assert.equal(code.length,3)
      assert.ok(code.every(x=>Number.isInteger(x)&&x>=0&&x<=9))
    }
  }
})

test('Öva igen ger tolv olika lås och hoppar över förra när leken blandas om',t=>{
  t.mock.method(Math,'random',()=>0)
  let history=[],last
  for(let turn=0;turn<36;turn++){
    const g=Game.exercise('safe',0,1,history),hand=Game.view(g,0,1)
    assert.notEqual(hand.lock,last)
    last=hand.lock
    history=Locks.keep(history,hand.lock)
    assert.equal(history.length,turn%12+1)
    assert.equal(new Set(history).size,history.length)
    assert.equal(hand.roomHints,undefined)
    assert.equal(hand.lock,g.roomHints.lock)
    for(const i of [1,0]){
      const p=Game.view(g,i,1)
      const code=Game.solve('safe',p.question,g.seats[p.source].clue,g.roomHints)
      Game.answer(g,i,{choice:code,attempt:0},1)
    }
    assert.equal(g.status,'won')
  }
})

test('Rummet förbrukar bara en låsvariant när kodlåset ingår, oavsett spelläge',()=>{
  let history,seen=[]
  for(let j=0;j<180;j++){
    const g=Game.start(2+j%7,0,history,1+j%5,[undefined,'duo','live'][j%3])
    history=JSON.parse(JSON.stringify(Game.history(g,history)))
    if(g.modules.includes('safe'))seen.push(g.roomHints.lock)
    else assert.equal(g.roomHints.lock,undefined)
    assert.deepEqual(history.locks||[],seen)
  }
  assert.deepEqual(seen.sort((a,b)=>a-b),Locks.ids)
})
