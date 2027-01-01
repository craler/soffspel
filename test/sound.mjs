import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const sound=readFileSync(new URL('../shared/sound.js',import.meta.url),'utf8')
const wav=readFileSync(new URL('../shared/foley.wav',import.meta.url))
const duration=wav.readUInt32LE(40)/wav.readUInt32LE(28)

// Låt klockan gå utan att spela upp något ljud på testdatorn.
function screen(hash='',offline=false) {
  const events={}, storage=new Map(), sources=[]
  const button={setAttribute(k,v){this[k]=v},contains:target=>target===button}
  const document={
    hidden:false, getElementById:()=>button, addEventListener:(k,fn)=>events[k]=fn
  }
  const param=()=>({
    setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},
    cancelScheduledValues(){},setTargetAtTime(){}
  })
  let now=0,downloads=0
  class Context {
    state='running'
    get currentTime(){ return now }
    createGain(){return {gain:param(),connect(){}}}
    decodeAudioData(){return {duration}}
    createBufferSource() {
      const node={
        playbackRate:{},connect:v=>v,
        start(when,offset,length){Object.assign(this,{when,offset,length});sources.push(this)},
        stop(when){this.stopped=when}
      }
      return node
    }
    createOscillator(){return {...this.createBufferSource(),frequency:param()}}
  }
  const env={AudioContext:Context,document,window:document,location:{hash},
    RoomClient:{read:k=>storage.get(k),save:(k,v)=>storage.set(k,v)},
    fetch:async()=>{downloads++;return {ok:!offline,arrayBuffer:()=>wav}}}
  runInNewContext(sound,env)
  return {button,sources,storage,document,events,
    get downloads(){return downloads},
    advance:delta=>{now+=delta},...env.SoffSound,
    async activate(){
      events.click({target:{closest:()=>true}})
      await new Promise(resolve=>setImmediate(resolve))
    }}
}

test('TV:n hämtar en ljudbank efter interaktion, mobilen först vid ett eget ljudval',async()=>{
  const tv=screen(), phone=screen('#123456')
  assert.equal(tv.downloads,0)
  assert.equal(tv.button['aria-pressed'],'true')
  assert.equal(phone.button['aria-pressed'],'false')
  await tv.activate()
  await tv.activate()
  await phone.activate()
  assert.equal(tv.downloads,1)
  assert.equal(phone.downloads,0)
  await phone.button.onclick()
  assert.equal(phone.storage.get('soffspel:ljud:mobil'),true)
  assert.equal(phone.downloads,1)
  assert.equal(tv.storage.size,0)
})

test('Alla tolv effekter ryms i ljudbanken och har hörbart innehåll',async()=>{
  const tv=screen()
  await tv.activate()
  for (const name of ['snip','lever','unlock','card','stamp','lost','dial','puff','draw','pick']) tv.effect(name)
  tv.effect('clock',10)
  const clips=tv.sources.filter(s=>s.buffer).sort((a,b)=>a.offset-b.offset)
  assert.equal(clips.length,12)
  const rate=wav.readUInt32LE(24)
  for(const [i,s] of clips.entries()){
    const end=s.offset+s.length
    assert(Math.abs(end-(clips[i+1]?.offset??duration))<.00001)
    let peak=0
    for(let n=Math.round(s.offset*rate);n<Math.round(end*rate);n++)
      peak=Math.max(peak,Math.abs(wav.readInt16LE(44+2*n)))
    assert(peak>2000 && peak<32767)
  }
})

test('Vinst och förlust avbryter dubbelticket men låter sista klippet höras',async()=>{
  for (const result of ['won','lost']){
    const tv=screen()
    await tv.activate()
    tv.effect('clock',16)
    assert.equal(tv.sources.filter(s=>s.buffer).length,1)
    tv.advance(1)
    tv.effect('clock',15)
    const second=tv.sources.find(s=>s.buffer && s.when>1)
    assert.equal(second.when,1.48)
    tv.advance(.2)
    tv.effect('snip')
    const snip=tv.sources.find(s=>s.offset===0)
    tv.effect(result)
    assert(second.stopped<second.when)
    assert.equal(snip.stopped,undefined)
    assert.equal(tv.sources.filter(s=>s.offset===2.6).length,result==='lost'?1:0)
  }
})

test('Tysta, byta flik och avbryta stoppar också schemalagda effekter',async()=>{
  const tv=screen()
  await tv.activate()
  for(const stop of [()=>tv.stop(),()=>tv.events.pagehide(),()=>{
    tv.document.hidden=true
    tv.events.visibilitychange()
  },()=>tv.button.onclick()]){
    tv.document.hidden=false
    const before=tv.sources.length
    tv.effect('won')
    assert(tv.sources.length>before)
    await stop()
    assert(tv.sources.every(s=>s.stopped<.02))
  }
  const count=tv.sources.length
  tv.effect('lost')
  assert.equal(tv.sources.length,count)
})

test('Tätt upprepade reglage begränsas och en utebliven ljudfil tystar inte klockan',async()=>{
  const tv=screen(), offline=screen('',true)
  await tv.activate()
  for(let i=0;i<30;i++) tv.effect('dial')
  assert.equal(tv.sources.length,1)
  tv.advance(.06)
  tv.effect('dial')
  assert.equal(tv.sources.length,2)
  await offline.activate()
  offline.effect('clock',3)
  assert(offline.sources.length>=2)
  assert(offline.sources.every(s=>!s.buffer))
})

test('Två pennslag annonserar ritning, gissning och pappersbyte låter annorlunda',async()=>{
  const tv=screen()
  await tv.activate()
  const cue=name=>{
    const i=tv.sources.length
    tv.effect(name)
    return tv.sources.slice(i)
  }
  const start=cue('drawStart')
  const taps=start.filter(s=>s.offset===7.74)
  assert.equal(taps.length,2)
  assert.ok(taps[1].when-taps[0].when>.13)
  assert.ok(start.some(s=>!s.buffer))
  const guess=cue('guessStart')
  assert.equal(guess.filter(s=>s.offset===7.74).length,1)
  const turns=[...cue('sheet'),...cue('sheet')]
  assert.ok(new Set(turns.map(s=>s.offset)).size>1)
  for(const s of [...start,...guess,...turns,...cue('pass')].filter(s=>s.buffer)){
    assert.ok(s.offset>=1.10&&s.offset+s.length<=2.10||s.offset===7.74)
  }
  const pencil=cue('pencilTick')
  tv.stop('clock')
  assert.ok(pencil.every(s=>s.stopped<.02))
  const offline=screen('',true)
  await offline.activate()
  offline.effect('drawStart')
  assert.ok(offline.sources.filter(s=>!s.buffer).length>=2)
})

test('Bluffbyrån prasslar en gång och stoppar kommande röster och stämplar när värden visar allt',async()=>{
  for(const n of [0,1,4,8]){
    const tv=screen()
    await tv.activate()
    tv.effect('bluffPress',n)
    const paper=tv.sources.filter(s=>s.buffer&&s.when===0)
    const pops=tv.sources.filter(s=>s.buffer&&s.when>0)
    assert.equal(paper.length,1)
    assert.equal(pops.length,Math.min(n,5))
    tv.stop('byran')
    for(const clip of pops) assert.ok(clip.stopped<clip.when)
    for(const cue of ['bluffFound','bluffSeal']){
      tv.advance(1)
      const before=tv.sources.length
      tv.effect(cue)
      const clips=tv.sources.slice(before).filter(s=>s.buffer)
      assert.equal(clips.length,2)
      tv.stop('byran')
      assert.ok(clips[1].stopped<clips[1].when)
    }
  }
})
