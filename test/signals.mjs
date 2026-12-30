import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import TickSignals from '../games/tick/signals.js'

const ids=['pulse','relay','binary','antenna','patch','stamp','echo']
const signals=TickSignals(items=>items.slice())
const digits=[0,1,2,3]

test('Sju olika instrument kan användas både i Node och som klassiskt skript',async()=>{
  const script=await readFile(new URL('../games/tick/signals.js',import.meta.url),'utf8')
  const browser=runInNewContext(script+'\nTickSignals(a=>a.slice().reverse())')
  assert.deepEqual(Object.keys(signals),ids)
  assert.deepEqual(Object.keys(browser),ids)
  for(const [id,m] of Object.entries(signals)){
    assert.ok(m.title.length<=13&&m.lead.length<=48&&m.help&&typeof m.hint==='string')
    assert.equal(typeof m.mount,'function')
    for(const {question,clue} of JSON.parse(JSON.stringify(m.deal(8)))){
      const answer=browser[id].solve(question,clue)
      assert.ok(m.valid(answer))
      assert.deepEqual(JSON.parse(JSON.stringify(answer)),m.solve(question,clue))
    }
  }
})

test('Unika synliga bilder för 2–8 spelare även med oblandad kortlek',()=>{
  for(const [id,m] of Object.entries(signals)){
    for(let n=2;n<=8;n++){
      const cards=m.deal(n)
      assert.equal(cards.length,n)
      assert.equal(new Set(cards.map(({clue})=>clue.join(','))).size,n,id)
      assert.ok(new Set(cards.map(({question})=>question)).size>1,id)
      const visuals=new Set()
      for(const {question,clue} of cards){
        Object.freeze(clue)
        assert.ok(clue.every(Number.isInteger))
        const drawing=m.picture(clue)
        assert.ok(drawing.startsWith('<div class="tick-picture '+id+'">'))
        assert.match(drawing,/role="img" aria-label="[^"]+"/)
        visuals.add(drawing.replace(/ (?:data-[a-z]+|aria-label)="[^"]*"/g,''))
        assert.equal(m.valid(m.solve(question,clue)),true,id)
        assert.equal(m.solve('',clue),-1)
        assert.equal(m.solve(question,clue.slice(1)),-1)
      }
      assert.equal(visuals.size,n,id)
      const first=m.deal(n)
      first[0].clue[0]=-1
      assert.deepEqual(m.deal(n),cards)
    }
  }
})

test('Reglagen avvisar bland annat strängar, tomma platser och ogiltiga värden',()=>{
  for(const [id,m] of Object.entries(signals)){
    const card=m.deal(2)[0]
    const solution=m.solve(card.question,card.clue)
    for(const value of [-1,16,null,1.5,NaN,true,'1',{},[],[0],[1,2,3,4,5]]) assert.equal(m.valid(value),false,id)
    if(Array.isArray(solution)){
      assert.equal(m.valid(0),false)
      for(const wrong of [2.5,-1,'1',null,4,undefined]){
        assert.equal(m.valid([wrong,...solution.slice(1)]),false)
      }
      assert.equal(m.valid(new Array(solution.length)),false)
      assert.equal(m.valid(solution.slice(1)),false)
    }else{
      assert.equal(m.valid([solution]),false)
      const last=['binary','echo'].includes(id)?15:3
      assert.equal(m.valid(0),true)
      assert.equal(m.valid(last),true)
      assert.equal(m.valid(last+1),false)
    }
  }
})

test('Telegrafen läser kort och lång från båda håll utan att skriva i bilden',()=>{
  const {solve,valid}=signals.pulse
  const clue=Object.freeze([1,0,1,0])
  assert.deepEqual(solve('Hur går pulserna från vänster?',clue),[1,0,1,0])
  assert.deepEqual(solve('Hur går pulserna från höger?',clue),[0,1,0,1])
  assert.equal(valid([0,2,0,1]),false)
})

test('Reläerna skiljer på båda, minst en och exakt en',()=>{
  const {solve,valid}=signals.relay
  const clue=[0,0,1,1,1,0]
  assert.deepEqual(solve('Vilka har båda lamporna tända?',clue),[0,1,0])
  assert.deepEqual(solve('Vilka har minst en tänd lampa?',clue),[0,1,1])
  assert.deepEqual(solve('Vilka har exakt en tänd lampa?',clue),[0,0,1])
  assert.equal(valid([0,0,2]),false)
})

test('Varje tänd och släckt uppsättning av lampor har rätt vikter',()=>{
  const {solve}=signals.binary
  for(let n=1;n<15;n++){
    const clue=n.toString(2).padStart(4,'0').split('').reverse().map(Number)
    assert.equal(solve('Vad blir summan av de tända?',clue),n)
    assert.equal(solve('Vad blir summan av de släckta?',clue),15-n)
  }
})

test('Antennens staplar motsvarar styrka i ordningen norr, öster, söder, väster',()=>{
  const {picture,solve}=signals.antenna
  const clue=[1,3,0,2]
  assert.match(picture(clue),/Norr 2, Öster 4, Söder 1, Väster 3/)
  assert.equal(solve('Var är signalen starkast?',clue),1)
  assert.equal(solve('Var är signalen svagast?',clue),2)
  assert.equal(solve('Var är signalen näst starkast?',clue),3)
})

test('Växelns kurvor når rätt hål i varje korsning och frågans ordning avgör svaret',()=>{
  const {picture,solve,valid}=signals.patch
  const letters='ABCD'
  let cards=0
  for(const a of digits)for(const b of digits)for(const c of digits)for(const d of digits){
    const clue=[a,b,c,d]
    if(new Set(clue).size<4||clue.filter((v,i)=>v===i).length>=2)continue
    cards++
    const paths=Array.from(picture(clue).matchAll(/<path d="([^"]+)" stroke="#0f181b"/g),m=>m[1])
    assert.equal(paths.length,4)
    for(const i of digits){
      const [start,...rows]=paths[i].split('C')
      assert.equal(start,'M'+(30+i*60)+' 22')
      let previous=30+i*60
      for(const row of rows){
        const x=Number(row.split(',').at(-1).split(' ')[0])
        assert.ok(Math.abs(x-previous)<=60)
        previous=x
      }
      assert.equal(previous,30+clue[i]*60)
      for(const j of digits)if(i!==j){
        assert.deepEqual(solve('Vart går '+letters[i]+' och '+letters[j]+'?',clue),[clue[i],clue[j]])
      }
    }
  }
  assert.equal(cards,17)
  assert.equal(valid([1,1]),false)
  assert.equal(valid([3,0]),true)
})

test('Motivet och ramen avviker på olika stämplar i samtliga 48 fall',()=>{
  const {solve}=signals.stamp
  for(const shape of digits)for(const edge of digits)for(const motif of digits){
    if(edge===motif)continue
    const clue=digits.map(i=>(shape+(i===motif?1:0))%4+4*((shape+(i===edge?1:0))%2))
    assert.equal(solve('Vilken har en annan ram?',clue),edge)
    assert.equal(solve('Vilken har ett annat motiv?',clue),motif)
  }
})

test('Ekon kan peka bakåt till noll och framåt till femton sekunder',()=>{
  const {solve}=signals.echo
  for(const step of [1,2,3])for(let before=0;before+4*step<=15;before++){
    const clue=[1,2,3].map(i=>before+i*step)
    assert.equal(solve('Vid vilken sekund kom ekot före de tre?',clue),before)
    assert.equal(solve('Vid vilken sekund kommer nästa eko?',clue),before+4*step)
  }
  assert.equal(solve('Vid vilken sekund kommer nästa eko?',[2,4,7]),-1)
})
