import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source = await readFile(new URL('../games/tick/bomb.js', import.meta.url),'utf8')

// Kör monteringen med reservduken och en styrbar klocka. Samma vridning,
// spärrar och sparade etapper används av WebGL-vyn.
function fixture(reduced=false) {
  let time=0, id=0
  const queue=new Map(), flags=new Set()
  const context=new Proxy({
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}})
  },{get:(target,key)=>target[key]??(()=>{})})
  const document={createElement:()=>Object.assign(new EventTarget(),{
    style:{},setAttribute(key,value){this[key]=value},getContext:()=>context,remove(){}
  })}
  const container=Object.assign(new EventTarget(),{
    dataset:{},style:{},
    append(element){this.canvas=element},
    toggleAttribute(key,on){if(on)flags.add(key);else flags.delete(key)},
    removeAttribute(key){flags.delete(key)},
    getBoundingClientRect:()=>({width:320}),
    setPointerCapture(){},hasPointerCapture:()=>false
  })
  const local=runInNewContext(source+'\nTickBomb',{
    document,window:new EventTarget(),location:{protocol:'file:'},CustomEvent,
    performance:{now:()=>time},matchMedia:()=>({matches:reduced}),
    requestAnimationFrame:cb=>{queue.set(++id,cb);return id},
    cancelAnimationFrame:n=>queue.delete(n)
  })
  const bomb=local.mount(container)
  const step=ms=>{
    time+=ms
    const callbacks=[...queue.values()]
    queue.clear()
    callbacks.forEach(cb=>cb())
  }
  const pointer=(type,x,y)=>container.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,pointerId:1,button:0,clientX:x,clientY:y
  }))
  return {bomb,container,flags,step,pointer,queue,label:()=>container.canvas['aria-label']}
}

test('Vridning överlever nedräkning och pilbyte, baksidan bevarar inledande nollor',()=>{
  const {bomb,label,flags,pointer}=fixture(true)
  const config={model:4,seed:77,serial:'036',module:'wires',active:true,arrow:1}
  bomb.update(101,'playing',.75,config)
  assert.match(label(),/01:41.*höger/)
  pointer('pointerdown',50,50)
  pointer('pointermove',230,50)
  pointer('pointerup',230,50)
  assert.equal(bomb.side,1)
  assert.ok(flags.has('data-oblique'))
  bomb.update(100,'playing',.75,{...config,arrow:-1})
  assert.match(label(),/01:40.*0 3 6/)
  bomb.turn(0)
  assert.equal(bomb.side,0)
  assert.match(label(),/vänster/)
  bomb.update(100,'playing',.75,{...config,arrow:0})
  assert.doesNotMatch(label(),/Pil/)
  pointer('pointerdown',50,50)
  pointer('pointermove',53,210)
  pointer('pointerup',53,210)
  assert.equal(bomb.side,0)
  bomb.destroy()
})

test('Nytt lås öppnas en gång, återanslutning och reducerad rörelse visar målläget direkt',()=>{
  for(const reduced of [false,true]) {
    const {bomb,container,flags,step,queue}=fixture(reduced)
    const config={model:1,seed:5}
    bomb.update(68,'playing',.5,config)
    assert.equal(container.dataset.mechanism,'2')
    assert.ok(!flags.has('data-opening'))
    bomb.update(67,'playing',.75,config)
    assert.equal(flags.has('data-opening'),!reduced)
    step(440)
    bomb.update(66,'playing',.75,config)
    step(440)
    assert.ok(!flags.has('data-opening'))
    assert.equal(container.dataset.mechanism,'3')
    bomb.update(65,'won',1,config)
    assert.equal(container.dataset.mechanism,'4')
    assert.equal(flags.has('data-puff'),!reduced)
    step(1700)
    assert.ok(!flags.has('data-puff'))
    assert.equal(queue.size,0)
    bomb.destroy()
  }
})
