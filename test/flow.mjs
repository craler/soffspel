import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import TickFlow from '../games/tick/flow.js'

const games=TickFlow(items=>items.slice())
const {tune,sluice,tape,ratchet}=games
const cards=game=>game.deal(400).map(({clue})=>Object.freeze(clue))
const printedNumbers=html=>Array.from(html.matchAll(/<b>(\d+)<\/b>/g),m=>Number(m[1]))

test('Olika kort för 2–8 spelare även med oblandad lek. Sparade svar tål omblandning',()=>{
  const shuffled=TickFlow(items=>items.toReversed())
  for(const [id,game] of Object.entries(games)){
    for(let n=2;n<=8;n++){
      const rows=game.deal(n)
      assert.equal(rows.length,n)
      assert.equal(new Set(rows.map(({clue})=>clue.join())).size,n,id)
      for(const {question,clue} of rows){
        const original=clue.slice()
        const choice=game.solve(question,clue)
        assert.ok(game.valid(choice))
        assert.deepEqual(shuffled[id].solve(question,clue),choice)
        choice[0]=-1
        assert.deepEqual(clue,original)
        clue[0]=-1
      }
      assert.ok(game.deal(n).every(({clue})=>clue.every(x=>x>=0)))
    }
  }
})

test('Okända frågor, fel antal värden, glesa listor och ogiltiga val avvisas',()=>{
  for(const game of Object.values(games)){
    const [{question,clue}]=game.deal(2)
    assert.equal(game.solve('',clue),-1)
    for(const bad of [null,42,'123',false,{},[],new Array(clue.length),clue.slice(1),clue.concat(0),
      ...[-1,9,0.5,'1',NaN,null].map(x=>[...clue.slice(0,-1),x])]){
      assert.equal(game.solve(question,bad),-1)
      assert.equal(game.valid(bad),false)
    }
  }
  for(const bad of [[1,1,1],[6,2,0],[2,0,0],[2,4,0],[3,2,2]]) assert.equal(tune.valid(bad),false)
  for(const bad of [[8,1,0],[2,6,0],[4,0,4],[1,1,1]]) assert.equal(sluice.valid(bad),false)
  assert.equal(tape.valid([0,1,2,3,4]),false)
  assert.equal(ratchet.valid([0,5,0]),false)
})

test('Trimmarens 24 vågor har rätt varv, höjd och startriktning. Spegling byter bara riktningen',()=>{
  const deck=cards(tune)
  assert.equal(new Set(deck.map(row=>row.join())).size,24)
  for(const clue of deck){
    const points=tune.picture(clue).match(/<polyline points="([^"]+)"/)[1]
    const y=points.split(' ').map(p=>Number(p.split(',')[1]))
    const peaks=y.filter((v,i)=>v<y[i-1]&&v<y[i+1]).length
    const height=Math.round((Math.max(...y)-Math.min(...y))/22)
    const downward=Number(y[1]>y[0])
    assert.deepEqual(clue,[peaks,height,downward])
    assert.deepEqual(tune.solve('Kan du återskapa vågen?',clue),clue)
    assert.deepEqual(tune.solve('Hur ser vågen ut spegelvänd i höjd?',clue),[peaks,height,1-downward])
  }
})

test('Slussens nio mål tar en till fyra hällningar och äldre rum kan spelas klart',()=>{
  // Flytta en liter i taget tills källan är tom eller målet fullt.
  const capacities=[8,5,3],moves=new Map([['800',0]])
  for(const [state,distance] of moves){
    for(const from of [0,1,2])for(const to of [0,1,2]){
      if(from===to)continue
      const amounts=Array.from(state,Number)
      while(amounts[from]>0&&amounts[to]<capacities[to]){
        amounts[from]--
        amounts[to]++
      }
      const next=amounts.join('')
      if(!moves.has(next))moves.set(next,distance+1)
    }
  }
  const eligible=Array.from(moves).filter(([,n])=>n>=1&&n<=4).map(([row])=>row)
  assert.equal(eligible.length,9)
  for(const [key,n] of moves){
    const row=Array.from(key,Number)
    if(n>=5&&n<=7)assert.deepEqual(sluice.solve('Hur ska vi fördela åtta liter?',row),row)
  }
  const deck=cards(sluice)
  assert.deepEqual(deck.map(row=>row.join('')).sort(),eligible.sort())
  for(const clue of deck){
    assert.deepEqual(printedNumbers(sluice.picture(clue)),clue)
    assert.deepEqual(sluice.solve('Hur ska vi fördela åtta liter?',clue),clue)
    assert.ok(sluice.valid(clue))
  }
})

test('Minnesbandets 324 följder kan spelas i båda riktningarna och läsas om från början',()=>{
  const deck=cards(tape)
  assert.equal(new Set(deck.map(row=>row.join())).size,4*3**4)
  for(const clue of deck){
    assert.ok(tape.valid(clue))
    assert.ok(clue.every((v,i)=>v!==clue[i-1]))
    assert.deepEqual(tape.solve('Spela in signalen i rätt ordning.',clue),clue)
    assert.deepEqual(tape.solve('Spela in signalen baklänges.',clue),clue.toReversed())
  }
  // Hjälparens kort ska visa en enda lampa per tryck, även efter sista steget.
  const clue=[3,0,2,1,0],next={},status={},on=new Set()
  const lights=Array.from('ABCD',(_,i)=>({classList:{toggle(_,lit){lit?on.add(i):on.delete(i)}}}))
  tape.activate({
    dataset:{values:tape.picture(clue).match(/data-values="([^"]+)"/)[1]},
    querySelectorAll:()=>lights,
    querySelector:key=>key==='[role=status]'?status:next
  })
  for(const i of [...clue,clue[0]]){
    next.onclick()
    assert.deepEqual([...on],[i])
    assert.ok(status.textContent.endsWith('ABCD'[i]))
  }
})

test('Spärrhakens 80 sifferföljder visas som 1–5 och registreras som 0–4',()=>{
  const deck=cards(ratchet)
  assert.equal(new Set(deck.map(row=>row.join())).size,5*4**2)
  for(const clue of deck){
    assert.ok(ratchet.valid(clue))
    assert.ok(clue[0]!==clue[1]&&clue[1]!==clue[2])
    const printed=printedNumbers(ratchet.picture(clue))
    assert.deepEqual(printed.map(v=>v-1),clue)
    assert.deepEqual(ratchet.solve('Fånga från vänster till höger.',clue),clue)
    assert.deepEqual(ratchet.solve('Fånga från höger till vänster.',clue),clue.toReversed())
  }
})

test('Fånga läser rätt läge mellan bildrutorna och kan även styras manuellt',async()=>{
  const script=await readFile(new URL('../games/tick/flow.js',import.meta.url),'utf8')
  for(const manual of [false,true]){
    let now=0,answer
    const local=runInNewContext(script+'\nTickFlow(a=>a.slice()).ratchet',{
      matchMedia:()=>({matches:manual}),performance:{now:()=>now},requestAnimationFrame:()=>{}
    })
    const nodes=new Map()
    const find=key=>{
      if(!nodes.has(key))nodes.set(key,{children:[],dataset:{},setAttribute(){}})
      return nodes.get(key)
    }
    const key=name=>find('[data-id="'+name+'"]')
    local.mount({querySelector:find},{},row=>{answer=Array.from(row)})
    const advance=(time,count)=>{
      now=time
      if(manual)for(let i=0;i<count;i++)key('step').onclick()
      key('catch').onclick()
    }
    advance(539,0)
    advance(540,1)
    assert.equal(key('lock').disabled,true)
    key('backOne').onclick()
    advance(4*540,3)
    advance(5*540,4)
    assert.equal(key('lock').disabled,false)
    key('lock').onclick()
    assert.deepEqual(answer,[0,4,3])
  }
})
