// En ljudkälla per skärm. Första knapptryckningen öppnar webbläsarens ljud.
// Mobilerna är tysta från början så att TV:n inte får ett körsvar.
globalThis.SoffSound = (() => {
  const button = document.getElementById('sound')
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  const phone = /^#\d{6}$/.test(location.hash)
  const key = 'soffspel:ljud:' + (phone ? 'mobil' : 'tv')
  const clips = {
    snip:[0,.3,.76], lever:[.3,.3,.69], latch:[.6,.5,.75],
    card:[1.1,1,.85], stamp:[2.1,.5,.7], blast:[2.6,3.2,.77]
  }
  let ctx, output, buffer, loading
  let enabled = !!Context && (RoomClient.read(key) ?? !phone)

  function paint() {
    button.setAttribute('aria-pressed',String(enabled))
    button.title = enabled ? 'Stäng av ljud' : 'Slå på ljud'
    button.setAttribute('aria-label',button.title)
    button.innerHTML = `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 9h4l5-4v14l-5-4H3Z"/>
      ${enabled?'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>'}
    </svg>`
  }

  function load() {
    if (loading || buffer || location.protocol==='file:') return
    loading = fetch('./shared/foley.wav?v=2f6d87c9ab')
      .then(r=>r.ok ? r.arrayBuffer() : Promise.reject())
      .then(bytes=>ctx.decodeAudioData(bytes))
      .then(decoded=>{ buffer=decoded })
      .catch(()=>{ loading=null })
  }

  async function unlock() {
    if (!enabled) return false
    try {
      if (!ctx) {
        ctx = new Context()
        output = ctx.createGain()
        output.connect(ctx.destination)
      }
      output.gain.value = .58
      load()
      if (ctx.state!=='running') await ctx.resume()
      return enabled && ctx.state==='running'
    } catch {
      enabled = false
      paint()
      return false
    }
  }

  // Korta, lokala instrumentljud till klockan, varningarna och knapparna.
  function beep(from,to,seconds,level,offset=0,wave='sine') {
    const at = ctx.currentTime + offset
    const osc = ctx.createOscillator(), gain = ctx.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(from,at)
    osc.frequency.exponentialRampToValueAtTime(to,at+seconds)
    gain.gain.setValueAtTime(.0001,at)
    gain.gain.exponentialRampToValueAtTime(level,at+.003)
    gain.gain.exponentialRampToValueAtTime(.0001,at+seconds)
    osc.connect(gain).connect(output)
    osc.start(at)
    osc.stop(at+seconds+.005)
  }

  function play(name,delay=0,speed=1) {
    if (!buffer) return
    const [offset,length,level] = clips[name]
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    source.buffer = buffer
    source.playbackRate.value = speed
    gain.gain.value = level
    source.connect(gain).connect(output)
    source.start(ctx.currentTime+delay,offset,length)
  }

  function effect(name) {
    if (!enabled || document.hidden || !ctx || ctx.state!=='running') return
    if (Object.hasOwn(clips,name)) return play(name)
    switch (name) {
      case 'tick': beep(1310,205,.055,.12); break
      case 'urgent': beep(1820,420,.078,.16); beep(1750,370,.06,.105,.48); break
      case 'tap': beep(715,645,.073,.12); break
      case 'dial': play('lever',0,1.38); break
      case 'error': beep(222,108,.32,.18,0,'triangle'); beep(161,90,.2,.13,.14,'triangle'); break
      case 'ready': beep(970,1280,.14,.12); break
      case 'unlock': play('latch'); beep(630,1180,.32,.135,.17); break
      case 'won': play('latch',.21,.88); beep(480,1530,.58,.13,.4); break
      case 'lost': play('blast'); beep(144,42,.49,.14,0,'triangle'); break
    }
  }

  if (Context) {
    paint()
    button.hidden = false
    button.onclick = async () => {
      enabled = !enabled
      RoomClient.save(key,enabled)
      paint()
      if (enabled) {
        if (await unlock()) effect('ready')
      } else if (output) output.gain.value = 0
    }
    document.addEventListener('click',event=>{
      if (button.contains(event.target) || !enabled) return
      if (event.target.closest('button') && (!ctx || ctx.state!=='running' || !loading)) unlock()
    },true)
    document.addEventListener('visibilitychange',()=>{
      if (output) output.gain.value = enabled && !document.hidden ? .58 : 0
    })
  }
  return {effect}
})()
