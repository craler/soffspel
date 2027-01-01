// En ljudkälla per skärm. Första knapptryckningen öppnar webbläsarens ljud.
// Mobilerna är tysta från början så att TV:n inte får ett körsvar.
globalThis.SoffSound = (() => {
  const button = document.getElementById('sound')
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  const phone = /^#\d{6}$/.test(location.hash)
  const key = 'soffspel:ljud:' + (phone ? 'mobil' : 'tv')
  const clips = {
    // Starttid, längd i sekunder och nivå. Alla ljud delar en enda hämtning.
    snip:[0,.30,.82], lever:[.30,.30,.59], latch:[.60,.50,.66],
    card:[1.10,1,.62], stamp:[2.10,.50,.71], blast:[2.60,3.20,.50],
    tick:[5.80,.135,.34], tock:[5.935,.135,.38], dial:[6.07,.11,.41],
    puff:[6.18,.96,.30], draw:[7.14,.60,.34], pick:[7.74,.21,.42]
  }
  let ctx, output, buffer, loading, gala, loadingGala
  const voices = new Map(), recent = new Map()
  const spacing = {dial:.045, tap:.04, lever:.08, stamp:.13, draw:.55, pick:.08}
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

  function decode(path){
    return fetch(path)
      .then(r=>r.ok ? r.arrayBuffer() : Promise.reject())
      .then(bytes=>ctx.decodeAudioData(bytes))
  }
  function load() {
    if (loading || buffer || location.protocol==='file:') return
    loading = decode('./shared/foley.wav')
      .then(decoded=>{ buffer=decoded })
      .catch(()=>{ loading=null })
  }

  // Bara Bluffbyråns värd eller provspelare behöver publiken och virveln.
  function loadGala(){
    if (loadingGala || gala || location.protocol==='file:') return
    loadingGala=decode('games/bluffbyran/final.wav')
      .then(decoded=>{gala=decoded})
      .catch(()=>{loadingGala=null})
  }

  async function unlock() {
    if (!enabled) return false
    try {
      if (!ctx) {
        ctx = new Context()
        output = ctx.createGain()
        output.gain.value = .72
        output.connect(ctx.destination)
      }
      load()
      if (ctx.state!=='running') await ctx.resume()
      return enabled && ctx.state==='running'
    } catch {
      enabled = false
      paint()
      return false
    }
  }

  // Avbryt även ljud som ligger schemalagda i framtiden, till exempel
  // ett andra tick efter att laget hunnit klippa den sista sladden.
  function stop(group) {
    if (!ctx) return
    const now=ctx.currentTime
    for (const [source,voice] of voices) {
      if (group && voice.group!==group) continue
      const gain=voice.gain
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now)
      else gain.cancelScheduledValues(now)
      gain.setTargetAtTime(0,now,.003)
      source.stop(now+.018)
      voices.delete(source)
    }
    if (!group) recent.clear()
    else recent.delete(group)
  }

  function connect(source,group) {
    const gain=ctx.createGain()
    source.connect(gain).connect(output)
    voices.set(source,{gain:gain.gain,group})
    source.onended=()=>voices.delete(source)
    return gain.gain
  }

  function tone(from,to,seconds,level,offset=0,wave='sine',group='effect') {
    const at=ctx.currentTime+offset
    const osc=ctx.createOscillator(), gain=connect(osc,group)
    osc.type=wave
    osc.frequency.setValueAtTime(from,at)
    osc.frequency.exponentialRampToValueAtTime(to,at+seconds)
    gain.value=0
    gain.setValueAtTime(0,at)
    gain.linearRampToValueAtTime(level,at+.005)
    gain.exponentialRampToValueAtTime(.0001,at+seconds)
    osc.start(at)
    osc.stop(at+seconds+.005)
  }

  function play(name,delay=0,speed=1,volume=1,group='effect') {
    if (!buffer) return
    const [offset,length,level]=clips[name]
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.playbackRate.value=speed
    connect(source,group).value=level*volume
    source.start(ctx.currentTime+delay,offset,length)
  }

  // Vändningen, glidet och nedslaget är olika delar av samma pappersljud.
  // Små övertoner på två pennslag skiljer en ny rituppgift från en gissning.
  let pageTurn=0
  function paper(name,speed){
    if(name!=='pencilTick') stop('paper')
    function slide(at,from,seconds,rate,level){
      if(!buffer) return
      const node=ctx.createBufferSource(), gain=connect(node,'paper')
      const start=ctx.currentTime+at
      node.buffer=buffer
      node.playbackRate.value=rate*speed
      const end=start+seconds/node.playbackRate.value
      gain.setValueAtTime(0,start)
      gain.linearRampToValueAtTime(level,start+.009)
      gain.setValueAtTime(level,end-.048)
      gain.linearRampToValueAtTime(0,end)
      node.start(start,clips.card[0]+from,seconds)
    }
    function knock(at,hz,level){
      play('pick',at,hz/805,.78*level,'paper')
      tone(hz*1.04,hz,.53,.19*level,at,'sine','paper')
      tone(hz*2.3,hz*2.26,.19,.055*level,at,'sine','paper')
    }
    switch(name){
      case 'drawStart':
        slide(0,.01,.48,1.19,.58)
        knock(.27,715,1)
        knock(.45,1110,1.18)
        break
      case 'guessStart':
        slide(0,.075,.63,.94,.66)
        play('pick',.51,.82,.59,'paper')
        if(!buffer) tone(516,320,.24,.1,0,'sine','paper')
        break
      case 'sheet':
        if(++pageTurn%2) slide(0,.18,.46,1.06,.62)
        else {
          slide(0,.005,.35,1.29,.56)
          slide(.093,.18,.47,.97,.47)
        }
        break
      case 'pass':
        slide(0,.035,.43,1.38,.54)
        play('pick',.24,.91,.7,'paper')
        break
      case 'pencilTick':
        play('pick',0,1.24,.56,'clock')
        tone(598,460,.1,.049,0,'sine','clock')
        break
    }
  }

  // Klockan följer spelets återstående tid, även vid tidsavdrag.
  function clock(seconds) {
    stop('clock')
    const urgent=seconds<=15, last=seconds<=5
    const beat=(high,delay,level)=>{
      play(high?'tick':'tock',delay,1,level,'clock')
      tone(high?920:685,high?530:405,.074,(buffer ? .032 : .11)*level,delay,'sine','clock')
      if (last) tone(140,67,.23,.115*level,delay,'sine','clock')
    }
    beat(urgent || seconds%2,0,last?1.55:urgent?1.32:1)
    if (urgent) beat(false,.48,last?1.18:.91)
  }

  // Klipplängd och startpunkter i final.wav, i sekunder. Ge varje
  // tillfälle en egen publik och använd alla tagningar före nästa varv.
  const galaClips={
    drum:  {length:1.9, starts:[0]},
    truth: {length:1.2, starts:[1.9]},
    clap:  {length:1.32,starts:[3.1,4.42,5.74]},
    prize: {length:2.52,starts:[7.06,9.58]},
    winner:{length:3.4, starts:[12.1,15.5,18.9]}
  }
  function nextTake(clip){
    if(clip.starts.length===1) return clip.starts[0]
    if(!clip.left?.length) clip.left=clip.starts.slice()
    // Även över skarven mellan två varv ska applåden låta ny.
    const options=clip.left.filter(start=>start!==clip.last)
    clip.last=options[Math.floor(Math.random()*options.length)]
    clip.left.splice(clip.left.indexOf(clip.last),1)
    return clip.last
  }

  function galaSound(kind,level,delay=0){
    if(!gala){
      if(kind==='drum') for(let t=0;t<2.32;t+=.092-.022*t){
        tone(186,82,.12,.02+t*t*.023,t,'triangle','byran')
      }
      if(kind==='truth'){
        tone(904,891,.31,.095,delay,'sine','byran')
        tone(1380,1369,.66,.095,delay+.13,'sine','byran')
      }
      return
    }
    const clip=galaClips[kind],source=ctx.createBufferSource()
    source.buffer=gala
    source.playbackRate.value=kind==='drum' ? .76 : 1
    connect(source,'byran').value=level
    source.start(ctx.currentTime+delay,nextTake(clip),clip.length)
  }

  function effect(name,value) {
    if (!enabled || document.hidden || !ctx || ctx.state!=='running') return
    if (Object.hasOwn(spacing,name)) {
      if (ctx.currentTime-recent.get(name)<spacing[name]) return
      recent.set(name,ctx.currentTime)
    }
    if(name==='bluffType'||name==='bluffPress'||name.startsWith('byran-')||name.startsWith('klur')||name.startsWith('chain')) loadGala()
    const speed=.955+Math.random()*.09
    switch (name) {
      case 'clock': return clock(value)
      case 'drawStart': case 'guessStart': case 'sheet': case 'pass': case 'pencilTick':
        return paper(name,speed)
      case 'tock': play('tock',0,1,1,'clock'); tone(660,500,.07,.07,0,'sine','clock'); break
      case 'tap': play('pick',0,1.58,.65); tone(564,412,.07,.066); break
      case 'snip': play('snip',0,speed); tone(390,124,.085,.075); break
      case 'draw': play('draw',0,speed,1,'draw'); break
      case 'lever': case 'pick': case 'dial': case 'card': case 'stamp':
        if (buffer) play(name,0,speed)
        else tone(470,174,.063,.078)
        break
      case 'bluffType':
        stop('byran')
        for(const [j,t] of [0,.079,.16,.29].entries()){
          play('dial',t,j%2?1.08:1.32,.65,'byran')
          tone(198+j*15,96,.058,.06,t,'triangle','byran')
        }
        // Skrivmaskinens marginalklocka.
        play('lever',.39,1.3,.44,'byran')
        tone(1315,1312,.68,.094,.405,'sine','byran')
        tone(2890,2875,.26,.028,.406,'sine','byran')
        break
      case 'bluffPress':
        stop('byran')
        play('card',0,1.38,.85,'byran')
        for(let i=0;i<Math.min(value,8);i++){
          const at=.19+i*.081
          play('pick',at,.95+i*.09,.75,'byran')
          tone(290+i*52,120,.075,.058,at,'triangle','byran')
        }
        break
      case 'bluffFound': case 'bluffGold':
        play('stamp',0,1.1,.92,'byran')
        tone(215,58,.15,.15,0,'triangle','byran')
        play('lever',.13,1.34,.62,'byran')
        tone(215,670,.12,.064,.11,'sine','byran')
        if(name==='bluffGold'||value>=4) galaSound('clap',name==='bluffGold' ? .72 : .085*value,.12)
        break
      case 'byran-press':
        play('latch',0,.76,.62,'byran')
        tone(148,39,.32,.18,.05,'triangle','byran')
        play('card',.28,.97,.86,'byran')
        play('stamp',.62,.9,.82,'byran')
        break
      case 'byran-prize':
        play('card',0,1.52,.83,'byran')
        play('stamp',.21,1.2,.88,'byran')
        galaSound('prize',.65,.18)
        break
      case 'byran-race':
        for(let i=0;i<23;i++) play('dial',.12+i*.11,.92+i*.032,.58,'byran')
        play('latch',2.62,1.16,.85,'byran')
        tone(135,67,.18,.16,2.63,'triangle','byran')
        break
      case 'byran-drum':
        galaSound('drum',.84)
        break
      case 'byran-winner':
        play('stamp',0,.84,1,'byran')
        tone(213,52,.28,.22,0,'triangle','byran')
        play('lever',.18,1.22,.7,'byran')
        tone(1315,1312,.82,.084,.2,'sine','byran')
        galaSound('winner',.97,.1)
        break
      case 'bluffSeal':
        play('stamp',0,1.22,.48,'byran')
        galaSound('truth',.92,.055)
        break
      case 'blackout':
        play('latch',0,.76)
        tone(155,41,.79,.18,.07,'triangle')
        tone(830,108,.47,.04,.05)
        play('lever',.21,.65,.5)
        break
      // Soffan rullar in, studsar till och far vidare.
      case 'scene':
        play('card',0,.82,.8)
        play('pick',.3,.74,1.1)
        tone(172,92,.16,.11,.3,'triangle')
        play('pick',.47,.95,.8)
        tone(392,523,.16,.06,.46)
        play('card',.84,1.34,.62)
        break
      // Sista kortet i en bildkedja hålls täckt medan trumman går.
      case 'chainDrum':
        for(let t=0;t<1.15;t+=.085-.02*t) tone(182,84,.1,.024+t*.045,t,'triangle','paper')
        play('card',1.1,1.2,.9,'paper')
        break
      case 'chainEnd':
        play('stamp',0,.92,1)
        for(const [k,hz] of (value?[523,659,784,1047]:[392,370,494,784]).entries()) tone(hz,hz*.998,.36,.075,.06+k*.085)
        galaSound('clap',.8,.12)
        break
      // Klurklubbens trumvirvel har tre slag, ett för varje svar som faller bort.
      case 'klurDrum':
        for(let t=0;t<2.35;t+=.118-.02*t) tone(168,88,.1,.014+t*.022,t,'triangle','byran')
        for(const [k,at] of [1.1,1.52,1.94].entries()) play('pick',at,.84-k*.09,.95,'byran')
        break
      case 'klurTruth':
        play('stamp',0,1.14,.85)
        if(!value){ tone(330,311,.22,.08,.08); tone(262,196,.5,.09,.3); break }
        for(const [k,hz] of [523,659,784,1047].entries()) tone(hz,hz*.998,.42,.075,.05+k*.075)
        if(value===1) galaSound('clap',.7,.18)
        break
      case 'klurFinal':
        play('stamp',.7,1.24,.6,'byran'); tone(262,261,.3,.07,.72,'sine','byran')
        play('stamp',1.6,1.1,.7,'byran'); tone(330,329,.3,.07,1.62,'sine','byran')
        for(let t=2.1;t<3.5;t+=.1-.03*(t-2.1)) tone(178,86,.1,.022+(t-2.1)*.03,t,'triangle','byran')
        play('stamp',3.58,.88,1,'byran')
        for(const [k,hz] of [523,659,784,1047].entries()) tone(hz,hz*.998,.7,.08,3.6+k*.09,'sine','byran')
        galaSound('winner',.9,3.66)
        break
      case 'power':
        play('lever',0,.84)
        tone(62,107,.56,.11,.08,'triangle')
        play('latch',.19,.95,.8)
        break
      case 'receiver':
        for(const t of [0,.28]){
          tone(428,414,.235,.085,t,'triangle','ring')
          tone(459,451,.22,.07,t,'sine','ring')
        }
        break
      case 'balance':
        play('dial',0,.91)
        play('latch',.08,1.3,.52)
        break
      case 'error':
        tone(215,166,.22,.16,0,'triangle')
        tone(162,122,.24,.135,.125,'triangle')
        break
      case 'ready': tone(790,945,.15,.092); break
      case 'unlock':
        play('latch',0,speed)
        tone(623,831,.23,.105,.17)
        break
      case 'puff': play('puff',.18); break
      case 'won':
        stop('clock')
        play('latch',.12,.91)
        tone(628,660,.38,.12,.32)
        tone(989,990,.64,.084,.46)
        break
      case 'lost':
        stop('clock')
        play('blast')
        tone(146,41,.63,buffer ? .15 : .32,0,'triangle')
        break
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
      } else stop()
    }
    function activate(event) {
      if (button.contains(event.target) || !enabled || document.hidden) return
      if ((!ctx || ctx.state!=='running' || !loading) && event.target.closest('button,canvas')) unlock()
    }
    document.addEventListener('pointerdown',activate,true)
    document.addEventListener('click',activate,true)
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop() })
    window.addEventListener('pagehide',()=>stop())
  }
  return {effect,stop}
})()
