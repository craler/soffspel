import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source=await readFile(new URL('../games/tick/uv.js',import.meta.url),'utf8')

test('UV-lampan följer träffytan vid rotation och släpper bild och storlekslyssnare vid avbrott',()=>{
  const queue=new Map(),values={},events=[]
  const controller=new AbortController()
  let signal=controller.signal,w=1280,h=720,time=100,seq=0,resize,removed=false,disconnected=false
  const screen={get clientWidth(){return w},get clientHeight(){return h},
    getBoundingClientRect:()=>({width:w,height:h,left:0,top:50}),
    style:{setProperty:(name,value)=>{values[name]=parseFloat(value)}},append(){}}
  const model={getBoundingClientRect:()=>({left:0,top:50,width:w,height:h})}
  const gradient=()=>({addColorStop(){}})
  const c=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    clearRect(){events.push('clear')},fillRect(){events.push('fill')}
  },{get:(t,k)=>t[k]??(()=>{})})
  const canvas={setAttribute(){},getContext:()=>c,remove(){removed=true}}
  const api=runInNewContext(source+'\nTickUV',{
    document:{createElement:()=>canvas},
    performance:{now:()=>time},devicePixelRatio:2,
    matchMedia:()=>({matches:false,addEventListener(){}}),
    requestAnimationFrame:cb=>{queue.set(++seq,cb);return seq},
    cancelAnimationFrame:id=>queue.delete(id),
    ResizeObserver:class{
      constructor(fn){resize=fn}
      observe(){}
      disconnect(){disconnected=true}
    }
  })
  const aim=api.mount(screen,signal,{model,center:[.5,.75]})
  aim([18,33])
  assert.equal(values['--uv-x'],18)
  assert.equal(values['--uv-y'],33)
  assert.equal(queue.size,0)
  assert.ok(canvas.width<=1600&&canvas.height<=1600)
  aim([50,65],null,false,true)
  assert.equal(queue.size,1)
  time+=120
  const step=[...queue.values()][0]
  queue.clear()
  step(time)
  assert.equal(values['--uv-x'],50)
  assert.equal(values['--uv-y'],75)
  assert.equal(queue.size,0)
  w=320;h=640
  resize()
  assert.equal(values['--uv-y'],62.5)
  aim([50,65],null,true)
  assert.equal(events.at(-1),'clear')
  aim([80,70])
  assert.equal(queue.size,1)
  controller.abort()
  assert.equal(removed,true)
  assert.equal(disconnected,true)
  assert.equal(queue.size,0)
  const before=events.length
  aim([0,0])
  assert.equal(events.length,before)
})
