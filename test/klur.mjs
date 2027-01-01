import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import bank from '../games/klurklubben/bank.js'
import game from '../games/klurklubben/game.js'

function setup(n=3){
  let now=0
  const room=new Room(()=>now)
  const players=Array.from({length:n},(_,i)=>room.join('Test '+i))
  const act=(i,op,value,version=room.version)=>room.act({key:i<0?room.host:players[i],op,version,value})
  const host=(...args)=>act(-1,...args)
  return {room,act,host,advance:ms=>{now+=ms}}
}
const text={...game.defaults,pack:'text'}

test('Hela Klurklubbens frågebank fungerar fristående med samma facit på TV och mobil',()=>{
  assert.equal(bank.all.length,732)
  assert.equal(new Set(bank.all.map(q=>q.id)).size,732)
  for(const item of bank.all){
    for(let i=0;i<(item.vary?12:1);i++){
      const q=bank.get(item.id,i)
      assert.ok(q.q && q.hint && q.why,q.id)
      if(q.interactive){
        assert.ok(q.valid(q.example) && q.right(q.example),q.id)
        assert.ok(q.example.length<=32)
        assert.ok(bank.Workshop.form(q,bank.Workshop.editor(q)).includes('data-build'))
        assert.ok(bank.Workshop.board(q,q.example,'solution'))
      } else {
        assert.equal(q.a.length,4)
        assert.equal(new Set(q.a).size,4,q.id)
        assert.deepEqual(q.a,bank.get(item.id,i).a)
        if(q.diagram) bank.board(q.diagram,i)
        if(q.change) assert.ok(q.before && q.picture && q.solution)
      }
    }
  }
})

test('Varje omgång varierar och tidigare kluringar ligger sist i kön',()=>{
  for (const level of [1,2,3]) for (const pack of Object.keys(game.packs)){
    const seen=new Set()
    for(let i=0;i<3;i++){
      const g=game.start(8,10,{...text,pack,level},[...seen])
      assert.equal(new Set(g.deck.map(d=>d.id)).size,5)
      for(const row of g.deck){
        assert(!seen.has(row.id),row.id)
        seen.add(row.id)
        assert.equal(bank.get(row.id).level,level)
      }
    }
  }
})

test('En spelare som tappat kontakten hindrar inte facit, men alla på plats får svara först',()=>{
  const {act,host,advance}=setup()
  host('start',{...text,seconds:60})
  act(0,'klur',{pick:0,edit:0})
  advance(16000)
  act(0,'poll')
  act(1,'poll')
  assert.deepEqual(host('poll').online,[true,true,false])
  assert.throws(()=>host('reveal'))
  act(1,'klur',{pick:1,edit:0})
  const result=host('reveal')
  assert.equal(result.klur.phase,'reveal')
  assert.equal(result.klur.scores[2],0)
  assert.equal(act(2,'poll').klur.right,false)
})

test('Ledtrådar släpper inget facit, ett omsänt svar räknas en gång och alla får ändra sig',()=>{
  const {act,host,room}=setup()
  const start=host('start',text)
  const {id,choices}=start.klur
  const good=choices.indexOf(bank.get(id).a[0])
  assert.equal(start.klur.answer,undefined)
  const pick={edit:0,pick:(good+1)%4}
  act(0,'klur',pick)
  assert.throws(()=>act(0,'klur',pick))
  assert.throws(()=>act(1,'reveal'))
  assert.throws(()=>host('reveal'))
  assert.equal(host('hint').klur.hint,true)
  assert.equal(act(0,'poll').klur.pick,pick.pick)
  assert.equal(act(1,'poll').klur.pick,null)
  assert.equal(host('poll').klur.pick,undefined)
  act(0,'klur',{pick:good,edit:1})
  act(1,'klur',{pick:good,edit:0})
  act(2,'klur',pick)
  assert.equal(start.version,room.version)
  const result=host('reveal')
  assert.deepEqual(result.klur.scores,[1,1,0])
  assert.throws(()=>host('reveal'))
  assert.equal(act(2,'poll').klur.right,false)
  assert.equal(act(2,'poll').klur.correct,undefined)
  host('next')
  assert.throws(()=>act(2,'klur',pick,start.version))
  assert.equal(act(2,'poll').klur.pick,null)
})

test('Värden rättar pussel och stänger en utgången fråga även när det första meddelandet är ett sent svar',()=>{
  const {advance,host,act}=setup(2)
  const {id,variant}=host('start',{...text,pack:'puzzle'}).klur
  const {example}=bank.get(id,variant)
  assert.throws(()=>act(0,'klur',{pick:[],edit:0}))
  assert.throws(()=>act(0,'klur',{pick:'?'.repeat(50),edit:0}))
  act(0,'klur',{edit:0,pick:example})
  advance(40000)
  const late=act(1,'klur',{edit:0,pick:example})
  assert.equal(late.klur.phase,'reveal')
  assert.deepEqual(late.klur.scores,[1,0])
  assert.equal(late.klur.pick,null)
  assert.deepEqual(host('poll').klur.correct,[true,false])
})

test('Minnesskärmen har inga svarsknappar och en gammal omgång kan inte påverka ett annat spel',()=>{
  const {room,act,host,advance}=setup()
  const start=host('start',text)
  const id=bank.all.find(q=>q.change).id
  room.g.deck[0]={id,variant:0}
  room.g.opens=6000
  room.g.order=[...bank.get(id).a]
  assert.equal(act(1,'poll').klur.phase,'study')
  assert.equal(act(1,'poll').klur.choices,undefined)
  assert.throws(()=>act(1,'klur',{edit:0,pick:0}))
  advance(6000)
  assert.equal(act(1,'poll').klur.phase,'question')
  act(1,'klur',{edit:0,pick:1})
  for(const mode of ['tick',undefined,text]){
    host('reset')
    const after=host('start',mode)
    assert.deepEqual(after.names,start.names)
    assert.deepEqual(after.avatars,start.avatars)
    assert.throws(()=>act(1,'klur',{edit:0,pick:3},start.version))
  }
  assert.equal(act(1,'poll').klur.pick,null)
})

test('Klurklubben kan startas med en mobil. Tomma rum och felaktiga val stoppas',()=>{
  for(const n of [0,9]) assert.throws(()=>game.start(n,0,text))
  for(const config of [{pack:'toString'},{count:500},{seconds:-1},{level:'3'}])
    assert.throws(()=>game.start(1,0,{...text,...config}))
  const {host,act}=setup(1)
  host('start',text)
  for(let i=0;i<5;i++){
    const t=act(0,'poll').klur
    assert.equal(t.index,i)
    act(0,'klur',{pick:0,edit:0})
    host('reveal')
    host('next')
  }
  assert.equal(host('poll').klur.phase,'final')
  assert.throws(()=>host('next'))
  assert.equal(host('reset').klur,undefined)
})

test('Klurklubbens fyra val visas direkt i lobbyn och varje ändring når spelarna',async()=>{
  const {act,host,room}=setup(2),buttons=new Map()
  const source=await readFile(new URL('../games/klurklubben/ui.js',import.meta.url),'utf8')
  const ui=runInNewContext(source+'\nKlurUI',{
    KlurGame:game,KlurBank:bank,document:{body:{dataset:{}}},$:()=>({}),
    btn:(id,label,cls,attrs)=>'<button data-id="'+id+'" '+attrs+'>'+label+'</button>',
    on:(id,fn)=>buttons.set(id,fn)
  })
  ui.bindChoices(()=>host('setup',ui.selection()))
  assert.equal(buttons.size,13)
  assert.equal(ui.choices().match(/role="group"/g).length,4)
  assert.equal(ui.choices().match(/aria-pressed="true"/g).length,4)
  const expected={...game.defaults}
  for(const [key,val] of [['pack','eyes'],['level',1],['count',10],['seconds',25]]){
    const id='klur-'+key+'-'+val
    buttons.get(id)()
    expected[key]=val
    assert.deepEqual(act(1,'poll').lobby,expected)
    assert.ok(ui.choices().includes('data-id="'+id+'" aria-pressed="true"'))
    const saved=room.version
    buttons.get(id)()
    assert.equal(room.version,saved)
  }
  assert.equal(ui.summary(),'Syn och minne · 7–9 år · 10 frågor · 25 s')
  host('start',ui.selection())
  assert.deepEqual(host('reset').lobby,expected)
})

test('facit följer serverns klocka och bara TV:n får veta vem som svarade vad',()=>{
  const g=game.start(2,1000,{level:2,pack:'text',count:5,seconds:40})
  game.act(g,0,'klur',{pick:1,edit:g.edits[0]},1200)
  game.act(g,1,'klur',{pick:3,edit:g.edits[1]},1300)
  assert.equal(game.view(g,-1,1400).picks,undefined)
  game.act(g,-1,'reveal',undefined,2000)
  const tv=game.view(g,-1,2750), phone=game.view(g,0,2750)
  assert.equal(tv.elapsed,750)
  assert.equal(phone.elapsed,750)
  assert.deepEqual(tv.picks,[1,3])
  assert.equal('picks' in phone,false)
})
