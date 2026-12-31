import {test} from 'node:test'
import assert from 'node:assert/strict'
import TickNavigation from '../games/tick/navigation.js'

const kits=TickNavigation(items=>items.slice())
const ids=['maze','crane','rover','sonar']
const allCards=kit=>kit.deal(100).map(card=>card.clue)
const prompts=kit=>kit.deal(2).map(card=>card.question)

test('Åtta olika kartor utan omdrag även när slumpen står still',()=>{
  assert.deepEqual(Object.keys(kits),ids)
  const other=TickNavigation(items=>items.slice().reverse())
  for(const [id,kit] of Object.entries(kits)){
    assert.ok(kit.title.length<=13 && kit.lead.length<=48 && kit.help && kit.hint)
    assert.equal(typeof kit.activate,'function')
    for(let n=2;n<=8;n++){
      const cards=kit.deal(n)
      assert.equal(cards.length,n)
      assert.equal(new Set(cards.map(row=>row.question)).size,2)
      const drawings=new Set(), answers=new Set()
      for(const {question,clue} of cards){
        Object.freeze(clue)
        assert.ok(clue.every(Number.isInteger))
        const image=kit.picture(clue)
        assert.ok(image.includes('tick-picture '+id))
        drawings.add(image.replace(/data-nav-clue="[^"]*"/,''))
        const choice=kit.solve(question,clue)
        answers.add(choice.join())
        assert.ok(kit.valid(choice))
        assert.deepEqual(other[id].solve(question,clue),choice)
      }
      assert.equal(drawings.size,n,id)
      assert.equal(answers.size,n,id)
    }
  }
})

test('Okända frågor, felaktiga kort och glesa arrayer blir inte spelbara',()=>{
  for(const kit of Object.values(kits)){
    const [{question,clue}]=kit.deal(2)
    assert.equal(kit.solve('',clue),-1)
    assert.equal(kit.solve(question,clue.slice(1)),-1)
    const value=kit.solve(question,clue)
    for(const bad of [null,1,false,'1',[],{},new Array(value.length)]){
      assert.equal(kit.solve(question,bad),-1)
      assert.equal(kit.valid(bad),false)
    }
    for(const bad of [-1,24,1.2,'1',null]){
      assert.equal(kit.solve(question,[bad,...clue.slice(1)]),-1)
      assert.equal(kit.valid([bad,...value.slice(1)]),false)
    }
    // Varken en utdelad bild eller ett svar får peka in i kortleken.
    clue[0]=99
    value[0]=99
    const [fresh]=kit.deal(2)
    assert.notEqual(fresh.clue[0],99)
    assert.notEqual(kit.solve(question,fresh.clue)[0],99)
  }
})

const delta=[-4,1,4,-1]
function step(cell,d){
  const next=cell+delta[d]
  assert.ok(next>=0 && next<=11 && Math.abs(next%4-cell%4)<=1)
  return next
}

test('Varje labyrint har en enda väg mellan A och B med högst sju steg i båda riktningarna',()=>{
  const {maze}=kits
  const [forward,back]=prompts(maze)
  const lengths=new Set()
  for(const walls of allCards(maze)){
    const queue=[8],seen=new Set(queue)
    let passages=0
    for(const cell of queue)for(let d=0;d<4;d++){
      if(!(walls[cell]&(1<<d)))continue
      const next=step(cell,d)
      assert.ok(walls[next]&(1<<((d+2)%4)))
      passages++
      if(!seen.has(next)){seen.add(next);queue.push(next)}
    }
    // En sammanhängande graf med 12 noder och 11 kanter är ett träd.
    assert.equal(seen.size,12)
    assert.equal(passages,22)
    const path=maze.solve(forward,walls)
    const reverse=maze.solve(back,walls)
    assert.deepEqual(reverse,path.slice().reverse().map(d=>(d+2)%4))
    lengths.add(path.length)
    let cell=8
    for(const d of path){
      assert.ok(walls[cell]&(1<<d))
      cell=step(cell,d)
    }
    assert.equal(cell,3)
  }
  assert.deepEqual([...lengths].sort(),[5,7])
})

// Oberoende sökning med enbart lagliga lyft av översta lådan i en stapel.
function liftCounts(){
  const initial=[1,2,3,4,0,0]
  const counts=new Map([[initial.join(),0]])
  const queue=[initial]
  for(const row of queue)for(const a of [0,2,4])for(const b of [0,2,4]){
    if(a===b||!row[a]||row[b+1])continue
    const source=row[a+1]?a+1:a, target=row[b]?b+1:b
    const next=row.slice()
    next[target]=row[source]
    next[source]=0
    if(counts.has(next.join()))continue
    counts.set(next.join(),counts.get(row.join())+1)
    queue.push(next)
  }
  return counts
}

test('Traversen kräver tre till fem lyft, även när staplarna ska speglas',()=>{
  const {crane}=kits
  const [normal,mirror]=prompts(crane)
  const reachable=liftCounts()
  for(const row of allCards(crane)){
    const flipped=crane.solve(mirror,row)
    assert.deepEqual(crane.solve(normal,row),row)
    assert.deepEqual(flipped,[row[4],row[5],row[2],row[3],row[0],row[1]])
    for(const cargo of [row,flipped]){
      assert.ok(crane.valid(cargo))
      assert.ok([3,4,5].includes(reachable.get(cargo.join())))
    }
  }
  assert.equal(crane.valid([0,2,3,4,1,0]),false)
  assert.equal(crane.valid([1,1,3,4,0,0]),false)
})

test('Robotarmens kompilerade program når varje punkt i rätt ordning',()=>{
  const {rover}=kits
  for(const route of allCards(rover))for(const [start,question] of prompts(rover).entries()){
    const code=rover.solve(question,route)
    assert.ok(rover.valid(code))
    assert.ok(code.length<=7)
    const path=[8]
    let facing=start
    for(const cmd of code){
      if(cmd===1)path.push(step(path.at(-1),facing))
      else facing=(4+facing+(cmd===0?-1:1))%4
    }
    assert.equal(path.length,5)
    assert.deepEqual(path,route)
  }
  assert.equal(rover.valid([0,0,1,1,1,1]),false)
  assert.equal(rover.valid([1,1,2,1,1,0]),false)
})

test('Djupsökning använder tre olika bäringar och djup, med vändbar pingordning',()=>{
  const {sonar}=kits
  const [normal,reverse]=prompts(sonar)
  for(const row of allCards(sonar)){
    assert.equal(new Set(row.map(c=>Math.floor(c/3))).size,3)
    assert.deepEqual(row.map(c=>c%3).sort(),[0,1,2])
    assert.deepEqual(sonar.solve(normal,row),row)
    assert.deepEqual(sonar.solve(reverse,row),row.slice().reverse())
    assert.ok(sonar.valid(row))
  }
  assert.equal(sonar.valid([1,2,1]),false)
  assert.equal(sonar.valid([0,12,24]),false)
})

test('Kartorna visar fyra steg respektive nummer och ring för alla ekon',()=>{
  for(const card of allCards(kits.rover)){
    const map=kits.rover.picture(card)
    assert.equal(map.match(/<i class="/g).length,4)
    assert.ok(map.includes('Steg 1 av 4'))
  }
  for(const card of allCards(kits.sonar)){
    const map=kits.sonar.picture(card)
    assert.doesNotMatch(map,/NaN|undefined/)
    const coords=Array.from(map.replaceAll(/<\/?i>/g,'').matchAll(/Nr (\d) · Ring (\d)/g),([,n,d])=>(n-1)*3+(d-1))
    assert.deepEqual(coords,card)
  }
})
