import {test} from 'node:test'
import assert from 'node:assert/strict'
import TickMechanics from '../games/tick/mechanics.js'

const kits = TickMechanics(items=>items.slice())
const {balance,bolts,rings,coolant,belts,lockpick,springs} = kits

test('Alla mekaniska lås ger olika bilder även utan blandning och tillåter sparade kort',()=>{
  assert.deepEqual(Object.keys(kits),['balance','bolts','rings','coolant','belts','lockpick','springs'])
  const reversed = TickMechanics(items=>items.slice().reverse())
  for (const [id,kit] of Object.entries(kits)) {
    assert.ok(kit.title.length<=13 && kit.lead.length<=48 && kit.help && typeof kit.hint==='string')
    for (let n=2;n<=8;n++) {
      const hand = kit.deal(n)
      assert.equal(hand.length,n)
      assert.ok(new Set(hand.map(card=>card.question)).size>1,id)
      const pictures = new Set()
      for (const {clue,question} of hand) {
        Object.freeze(clue)
        assert.ok(clue.every(Number.isInteger))
        const html = kit.picture(clue)
        assert.ok(html.startsWith('<div class="tick-picture '+id+'"'))
        assert.match(html,/<svg .*role="img" aria-label="[^"]+"/)
        pictures.add(html.replace(/ (?:data-readings|aria-label)="[^"]*"/g,''))
        const choice = kit.solve(question,clue)
        assert.ok(kit.valid(choice),id)
        assert.deepEqual(reversed[id].solve(question,JSON.parse(JSON.stringify(clue))),choice)
      }
      assert.equal(pictures.size,n,id)
      const next = kit.deal(n)
      next[0].clue[0] = 100
      assert.deepEqual(kit.deal(n),hand)
    }
  }
})

test('Mekaniken avvisar okända frågor, felaktiga bilder och svar med fel format',()=>{
  for (const [id,kit] of Object.entries(kits)) {
    const [{clue,question}] = kit.deal(2)
    assert.equal(kit.solve('?',clue),-1)
    for (const item of [undefined,null,true,'1',-1,10,1.5,{},[],[0],[1,,2],new Array(2)]) {
      assert.equal(kit.valid(item),false,id)
      assert.equal(kit.solve(question,item),-1,id)
    }
    assert.equal(kit.solve(question,clue.map(String)),-1,id)
    assert.equal(kit.solve(question,[...clue,0]),-1,id)
    const value = kit.solve(question,clue)
    if (Array.isArray(value)) {
      assert.equal(kit.valid(value.map(String)),false)
      assert.equal(kit.valid(value.slice(1)),false)
      assert.equal(kit.valid([...value,0]),false)
    }
  }
})

test('Vågen skiljer vänster, höger och vikten som saknas till jämvikt',()=>{
  const card = [2,3,1,1]
  assert.equal(balance.solve('Vad väger vänster sida?',card),5)
  assert.equal(balance.solve('Vad väger höger sida?',card),2)
  assert.equal(balance.solve('Hur mycket saknas för jämvikt?',card),3)
  assert.equal(balance.solve('Hur mycket saknas för jämvikt?',card.reverse()),3)
  assert.equal(balance.solve('Hur mycket saknas för jämvikt?',[1,3,2,2]),-1)
  assert.equal(balance.valid(0),false)
  assert.equal(balance.valid(7),true)
  assert.equal(balance.valid(8),false)
})

test('Bultens bokstav pekar på formen i rätt verktyg',()=>{
  const card = [3,0,2,1]
  assert.match(bolts.picture(card),/A Triangel, B Spår, C Sexkant, D Kryss/)
  for (const [i,letter] of [...'ABCD'].entries()) {
    assert.equal(bolts.solve('Vilket verktyg passar bult '+letter+'?',card),card[i])
  }
  assert.equal(bolts.valid(4),false)
})

test('Ringarna kan byta position eller vridas ett halvt varv över nollan',()=>{
  assert.deepEqual(rings.solve('Byt plats på pil och prick.',[3,0]),[0,3])
  assert.deepEqual(rings.solve('Vrid båda ett halvt varv.',[3,0]),[1,2])
  assert.equal(rings.valid([4,1]),false)
})

test('Alla sex litermängder motsvarar precis ett par kylrör, oavsett placering',()=>{
  const ids = [0,1,2,3]
  for (const a of ids) for (const b of ids) for (const c of ids) {
    if (new Set([a,b,c]).size<3) continue
    const row = [a,b,c,6-a-b-c].map(i=>[1,2,3,5][i])
    const sums = []
    for (let i=0;i<3;i++) for (let j=i+1;j<4;j++) {
      const sum = row[i]+row[j]
      assert.deepEqual(coolant.solve('Vilka två rör ger '+sum+' liter ihop?',row),[i,j])
      sums.push(sum)
    }
    assert.deepEqual(sums.sort(),[3,4,5,6,7,8])
  }
  for (const bad of [[1,1],[2,1],[0,4]]) assert.equal(coolant.valid(bad),false)
})

test('Drivremmarna räknar korsningar både över och under andra remmar',()=>{
  const counts = row=>[...'ABCD'].map(letter=>belts.solve('Hur många korsningar har rem '+letter+'?',row))
  assert.deepEqual(counts([1,0,2]),[3,1,1,1])
  assert.deepEqual(counts([2,0,2]),[0,2,2,2])
  for (const a of [1,2,3]) for (const b of [1,2,3]) {
    const results = counts([a,0,b])
    assert.ok(results.every(belts.valid))
    // Varje korsning syns på exakt två remmar.
    assert.equal(results.reduce((x,y)=>x+y),2*(3+Number(a===3)+Number(b===3)))
  }
  assert.equal(belts.valid(4),false)
})

test('Tapparna och nyckeltänderna fyller fyra steg även vid omvänd läsning',()=>{
  const card = [3,1,2]
  assert.deepEqual(lockpick.solve('Vilka tänder passar låset?',card),[1,3,2])
  assert.deepEqual(lockpick.solve('Läs baklänges. Vilka tänder passar?',card),[2,3,1])
  assert.equal(lockpick.valid([1,0,2]),false)
  assert.equal(lockpick.valid([4,2,3]),false)
})

test('Antal ljusa varv gånger märkt faktor avgör kraften och lika krafter utesluts',()=>{
  const row = [3,3,5,1,4,2]
  assert.equal(springs.solve('Vilken fjäder är starkast?',row),0)
  assert.equal(springs.solve('Vilken fjäder är svagast?',row),1)
  assert.equal(springs.solve('Vilken fjäder är starkast?',[2,3,3,2,4,1]),-1)
  const rows=springs.picture(row).split('class="spring-row"').slice(1)
  assert.deepEqual(rows.map(x=>x.match(/class="spring-turn"/g).length),[3,5,4])
  assert.equal(springs.valid(3),false)
})
