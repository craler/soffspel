import {test} from 'node:test'
import assert from 'node:assert/strict'
import TickSignals from '../games/tick/signals.js'

const signals=TickSignals(items=>items.slice())

for(const [id,kit] of Object.entries(signals)){
  test(kit.title+' har varierade frågor och unika bilder för 2–8 på båda högre graderna',()=>{
    assert.deepEqual(kit.deal(8),kit.deal(8,0))
    const seen=new Set()
    for(const grade of [0,1,2]){
      for(let n=2;n<=8;n++){
        const cards=kit.deal(n,grade)
        assert.equal(cards.length,n)
        const pictures=cards.map(({clue})=>kit.picture(clue).replace(/ (?:data-[a-z]+|aria-label)="[^"]*"/g,''))
        assert.equal(new Set(pictures).size,n)
        assert.ok(new Set(cards.map(({question})=>question)).size>=2)
      }
      // Prova alla kombinationer som kan hamna först i en blandning.
      let prompts,images
      TickSignals(items=>{
        if(typeof items[0]==='string')prompts=items
        else images=items
        return items.slice()
      })[id].deal(2,grade)
      for(const question of prompts){
        assert.ok(!seen.has(question),question)
        seen.add(question)
        if(grade){
          const {lead,hint,help}=kit.guide(question)
          assert.ok(lead&&lead.length<=48&&hint&&hint.length<=48&&help)
          assert.ok(question.length<=48,question)
        }else assert.equal(kit.guide(question),undefined)
        const answers=new Set()
        for(const row of images){
          const clue=Object.freeze(row.slice())
          const result=kit.solve(question,clue)
          assert.ok(kit.valid(result),question+' / '+clue)
          answers.add(JSON.stringify(result))
          assert.equal(kit.solve(question,clue.slice(1)),-1)
          assert.equal(kit.solve('?',clue),-1)
          if(id==='patch')assert.equal(question.match(/\b[ABCD]\b/g).length,2)
        }
        assert.ok(answers.size>=3,question)
      }
    }
  })
}

test('Telegrafen ändrar ordningen och växlar sedan längder på svåraste graden',()=>{
  const {solve}=signals.pulse,clue=[1,0,1,1]
  assert.deepEqual(solve('Sänd i ordningen 2, 3, 4, 1.',clue),[0,1,1,1])
  assert.deepEqual(solve('Byt kort och lång. Sänd i ordningen 2, 4, 1, 3.',clue),[1,0,0,0])
})

test('Reläer kombineras parvis eller jämförs runt hela ringen',()=>{
  const {solve}=signals.relay,clue=[1,1,0,0,1,0]
  assert.deepEqual(solve('Vilka två par har ihop tre tända lampor?',clue),[1,0,1])
  assert.deepEqual(solve('Vilka par har färre tända än nästa par?',clue),[0,1,1])
  assert.deepEqual(solve('Vilka par har fler tända än nästa par?',clue),[1,0,0])
})

test('Lampbanken växlar efter talet på lampan, Pejlen börjar på styrkan och går runt norr',()=>{
  const lamps=[1,1,0,0],mast=[1,3,0,2]
  assert.equal(signals.binary.solve('Byt läge på 8. Summera de tända.',lamps),11)
  assert.equal(signals.binary.solve('Byt läge på 2 och 4. Summera de släckta.',lamps),10)
  assert.equal(signals.antenna.solve('Ett steg medurs från näst starkaste signalen.',mast),0)
  assert.equal(signals.antenna.solve('Hitta 3 staplar. Vilken granne är starkast?',mast),0)
  assert.equal(signals.antenna.solve('Hitta 2 staplar. Vilken granne är svagast?',mast),3)
})

test('Växeln kan gå runt vid uttag 4 eller mata tillbaka båda ledningarna',()=>{
  const {solve}=signals.patch,clue=[2,0,3,1]
  assert.deepEqual(solve('Flytta C och D ett uttag åt höger.',clue),[0,2])
  assert.deepEqual(solve('Vart går A och D efter två varv genom växeln?',clue),[3,0])
})

test('Tvillingarna matchar både ram och motiv och letandet kan gå från D till A',()=>{
  const {solve}=signals.stamp
  assert.equal(solve('Vilken av de två identiska står till höger?',[0,0,1,4]),1)
  assert.equal(solve('Välj första tvillingen efter den udda ramen.',[0,0,1,4]),0)
  assert.equal(solve('Välj första tvillingen efter den udda ramen.',[1,0,4,0]),3)
  assert.equal(solve('Välj första tvillingen efter det udda motivet.',[1,0,4,0]),1)
})

test('Ekolodet har jämna, växande och krympande steg med svar både före och efter bilden',()=>{
  const {solve}=signals.echo
  assert.equal(solve('Två ekon efter det sista. Vilken sekund?',[4,6,8]),12)
  assert.equal(solve('Två ekon före det första. Vilken sekund?',[4,6,8]),0)
  const next='Pausen ändras med 1 s. När hörs nästa eko?'
  const previous='Pausen ändras med 1 s. När kom ekot före?'
  assert.equal(solve(next,[2,4,7]),11)
  assert.equal(solve(previous,[2,4,7]),1)
  assert.equal(solve(next,[8,11,13]),14)
  assert.equal(solve(previous,[8,11,13]),4)
  assert.equal(solve(next,[4,6,8]),-1)
})
