import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
const source=await readFile('shared/scene.js','utf8')

// En liten scen med egen klocka. Ridån ska kunna provas utan webbläsare.
function stage({calm=false}={}){
  let now=0, next=1
  const timers=new Map(), shown=[], curtains=[]
  const document={hidden:false,body:{append:e=>{e.on=true}},querySelector:()=>null,
    createElement(){const e={dataset:{},style:{setProperty(){}},setAttribute(){},remove(){e.on=false}};curtains.push(e);return e}}
  const context={document,matchMedia:()=>({matches:calm}),
    setTimeout:(fn,ms)=>{timers.set(next,{fn,at:now+ms});return next++},clearTimeout:id=>timers.delete(id),
    Art:{couch:{back:'',front:''},avatar:a=>'<figur'+a+'>'}}
  const Scene=runInNewContext(source+';Scene',context)
  return {Scene,shown,curtains,document,
    show:(state,name)=>Scene.change(state,()=>shown.push(name)),
    wait(ms){
      const end=now+ms
      for(;;){
        const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0]
        if(!due) break
        now=due[1].at; timers.delete(due[0]); due[1].fn()
      }
      now=end
    }}
}
const lobby=game=>({i:-1,avatars:[0,3],lobby:{game}})
const klur={i:-1,avatars:[0,3],klur:{phase:'question'}}

test('första vyn och ändringar inom samma spel visas direkt utan ridå',()=>{
  const s=stage()
  s.show(lobby('relay'),'start'); s.show(lobby('relay'),'ny spelare')
  assert.deepEqual(s.shown,['start','ny spelare'])
  assert.equal(s.curtains.length,0)
})

test('ridån tar med alla spelare och byter vy när den är stängd',()=>{
  const s=stage()
  s.show(lobby('relay'),'rita'); s.show(lobby('klur'),'klur')
  assert.deepEqual(s.shown,['rita'])
  assert.match(s.curtains[0].innerHTML,/Klurklubben.*figur0.*figur3/s)
  s.wait(340)
  assert.deepEqual(s.shown,['rita','klur'])
  s.wait(1000)
  assert.equal(s.curtains[0].on,false)
})

test('bara det senaste läget visas om värden hinner vidare under ridån',()=>{
  const s=stage()
  s.show(lobby('relay'),'rita'); s.show(lobby('klur'),'lobby'); s.wait(100); s.show(klur,'fråga'); s.wait(2000)
  assert.deepEqual(s.shown,['rita','fråga'])
  assert.equal(s.curtains.length,1)
})

test('mobilen visar bara den egna figuren i soffan',()=>{
  const s=stage()
  s.show({...lobby('relay'),i:1},'rita'); s.show({...lobby('bluff'),i:1},'bluff')
  assert.match(s.curtains[0].innerHTML,/figur3/)
  assert.doesNotMatch(s.curtains[0].innerHTML,/figur0/)
})

test('ingen väntar på ridån vid lugnare rörelser eller i en dold flik',()=>{
  const calm=stage({calm:true})
  calm.show(lobby('relay'),'a'); calm.show(lobby('tick'),'b')
  assert.deepEqual(calm.shown,['a','b'])
  const hidden=stage()
  hidden.show(lobby('relay'),'a'); hidden.document.hidden=true; hidden.show(lobby('tick'),'b')
  assert.deepEqual(hidden.shown,['a','b'])
})

test('ett stängt rum tar bort ridån och dess väntande vy',()=>{
  const s=stage()
  s.show(lobby('relay'),'a'); s.show(lobby('tick'),'b'); s.Scene.reset(); s.wait(3000)
  assert.deepEqual(s.shown,['a'])
  assert.equal(s.curtains[0].on,false)
})

test('galleriets dom jämför ordet utan hänsyn till versaler och tecken',async()=>{
  const ui=await readFile('games/ritstafetten/ui.js','utf8')
  const verdict=runInNewContext('('+ui.match(/function verdict\(items\) \{[\s\S]*?\n\}/)[0]+')')
  assert.equal(verdict([{text:'Ubåt'},{image:'x'},{text:'UBÅT!'}]).same,true)
  assert.equal(verdict([{text:'Ubåt'},{image:'x'},{text:'Fisk'},{image:'y'}]).to,'Fisk')
  assert.equal(verdict([{text:'Ubåt'},{image:'x'},{skip:true}]),null)
})
