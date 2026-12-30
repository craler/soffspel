import {test} from 'node:test'
import assert from 'node:assert/strict'
import TickOptics from '../games/tick/optics.js'

const ids=['mirror','shadow','prism','scope','film','grid','focus']
const optics=TickOptics(items=>items.slice())

test('Optik delar ut olika illustrationer och frågor även när kortleken inte blandas',()=>{
  assert.deepEqual(Object.keys(optics),ids)
  for(const [id,m] of Object.entries(optics)){
    assert.ok(m.title.length<=13 && m.lead.length<=48 && m.help && typeof m.hint==='string')
    for(let n=2;n<=8;n++){
      const cards=m.deal(n)
      assert.equal(cards.length,n)
      assert.equal(new Set(cards.map(card=>card.clue.join(','))).size,n,id)
      assert.ok(new Set(cards.map(card=>card.question)).size>1,id)
      const drawings=new Set()
      for(const {question,clue} of cards){
        Object.freeze(clue)
        assert.ok(clue.every(Number.isInteger))
        const drawing=m.picture(clue)
        assert.ok(drawing.startsWith('<div class="tick-picture '+id+' '))
        drawings.add(drawing.replace(/data-clue="[^"]*"/,''))
        assert.ok(m.valid(m.solve(question,clue)),id)
      }
      assert.equal(drawings.size,n,id)
    }
  }
})

test('Lagrade kort tål en ny blandning och en annan ordning på spelarplatserna',()=>{
  const other=TickOptics(items=>items.slice().reverse())
  for(const id of ids){
    const cards=optics[id].deal(8)
    const saved=JSON.parse(JSON.stringify(cards))
    for(const {question,clue} of saved){
      const choice=other[id].solve(question,clue)
      assert.deepEqual(choice,optics[id].solve(question,clue))
      assert.ok(other[id].valid(choice))
    }
    // Ingen ledtråd eller svarskontroll får en referens till originalkortet.
    cards[0].clue[0]=99
    assert.deepEqual(optics[id].deal(8),saved)
  }
})

test('Optik avvisar saknade kort, okända frågor och felaktigt formaterade svar',()=>{
  for(const [id,m] of Object.entries(optics)){
    const [{clue,question}]=m.deal(2)
    assert.equal(m.solve('',clue),-1)
    for(const value of [null,undefined,'1',true,1.5,-1,10,{},[],[0],new Array(3),new Array(5)]){
      assert.equal(m.valid(value),false,id)
      assert.equal(m.solve(question,value),-1,id)
    }
    assert.equal(m.solve(question,[...clue,0]),-1)
    assert.equal(m.solve(question,[999,...clue.slice(1)]),-1)
    const answer=m.solve(question,clue)
    if(Array.isArray(answer)){
      for(const bad of [false,'1',-1,2])assert.equal(m.valid([bad,...answer.slice(1)]),false)
      assert.equal(m.valid(answer.slice(1)),false)
    }
  }
})

test('Spegeln läser i motsatt riktning och kan byta tända mot släckta',()=>{
  const lamps=Object.freeze([1,0,1,0,0])
  assert.deepEqual(optics.mirror.solve('Spegla de tända lamporna.',lamps),[0,0,1,0,1])
  assert.deepEqual(optics.mirror.solve('Spegla de släckta lamporna.',lamps),[1,1,0,1,0])
  assert.equal(optics.mirror.solve('Spegla de tända lamporna.',[1,0,0,0,1]),-1)
})

test('Nycklarna har en unik silhuett och skugga A och B kan väljas var för sig',()=>{
  const {solve,valid,picture}=optics.shadow
  assert.equal(solve('Vilken nyckel ger skugga A?',[2,0]),2)
  assert.equal(solve('Vilken nyckel ger skugga B?',[2,0]),0)
  assert.equal(valid(4),false)
  const paths=[0,1,2,3].map(i=>picture([i,(i+1)%4]).match(/<path d="([^"]+)"/)[1])
  assert.equal(new Set(paths).size,4)
})

test('Prismat blandar rött, grönt och blått och anger formerna i bildtexten',()=>{
  const {solve,picture}=optics.prism
  assert.deepEqual(solve('Vilka lampor ger ljus A?',[3,7]),[1,1,0])
  assert.deepEqual(solve('Vilka lampor ger ljus B?',[3,7]),[1,1,1])
  assert.deepEqual(solve('Vilka lampor ger ljus A?',[5,6]),[1,0,1])
  assert.deepEqual(solve('Vilka lampor ger ljus B?',[5,6]),[0,1,1])
  assert.match(picture([5,6]),/Magenta\. cirkel, plus/)
  assert.match(picture([5,6]),/Cyan\. triangel, plus/)
})

test('Oscilloskopet läser höjden vid bokstaven',()=>{
  const {solve,valid}=optics.scope
  assert.deepEqual(['A','B','C'].map(letter=>solve('Hur hög är topp '+letter+'?',[5,1,3])),[5,1,3])
  assert.equal(valid(0),false)
  assert.equal(valid(6),false)
})

test('Filmremsans saknade pil bestäms entydigt av tre synliga rutor',()=>{
  const {solve,valid}=optics.film
  const visible=new Set()
  for(let start=0;start<8;start++)for(const turn of [-2,-1,1,2])for(const missing of [1,2,3]){
    const card=[0,1,2,3].map(i=>(start+turn*i+8)%8)
    const answer=card[missing]
    card[missing]=8
    visible.add(card.join(','))
    assert.equal(solve('Vilken pil saknas i ruta '+(missing+1)+'?',card),answer)
  }
  assert.equal(visible.size,96)
  assert.equal(valid(8),false)
  assert.equal(solve('Vilken pil saknas i ruta 2?',[0,1,2,8]),-1)
})

test('Laserfältet använder rätt stråle på båda raderna',()=>{
  const {solve,valid}=optics.grid
  for(const row of [0,1]){
    assert.equal(solve('Var möts cirkeln och pilen?',[3,1,row]),row?8:4)
    assert.equal(solve('Var möts triangeln och pilen?',[3,1,row]),row?6:2)
  }
  assert.equal(valid(0),false)
  assert.equal(valid(9),false)
})

test('Linslåset passerar skivans överkant i båda riktningarna',()=>{
  const {solve,valid}=optics.focus
  const disc=[4,2,6,1,3,5]
  assert.equal(solve('Ett steg moturs från linsen?',[0,...disc]),5)
  assert.equal(solve('Två steg moturs från linsen?',[1,...disc]),5)
  assert.equal(solve('Ett steg medurs från linsen?',[5,...disc]),4)
  assert.equal(solve('Två steg medurs från linsen?',[5,...disc]),2)
  assert.equal(valid(0),false)
  assert.equal(valid(7),false)
})
