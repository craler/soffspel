import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../games/tick/receiver.js',import.meta.url),'utf8')
const wav=readFileSync(new URL('../games/tick/radio.wav',import.meta.url))

// En återansluten lyssnare har redan låst frekvensen. Kör samma knapptryck och
// schemaläggning som på mobilen, utan en ljudenhet på testdatorn.
function tuned(code,offline=false){
  const abort=new AbortController()
  const handlers={},nodes={},clips=[],downloads=[]
  const button=id=>nodes[id]??={hidden:true,setAttribute(){},addEventListener(){}}
  const box={querySelector:button,classList:{add(){},toggle(){}}}
  const connect=target=>target
  let closed=0
  class Context{
    currentTime=4
    sampleRate=24000
    async resume(){}
    async close(){closed++}
    createGain(){return {connect,gain:{setTargetAtTime(){},cancelScheduledValues(){}}}}
    createBiquadFilter(){return {connect,Q:{},frequency:{}}}
    createBuffer(){return {getChannelData:()=>[]}}
    async decodeAudioData(bytes){return bytes}
    createBufferSource(){
      return {connect,
        start(when,offset,length){
          if(this.buffer===wav){
            Object.assign(this,{when,offset,length})
            clips.push(this)
          }
        },
        stop(){this.stopped=true}
      }
    }
  }
  const screen=new EventTarget()
  const receiver=runInNewContext(source+'\n;TickReceiver',{
    document:screen,window:screen,AudioContext:Context,button,$:button,
    on:(id,fn)=>handlers[id]=fn,btn:()=>'',esc:x=>x,setTimeout,clearTimeout,clearInterval,
    fetch:async path=>{downloads.push(path);return {ok:!offline,arrayBuffer:async()=>wav}}
  })
  const s={i:0,names:['A','B'],tick:{live:{tuner:0,writer:1,tuned:true,frequency:975,code}}}
  receiver.panel(box,s,()=>assert.fail('Omtagning ska vara lokal'),abort.signal)(s)
  return {clips,downloads,box,button,play:handlers.rxReplay,abort:()=>abort.abort(),get closed(){return closed}}
}

test('Radion spelar fyra siffror i rätt ordning två gånger, även upprepningar och inledande nollor',async()=>{
  const heard=new Map()
  for(const code of ['0070','1234','5689']){
    const r=tuned(code)
    assert.equal(r.downloads.length,0)
    await r.play()
    assert.deepEqual(r.downloads,['games/tick/radio.wav'])
    assert.equal(r.clips.length,12)
    const sequence=[10,11,...Array.from(code,Number),12,...Array.from(code,Number),13]
    for(const [i,{when,offset,length}] of r.clips.entries()){
      const id=sequence[i]
      if(heard.has(id))assert.deepEqual(heard.get(id),[offset,length])
      heard.set(id,[offset,length])
      if(i)assert.ok(Math.abs(when-r.clips[i-1].when-r.clips[i-1].length)<.00001)
    }
    await r.play() // Stoppa mitt i en sändning.
    assert.ok(r.clips.every(c=>c.stopped))
    await r.play()
    assert.equal(r.downloads.length,1)
    assert.equal(r.clips.length,24)
    r.abort()
    assert.equal(r.closed,2)
    assert.ok(r.clips.every(c=>c.stopped))
  }
  // Alla 14 klipp ska finnas i den lokala filen och ha hörbart innehåll.
  const rate=wav.readUInt32LE(24)
  let cursor=0
  for(let id=0;id<14;id++){
    const [offset,length]=heard.get(id)
    assert.equal(Math.round(offset*rate),cursor)
    const end=Math.round((offset+length)*rate)
    let peak=0
    for(;cursor<end;cursor++)peak=Math.max(peak,Math.abs(wav.readInt16LE(44+2*cursor)))
    assert.ok(peak>2000&&peak<32767)
  }
  assert.equal(44+2*cursor,wav.length)
})

test('Ett misslyckat ljudanrop visar koden som text och släpper ljudenheten',async()=>{
  const r=tuned('0306',true)
  await r.play()
  assert.equal(r.clips.length,0)
  assert.equal(r.closed,1)
  assert.equal(r.button('.rx-text').hidden,false)
  assert.ok(r.box.innerHTML.includes('0 3 0 6'))
  assert.match(r.button('.rx-say').textContent,/Ljud saknas/)
  r.abort()
})
