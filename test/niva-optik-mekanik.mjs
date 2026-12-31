import {test} from 'node:test'
import assert from 'node:assert/strict'
import TickOptics from '../games/tick/optics.js'
import TickMechanics from '../games/tick/mechanics.js'

const kits=shuffle=>({...TickOptics(shuffle),...TickMechanics(shuffle)})
const ordered=kits(items=>items.slice())
const restored=kits(items=>items.slice().reverse())

test('Optik och mekanik varierar både regel och bild för alla tre svårighetsgrader',()=>{
  for(const [id,kit] of Object.entries(ordered)){
    assert.deepEqual(kit.deal(8),kit.deal(8,0))
    const seen=new Set()
    for(const grade of [0,1,2]){
      for(let n=2;n<=8;n++){
        const hand=kit.deal(n,grade)
        assert.equal(hand.length,n,id)
        assert.equal(new Set(hand.map(({clue})=>kit.picture(clue).replace(/data-(clue|readings)="[^"]*"/,''))).size,n,id)
        assert.ok(new Set(hand.map(c=>c.question)).size>1,id)
      }
      const cards=kit.deal(1000,grade)
      const questions=new Set(cards.map(c=>c.question))
      for(const q of questions){
        assert.ok(!seen.has(q),id)
        seen.add(q)
        if(grade===0) assert.equal(kit.guide(q),undefined)
        else {
          const {lead,help,hint}=kit.guide(q)
          assert.ok(help&&lead&&hint&&q.length<=52&&hint.length<=52,id)
        }
      }
      const answers=new Set()
      for(const {question,clue} of cards){
        Object.freeze(clue)
        const answer=kit.solve(question,clue)
        assert.ok(kit.valid(answer),id)
        if(Array.isArray(answer))assert.ok(answer.some(Boolean),id)
        assert.deepEqual(restored[id].solve(question,JSON.parse(JSON.stringify(clue))),answer,id)
        assert.equal(kit.solve(question,clue.map(String)),-1,id)
        assert.equal(kit.solve(question,[99,...clue.slice(1)]),-1,id)
        answers.add(String(answer))
      }
      assert.ok(answers.size>=3,id)
    }
  }
})

test('Optiska lås kan kräva att två bilder jämförs eller en rörelse fortsätter',()=>{
  const {mirror,shadow,prism,scope,film,grid,focus}=ordered
  const bulbs=[1,0,1,0,0]
  assert.deepEqual(mirror.solve('Spegla de tända. Flytta sedan ett steg åt höger.',bulbs),[1,0,0,1,0])
  assert.deepEqual(mirror.solve('Vilka lampor ändras vid spegling?',bulbs),[1,0,0,0,1])
  assert.equal(shadow.solve('Fyll luckorna i skugga A.',[1,2]),2)
  assert.equal(shadow.solve('Fyll luckorna i skuggan med högst tal.',[1,2]),1)
  assert.deepEqual(prism.solve('Vilka former finns i båda ljusen?',[5,6]),[0,0,1])
  assert.deepEqual(prism.solve('Byt varje gemensam form mot nästa.',[5,6]),[1,0,0])
  assert.equal(scope.solve('Hur mycket skiljer A och B?',[5,1,3]),4)
  assert.equal(scope.solve('Hur mycket skiljer de två högsta topparna?',[5,1,3]),2)
  assert.equal(film.solve('Hur pekar pilen i ruta 6?',[7,0,1,2]),4)
  assert.equal(film.solve('Vrid pilen i ruta 2 90° medurs.',[7,8,1,2]),2)
  assert.equal(film.solve('Vrid pilen i ruta 2 90° medurs.',[7,0,8,2]),-1)
  assert.equal(grid.solve('Följ cirkeln till raden utan pil.',[2,3,1]),3)
  assert.equal(grid.solve('Var hamnar cirkelns kryss efter ett halvt varv?',[2,3,1]),2)
  const disc=[0,4,2,6,1,3,5]
  assert.equal(focus.solve('Gå medurs lika många steg som talet i linsen.',disc),3)
  assert.equal(focus.solve('Gå medurs till nästa jämna tal. Gå ett steg till.',disc),6)
})

test('Mekaniska lås kan kräva nya vikter, villkor, ändrad ordning och omräknad kraft',()=>{
  const {balance,bolts,rings,coolant,belts,lockpick,springs}=ordered
  const pans=[2,3,1,1]
  assert.equal(balance.solve('Lägg 1 på tyngsta sidan. Vad saknas till jämvikt?',pans),4)
  assert.equal(balance.solve('Ta bort lättaste lodet i varje skål. Vad saknas?',pans),2)
  assert.equal(balance.solve('Ta bort lättaste lodet i varje skål. Vad saknas?',[2,3,1,3]),-1)
  assert.equal(bolts.solve('Ta bulten efter krysset.',[0,2,3,1]),0)
  assert.equal(bolts.solve('Är krysset före spåret? Ta B, annars C.',[0,2,3,1]),3)
  assert.deepEqual(rings.solve('Pil medurs, prick moturs. Ett steg var.',[0,3]),[1,2])
  assert.deepEqual(rings.solve('Byt plats. Vrid sedan båda ett steg medurs.',[0,3]),[0,1])
  assert.deepEqual(coolant.solve('Vilka två litertal ger 2 när de multipliceras?',[2,5,1,3]),[0,2])
  assert.deepEqual(coolant.solve('Välj två rör med 3 liter mindre än de andra två.',[2,5,1,3]),[2,3])
  assert.equal(belts.solve('Räkna rem A:s korsningar på väg nedåt.',[1,0,2]),3)
  assert.equal(belts.solve('Hur många korsningar skiljer A och B åt?',[1,0,2]),2)
  assert.deepEqual(lockpick.solve('Läs tapparna i ordning 2, 3, 1.',[3,1,2]),[3,2,1])
  assert.deepEqual(lockpick.solve('Läs bakifrån. Kopiera mitten, fyll resten.',[3,1,2]),[2,1,1])
  // 2 och 6 ligger lika nära 4. Den starkare fjädern avgör.
  assert.equal(springs.solve('Vilken fjäder har kraft närmast 4?',[2,1,3,2,4,3]),1)
  // Före justeringen leder B med 9. Efteråt har C kraften 4 och B bara 3.
  assert.equal(springs.solve('Ta bort två varv på varje fjäder. Starkast nu?',[2,1,3,3,4,2]),2)
})
