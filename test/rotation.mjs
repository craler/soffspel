import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source = await readFile(new URL('../games/tick/bomb.js', import.meta.url),'utf8')

// Kör monteringen med reservduken och en styrbar klocka. Samma vridning,
// spärrar och sparade etapper används av WebGL-vyn.
function fixture(reduced=false,tryWire) {
  let time=0, id=0
  const queue=new Map(), flags=new Set(), frames=[]
  const context=new Proxy({
    clearRect(_x,_y,width){if(width===800)frames.push([])},
    lineTo(x,y){frames.at(-1)?.push([x,y])},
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
    getBoundingClientRect:()=>({left:0,top:0,width:320,height:320}),
    setPointerCapture(){},hasPointerCapture:()=>false
  })
  const local=runInNewContext(source+'\nTickBomb',{
    document,window:new EventTarget(),location:{protocol:'file:'},CustomEvent,
    performance:{now:()=>time},matchMedia:()=>({matches:reduced}),
    requestAnimationFrame:cb=>{queue.set(++id,cb);return id},
    cancelAnimationFrame:n=>queue.delete(n)
  })
  const bomb=local.mount(container,undefined,tryWire)
  const step=ms=>{
    time+=ms
    const callbacks=[...queue.values()]
    queue.clear()
    callbacks.forEach(cb=>cb())
  }
  const pointer=(type,x,y)=>container.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,pointerId:1,button:0,clientX:x,clientY:y
  }))
  return {bomb,container,flags,step,pointer,queue,frames,label:()=>container.canvas['aria-label']}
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

test('Timer och serienummer följer föremålets synliga sida även vid delvis vridning',()=>{
  for (let model=0;model<5;model++) {
    const {bomb,label,flags,pointer,step}=fixture(true)
    bomb.update(101,'playing',.75,{model,serial:'036',module:'wires',active:true,arrow:1})
    assert.ok(!flags.has('data-oblique'))
    pointer('pointerdown',160,70)
    for (const [x,side,tilted] of [[191,0,true],[241,1,true],[160,0,false],[128,0,false],[67,0,true],[29,1,true]]) {
      pointer('pointermove',x,73)
      step(32)
      assert.equal(bomb.side,side)
      assert.equal(flags.has('data-oblique'),tilted)
      assert.match(label(),side?/0 3 6/:/höger/)
    }
    pointer('pointerup',29,73)
    bomb.destroy()
  }
})

test('Bara tryck på framsidans sladdar provklipper i närbilden',()=>{
  const hits=[]
  const {bomb,pointer,step}=fixture(true,i=>hits.push(i))
  const tap=(x,y)=>{
    pointer('pointerdown',x,y)
    pointer('pointerup',x,y)
    step(16)
  }
  const config={model:4,seed:238,serial:'036',module:'wires',count:8,active:true}
  bomb.update(105,'playing',.75,config)
  // Stoppurets första och sista etikett, i en 320 px bred vy.
  tap(131,262)
  tap(261,237)
  assert.deepEqual(hits,[0,7])
  tap(125,110)
  pointer('pointerdown',131,262)
  pointer('pointermove',132,311)
  pointer('pointerup',132,311)
  pointer('pointerdown',131,262)
  pointer('pointercancel',131,262)
  pointer('pointerdown',131,262)
  pointer('pointermove',155,261)
  pointer('pointerup',155,261)
  bomb.turn(1)
  tap(131,262)
  bomb.turn(0)
  bomb.update(105,'won',1,config)
  tap(131,262)
  assert.deepEqual(hits,[0,7])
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

test('Bordet ligger fast under lodräta och sneda svep på alla fem nivåer',()=>{
  for(let model=0;model<5;model++){
    const {bomb,pointer,step,frames,queue,container}=fixture(true)
    const config={model,seed:123,serial:'004',module:'wires',count:8,active:true}
    bomb.update(101,'playing',.75,config)
    const pose=frames.at(-1)
    assert.ok(pose.length>30)
    assert.match(container.canvas.style.cssText,/touch-action:pan-y/)
    const swipe=(x,y)=>{
      pointer('pointerdown',60,151)
      pointer('pointermove',x,y)
      step(20)
      pointer('pointerup',x,y)
      step(20)
    }
    const before=frames.length
    swipe(60,0)
    swipe(61,275)
    assert.equal(frames.length,before)
    assert.equal(queue.size,0)
    swipe(126,151)
    const horizontal=frames.at(-1)
    assert.notDeepEqual(horizontal,pose)
    bomb.turn(0)
    assert.deepEqual(frames.at(-1),pose)
    swipe(126,18)
    assert.deepEqual(frames.at(-1),horizontal)
    bomb.turn(0)
    swipe(126,258)
    assert.deepEqual(frames.at(-1),horizontal)
    bomb.destroy()
    assert.equal(queue.size,0)
    const after=frames.length
    swipe(244,152)
    assert.equal(frames.length,after)
  }
})

test('Vridsidan och serienumret består genom upplåsningar och klipp',()=>{
  for(let model=0;model<5;model++){
    const {bomb,container,label,step,queue}=fixture()
    const info={model,count:8,serial:'005',seed:21}
    bomb.update(120,'playing',0,info)
    bomb.turn(1)
    for(let i=0;i<60;i++)step(32)
    assert.equal(bomb.side,1)
    for(let stage=1;stage<=3;stage++){
      bomb.update(120-stage,'playing',stage/4,info)
      step(400)
      bomb.update(119-stage,'playing',stage/4,info)
      step(600)
      assert.equal(container.dataset.mechanism,String(stage))
      assert.match(label(),/0 0 5/)
    }
    bomb.update(112,'playing',.75,{...info,active:true,cut:[1,6]})
    step(740)
    assert.match(label(),/0 0 5/)
    assert.equal(queue.size,0)
    bomb.turn(0)
    for(let i=0;i<60;i++)step(32)
    assert.equal(bomb.side,0)
    assert.doesNotMatch(label(),/Serienummer/)
    assert.equal(queue.size,0)
    bomb.destroy()
  }
})

test('UV-strålen kan riktas mot den öppna luckan på alla tio bombutföranden',()=>{
  const bomb=runInNewContext(source+'\nTickBomb')
  const locations=new Set()
  for(let model=0;model<5;model++){
    for(let seed=0;seed<256;seed++){
      const data={model,seed}
      const [x,y]=bomb.drawerPoint(data)
      assert.ok(x>.45&&x<.8&&y>.5&&y<.85)
      assert.deepEqual(bomb.drawerPoint({...data,serial:'508',count:8}),bomb.drawerPoint(data))
      locations.add(x.toFixed(2)+'/'+y.toFixed(2))
    }
  }
  assert.ok(locations.size>=10)
})
