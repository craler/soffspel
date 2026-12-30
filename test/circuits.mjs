import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFile} from 'node:fs/promises'
import TickCircuits from '../games/tick/circuits.js'

const kits=TickCircuits(cards=>cards.slice())
const ids=['cascade','rotor','slider','trace']
const names=['Kedjereaktion','Motrotation','Skjutpussel','Strömvägen']

test('De fyra instrumenten fungerar som klassiskt skript och ger alla 2–8 spelare olika målbilder',async()=>{
  const text=await readFile(new URL('../games/tick/circuits.js',import.meta.url),'utf8')
  const browser=runInNewContext(text+'\nTickCircuits(cards=>cards.slice().reverse())')
  assert.deepEqual(Object.keys(kits),ids)
  for(const [i,id] of ids.entries()){
    const kit=kits[id]
    assert.equal(kit.title,names[i])
    assert.ok(kit.lead.length<=48&&kit.help&&kit.hint)
    assert.equal(typeof kit.activate,'function')
    assert.equal(typeof kit.mount,'function')
    for(let n=2;n<=8;n++){
      const cards=kit.deal(n),pictures=new Set()
      assert.equal(cards.length,n)
      assert.equal(new Set(cards.map(({clue})=>clue.join())).size,n)
      for(const {clue,question} of cards){
        Object.freeze(clue)
        assert.ok(clue.every(Number.isInteger))
        const drawing=kit.picture(clue)
        assert.ok(drawing.startsWith('<div class="tick-picture '+id+'">'))
        assert.match(drawing,/aria-label=/)
        pictures.add(drawing.replace(/ (?:data-goal|aria-label)="[^"]*"/g,''))
        const answer=kit.solve(question,clue)
        assert.ok(kit.valid(answer))
        assert.deepEqual(Array.from(browser[id].solve(question,clue)),answer)
        answer[0]=-1
        assert.ok(kit.valid(kit.solve(question,clue)))
      }
      assert.equal(pictures.size,n)
      const altered=kit.deal(n)
      altered[0].clue[0]=-1
      assert.deepEqual(kit.deal(n),cards)
    }
  }
})

test('Ingen gåta accepterar ett trasigt kort, ett tomt svar eller ogiltiga värden',()=>{
  for(const kit of Object.values(kits)){
    const {question,clue}=kit.deal(2)[0]
    const right=kit.solve(question,clue)
    for(const bad of [null,undefined,'',[...clue,0],clue.slice(1),[-1,...clue.slice(1)]]){
      assert.equal(kit.solve(question,bad),-1)
    }
    assert.equal(kit.solve('Okänd fråga',clue),-1)
    for(const bad of [null,undefined,0,{},[],right.join(),new Array(right.length),right.slice(1),[...right,0],
      ...[-1,6,'1',true,1.5,null,NaN].map(x=>[x,...right.slice(1)])]){
      assert.equal(kit.valid(bad),false)
    }
  }
  assert.equal(kits.slider.valid([1,1,2,3,4,0]),false)
  assert.equal(kits.cascade.valid([0,1,1,0,1,2]),false)
  assert.equal(kits.trace.valid([4,4,4,4,4,4]),false)
  assert.equal(kits.rotor.valid([0,1,4]),false)
})

// Gå igenom alla tillstånd från startläget med oberoende dragregler.
function checkDistances(kit,initial,next,min,max,count){
  const distances=new Map([[initial,0]])
  for(const [state,d] of distances){
    for(const value of next(state)) if(!distances.has(value)) distances.set(value,d+1)
  }
  const eligible=Array.from(distances).filter(([,d])=>d>=min&&d<=max).map(([s])=>s)
  assert.equal(eligible.length,count)
  const cards=kit.deal(eligible.length)
  const solutions=cards.map(({question,clue})=>kit.solve(question,clue).join(''))
  assert.deepEqual(solutions.toSorted(),eligible.toSorted())
  for(const {clue,question} of cards) assert.deepEqual(kit.solve(question,clue),clue)
}

test('Alla nio lampmål går att nå på två till fem tryck utan diagonala grannar',()=>{
  const touches=['013','0124','125','034','1345','245']
  checkDistances(kits.cascade,'000000',s=>touches.map(changed=>
    Array.from(s,(value,i)=>changed.includes(i)?1-Number(value):value).join('')),2,5,9)
})

test('Alla 44 visarmål nås på tre till sex kvartsvarv med motrotation på angränsande ur',()=>{
  const deltas=[[1,-1,0],[-1,1,-1],[0,-1,1]]
  checkDistances(kits.rotor,'000',s=>deltas.map(row=>
    row.map((change,i)=>(Number(s[i])+change+4)%4).join('')),3,6,44)
})

test('Skjutpusslets 40 mål kräver mellan tre och sju lagliga förflyttningar av tomrutan',()=>{
  const next=[[1,3],[0,2,4],[1,5],[0,4],[1,3,5],[2,4]]
  checkDistances(kits.slider,'123450',s=>{
    const hole=s.indexOf('0')
    return next[hole].map(index=>{
      const a=Array.from(s)
      a[hole]=s[index]
      a[index]='0'
      return a.join('')
    })
  },3,7,40)
})

test('Alla 4096 kombinationer av rörlägen ger exakt en användbar väg för varje målkort',()=>{
  // Tabellen pekar från varje ruta norrut, österut, söderut och västerut.
  const neighbors=[['A',1,3,'J'],['B',2,4,0],['C','D',5,1],[0,4,'H','I'],[1,5,'G',3],[2,'E','F',4]]
  const turns=[[0,1],[1,2],[2,3],[3,0]]
  const paths=new Map()
  for(let n=0;n<4096;n++){
    const angles=Array.from(n.toString(4).padStart(6,'0'),Number)
    for(const input of [0,1,2]){
      const path=Array(6).fill(4)
      let current=input,previous='ABC'[input]
      while(typeof current==='number'){
        const ends=turns[angles[current]].map(side=>neighbors[current][side])
        if(!ends.includes(previous)) break
        assert.equal(path[current],4)
        path[current]=angles[current]
        const target=ends.find(target=>target!==previous)
        previous=current
        current=target
      }
      if(typeof current!=='string') continue
      const pair='ABC'[input]+current
      if(!paths.has(pair)) paths.set(pair,new Set())
      paths.get(pair).add(path.join(''))
    }
  }
  const {solve,deal}=kits.trace
  for(const {clue:[start,end],question} of deal(8)){
    const pair='ABC'[start]+'ABCDEFGHIJ'[end]
    const answer=solve(question,[start,end])
    assert.ok(answer.filter(x=>x!==4).length>=3)
    assert.deepEqual(paths.get(pair),new Set([answer.join('')]))
    assert.equal(solve(question,[(start+1)%3,end]),-1)
  }
  assert.equal(paths.get('BG').size,2)
  assert.ok(deal(8).every(({clue})=>clue.join()!=='1,6'))
})
