// TICK! · Radiosignal. Ljudet skapas på lyssnarens egen mobil.
// Värden uppdaterar rummets mätare och bekräftar slutläget. Ingen mikrofon används.
const TickReceiver=(()=>{
  // Klippgränser i ms. 0–9, ”Här är centralen”, ”Koden är”, ”Jag upprepar”, ”Klart slut”.
  const cuts=[0,965,1790,2575,3360,4295,5150,6145,6920,7715,8550,10135,11240,12505,13650]
  const mhz=f=>(f/10).toFixed(1).replace('.',',')
  const band=f=>mhz(f)+'–'+mhz(f+40)+' MHz'
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  let recording
  // En enda lokal inspelning. Ingen talsyntes eller extern tjänst under spelet.
  async function load(ctx,signal){
    if(!recording){
      const res=await fetch('games/tick/radio.wav?v=84ba243564',{signal})
      if(!res.ok)throw Error('Ljudfilen saknas')
      recording=await ctx.decodeAudioData(await res.arrayBuffer())
    }
    return recording
  }
  function receiver(signal,onState){
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    let ctx,staticGain,voiceGain,voice,preview,interval,pending,timeout,volume=0,mode='off'
    const clips=new Set()
    function state(value){
      mode=value
      if(!signal.aborted)onState(value)
    }
    function clear(){
      clearInterval(interval)
      for(const src of clips){
        src.onended=null
        src.stop()
      }
      clips.clear()
    }
    function stop(status='off'){
      clear()
      clearTimeout(timeout)
      pending=null
      if(ctx){
        ctx.close().catch(()=>{})
        ctx=null
      }
      state(status)
    }
    function filter(type,hz){
      const f=ctx.createBiquadFilter()
      f.type=type
      f.frequency.value=hz
      f.Q.value=.7
      return f
    }
    function build(){
      // Brusgolvet är svagare än rösten, även när man sveper över en station.
      const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
      const hiss=ctx.createBufferSource()
      hiss.buffer=noise
      hiss.loop=true
      staticGain=ctx.createGain()
      staticGain.gain.value=0
      hiss.connect(filter('highpass',590)).connect(filter('lowpass',5500)).connect(staticGain).connect(ctx.destination)
      hiss.start()
      voiceGain=ctx.createGain()
      voiceGain.gain.value=0
      voice=filter('highpass',210)
      voice.connect(filter('lowpass',3560)).connect(voiceGain).connect(ctx.destination)
    }
    function fragment(index,at){
      const src=ctx.createBufferSource()
      src.buffer=recording
      src.connect(voice)
      src.start(at,cuts[index]/1000,(cuts[index+1]-cuts[index])/1000)
      clips.add(src)
      src.onended=()=>clips.delete(src)
      return src
    }
    function mix(strength){
      volume=strength
      if(!ctx||mode!=='search')return
      const t=ctx.currentTime
      staticGain.gain.setTargetAtTime(.017+.092*(1-strength),t,.045)
      // På väg in hörs delar av anropet, men inga kodsiffror.
      voiceGain.gain.setTargetAtTime(.67*strength**3,t,.055)
      if(strength>.22&&recording&&t>=preview){
        fragment(10,t)
        preview=t+2.35
      }
    }
    function message(code,greetingEnd){
      state('playing')
      const now=ctx.currentTime
      const squelch=staticGain.gain
      squelch.cancelScheduledValues(now)
      squelch.setTargetAtTime(greetingEnd ? .036 : .115,now,.013)
      squelch.setTargetAtTime(.015,now+.12,.028)
      voiceGain.gain.cancelScheduledValues(now)
      voiceGain.gain.setTargetAtTime(.68,now+.14,.035)
      let at=Math.max(now+.26,greetingEnd+.16),last
      const digits=Array.from(code,Number)
      const intro=greetingEnd?[11]:[10,11]
      for(const index of [...intro,...digits,12,...digits,13]){
        last=fragment(index,at)
        at+=(cuts[index+1]-cuts[index])/1000
      }
      squelch.setTargetAtTime(.086,at-.075,.024)
      squelch.setTargetAtTime(0,at+.08,.035)
      last.onended=()=>{
        clips.delete(last)
        if(mode==='playing')state('ended')
      }
    }
    async function play(code){
      if(signal.aborted||document.hidden)return
      try{
        if(!ctx){
          ctx=new Context()
          build()
        }
        const current=ctx
        // resume() måste anropas direkt från spelarens tryck i Safari.
        const ready=current.resume()
        // Låt ett pågående ”Här är centralen” gå klart vid stationslås.
        // Vid omspelning börjar vi alltid med ett helt anrop.
        const greetingEnd=mode==='search'&&preview?preview-2.35+(cuts[11]-cuts[10])/1000:0
        const follow=greetingEnd&&current.currentTime<greetingEnd+.58
        if(code){
          if(follow)clearInterval(interval)
          else clear()
          state('loading')
        }else{
          state('search')
          preview=0
          mix(volume)
          interval=setInterval(()=>mix(volume),220)
        }
        try{
          pending??=load(current,signal)
          clearTimeout(timeout)
          timeout=setTimeout(()=>{if(ctx===current)stop('failed')},8000)
          await Promise.all([ready,pending])
          if(ctx!==current||signal.aborted)return
          clearTimeout(timeout)
          if(code)message(code,follow?greetingEnd:0)
          else mix(volume)
        }catch{
          if(ctx===current)stop('failed')
        }
      }catch{stop('failed')}
    }
    signal.addEventListener('abort',()=>stop(),{once:true})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
    window.addEventListener('pagehide',()=>stop(),{signal})
    $('#sound').addEventListener('click',()=>{if($('#sound').getAttribute('aria-pressed')==='false')stop()},{signal})
    return {play,stop,mix,get active(){return mode==='search'||mode==='playing'||mode==='loading'}}
  }

  const help=`<p><b>Sökband.</b> Den som har kodlåset läser upp området i MHz för den som har radion.</p>
    <p><b>Radio.</b> Dra på skalan eller vrid ratten. Finjustera med − och + tills alla staplar lyser. Släpp när du har full styrka.</p>
    <p><b>Kod.</b> Lyssna genom bruset och läs upp de fyra siffrorna i ordning. Kodlåset tar även emot en nolla först. Du kan spela upp sändningen igen eller visa den som text.</p>`
  // Väggens visare och mobilens lysdioder läser av samma signalstyrka.
  const gauge=`<svg class="rx-gauge" viewBox="0 0 224 108" aria-hidden="true">
    <defs>
      <clipPath id="rx-window"><rect x="12" y="12" width="200" height="82" rx="3"/></clipPath>
      <radialGradient id="rx-paper" cy="12%" r="94%">
        <stop stop-color="#fff5c3"/><stop offset=".75" stop-color="#d4b37b"/><stop offset="1" stop-color="#876942"/>
      </radialGradient>
      <linearGradient id="rx-rim" x2=".12" y2="1">
        <stop stop-color="#101315"/><stop offset=".28" stop-color="#49443a"/>
        <stop offset=".7" stop-color="#141817"/><stop offset="1" stop-color="#625b4d"/>
      </linearGradient>
    </defs>
    <rect x="7" y="6" width="210" height="96" rx="6" fill="url(#rx-rim)" stroke="#0c0c0a" stroke-width="2"/>
    <rect x="12" y="11" width="200" height="85" rx="3" fill="url(#rx-paper)" stroke="#070809" stroke-width="3"/>
    <path d="M46.75 61.57A72 72 0 0 1 177.25 61.57" stroke="#483926" stroke-width="2" fill="none"/>
    <g transform="translate(112 92)">
      ${repeat(21,i=>`<path d="M0-72v${i%2?6:11}" stroke="${i>17?'#9b361e':'#26231d'}" stroke-width="${i%2?1.4:2.5}" transform="rotate(${-65+i*6.5})"/>`)}
      ${repeat(6,i=>`<text transform="rotate(${-65+i*26}) translate(0 -46)" text-anchor="middle" fill="#201e17" font-size="13" font-weight="800">${i*2}</text>`)}
    </g>
    <text x="32" y="33" text-anchor="middle" fill="#3c3724" font-size="12" font-weight="800" letter-spacing="3">FM</text>
    <g clip-path="url(#rx-window)"><path class="rx-needle" d="M109 92 111 15H113L115 92Z" fill="#bb3219"/></g>
    <path d="M12 72L185 10H12Z" fill="#fffdf426"/>
    <path d="M12 93H212V99H12Z" fill="#191915"/><path d="M94 98Q112 69 130 98Z" fill="#28241c"/>
    <circle class="rx-pilot" cx="187" cy="81" r="5" stroke="#46361a" stroke-width="2" fill="#612913"/>
  </svg>
  <div class="rx-paper" aria-hidden="true"><div><b>RADIOKOD</b>
    <svg viewBox="0 0 165 27"><path stroke="currentColor" fill="none" stroke-width="1.6"
      d="M0 13H14l4-6 4 14 4-20 4 24 4-17 4 10 4-5H53l4-7 4 17 4-20 4 18 4-8H91l4-7 4 12 4-8 4 3H119l4-8 4 19 4-22 4 18 4-7H165"/></svg>
    <i></i><i></i><i></i><i></i></div></div>`
  function indicate(level){
    const node=$('.rx-gauge')
    if(!node)return
    node.style.setProperty('--swing',(level*13-65)+'deg')
    node.classList.toggle('full',level===10)
  }
  function notice(s){
    const a=s.tick.live
    const stack=[a.tuner,a.writer].some(i=>s.names[i].length>5)
    return `<div class="live-order radio-order ${stack?'stack ':''}${a.tuned?'tuned':''}">
      <b>${a.tuned?'Signal låst':s.tick.bonusSeconds?'Radio +'+s.tick.bonusSeconds+' s':'Radiosignal'}</b>
      <div class="radio-wave" aria-label="Signalstyrka ${a.level} av 10">${repeat(10,i=>`<i class="${i<a.level?'lit':''}"></i>`)}</div>
      <span><i>${esc(s.names[a.tuner])}</i>${a.tuned?'Läs upp koden':'Ställ in radion'}</span>
      <strong><i>${esc(s.names[a.writer])}</i>${a.tuned?'Slå in koden':'Läs upp sökbandet'}</strong>
    </div>`
  }

  function tunerFace(){
    return `<section class="rx-tuner">
      <div class="rx-glass">
        <div class="rx-read">
          <div class="rx-frequency"><output>88,0</output><small>MHz</small></div>
          <div class="rx-level"><span class="rx-bars" aria-hidden="true">${repeat(10,()=>'<i></i>')}</span>
            <b aria-live="polite">Avstängd</b></div>
        </div>
        <div class="rx-scale">
          <div class="rx-track">${repeat(11,i=>`<span style="left:${i*10}%">${88+2*i}</span>`)}<i></i></div>
          <input type="range" min="880" max="1080" step="1" value="880" aria-label="Frekvens i MHz">
        </div>
      </div>
      <div class="rx-wheels">
        ${btn('rxLess','−<small>0,1</small>','','aria-label="Sänk 0,1 MHz"')}
        <div class="rx-grip" aria-hidden="true"><div class="rx-knob"><i></i></div></div>
        ${btn('rxMore','+<small>0,1</small>','','aria-label="Höj 0,1 MHz"')}
      </div>
      <p class="rx-instruction">Dra på skalan eller vrid ratten.</p>
      <div class="rx-actions">${btn('rxPower','Slå på radion','primary')}${btn('rxSilent','Spela tyst')}</div>
    </section>`
  }
  function dial(box,s,send,signal,sound){
    const find=selector=>box.querySelector(selector)
    const power=button('rxPower'),silent=button('rxSilent')
    const glass=find('.rx-glass'),input=find('input')
    const output=find('output'),read=find('.rx-level b'),bars=find('.rx-bars').children
    const grip=find('.rx-grip'),knob=find('.rx-knob'),instruction=find('.rx-instruction')
    const lower=button('rxLess'),higher=button('rxMore')
    const live=s.tick.live,target=live.frequency,step=3.6
    let at=live.dial??880,enabled=false,waiting=false,lock,retry,held=false,failed=false
    let seq=live.seq,queued,sentDial=live.dial
    function relay(level){
      if(live.solo)return indicate(level)
      if(at===sentDial||queued)return
      // Samla flera rörelser i en uppdatering. Själva låsningen går alltid först.
      queued=setTimeout(()=>{
        queued=null
        if(!waiting&&at!==sentDial){
          sentDial=at
          send({event:'scan',frequency:at,seq:++seq})
        }
      },155)
    }
    const precise=()=>TickEvents.onStation(at,target)
    function check(){
      clearTimeout(lock)
      if(!enabled||held||waiting||!precise()||document.hidden||modal.open)return
      lock=setTimeout(()=>{
        if(signal.aborted||document.hidden||modal.open||!precise())return
        waiting=true
        read.textContent='Ansluter …'
        // Ett tappat meddelande ska inte låsa kontrollerna.
        retry=setTimeout(()=>{waiting=false;change(at)},1850)
        send({event:'tune',frequency:at})
      },490)
    }
    function change(next){
      if(waiting)return
      at=Math.min(1080,Math.max(880,Math.round(next)))
      const strength=TickEvents.strength(at,target)
      const count=enabled?TickEvents.meter(at,target):0
      if(enabled)relay(count)
      input.value=at
      input.setAttribute('aria-valuetext',mhz(at)+' MHz')
      output.textContent=mhz(at)
      knob.style.transform='rotate('+((at-880)*step-135)+'deg)'
      glass.style.setProperty('--pos',((at-880)/2)+'%')
      glass.classList.toggle('found',enabled&&precise())
      Array.from(bars).forEach((bar,i)=>bar.classList.toggle('lit',i<count))
      lower.disabled=at===880
      higher.disabled=at===1080
      describe(count)
      sound.mix(strength)
      check()
    }
    function describe(count){
      const value=!enabled?'Avstängd':precise()?(held?'Släpp nu':'Låser …'):count>=7?'Nära':count>=3?'Svag signal':'Brus'
      if(read.textContent!==value)read.textContent=value
      const tip=!enabled?'Dra på skalan eller vrid ratten.':
        precise()?(held?'Släpp för att låsa stationen.':'Signal hittad. Vänta ett ögonblick.'):
        count>=7?'Finjustera med − och + till full styrka.':
        failed?'Ljud saknas. Följ staplarna.':'Vrid ratten tills alla staplar lyser.'
      if(instruction.textContent!==tip)instruction.textContent=tip
    }
    function start(audio){
      enabled=true
      box.classList.add('powered')
      silent.hidden=true
      power.classList.remove('primary')
      change(at)
      if(audio)sound.play()
      else sound.stop()
    }
    function adjust(value){
      if(!enabled)start($('#sound').getAttribute('aria-pressed')==='true')
      change(value)
    }
    power.onclick=()=>start(!sound.active)
    silent.onclick=()=>start(false)
    lower.onclick=()=>adjust(at-1)
    higher.onclick=()=>adjust(at+1)
    input.oninput=()=>adjust(Number(input.value))
    function hold(next){
      if(held===next)return
      held=next
      change(at)
    }
    input.onpointerdown=()=>hold(true)
    input.onpointercancel=input.onpointerup=input.onlostpointercapture=()=>hold(false)
    // Ratten kan vridas flera varv. Skalan ovanför ger en genväg över hela bandet.
    let center,angle,dialPosition
    const rotation=e=>Math.atan2(e.clientY-center.y,e.clientX-center.x)*180/Math.PI
    grip.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||waiting)return
      grip.setPointerCapture(e.pointerId)
      hold(true)
      if(!enabled)start($('#sound').getAttribute('aria-pressed')==='true')
      const rect=grip.getBoundingClientRect()
      center={x:rect.x+rect.width/2,y:rect.y+rect.height/2}
      angle=rotation(e)
      dialPosition=at
    }
    grip.onpointermove=e=>{
      if(!grip.hasPointerCapture(e.pointerId))return
      const current=rotation(e)
      const delta=(current-angle+540)%360-180
      angle=current
      if(Math.hypot(e.clientX-center.x,e.clientY-center.y)<7)return
      dialPosition=Math.max(880,Math.min(1080,dialPosition+delta/step))
      adjust(dialPosition)
    }
    grip.onlostpointercapture=()=>hold(false)
    const cleanup=()=>{
      clearTimeout(lock)
      clearTimeout(retry)
      clearTimeout(queued)
      document.removeEventListener('visibilitychange',check)
      modal.removeEventListener('close',check)
    }
    signal.addEventListener('abort',cleanup,{once:true})
    document.addEventListener('visibilitychange',check)
    modal.addEventListener('close',check)
    change(at)
    return {
      cleanup,
      audio(status){
        if(!enabled)return
        power.textContent=status==='search'?'Stäng av ljudet':'Slå på ljudet'
        failed=status==='failed'
        describe(TickEvents.meter(at,target))
      }
    }
  }

  function panel(box,s,send,signal){
    const first=s.tick.live
    const listening=s.i===first.tuner,writing=s.i===first.writer
    const operator=esc(s.names[first.tuner]),writer=esc(s.names[first.writer])
    const find=selector=>box.querySelector(selector)
    let dials,keypad,locked,caption,transcript=false
    const sound=listening?receiver(signal,status=>{
      if(!locked){
        dials?.audio(status)
        return
      }
      const play=button('rxReplay')
      if(!play)return
      play.textContent=status==='playing'||status==='loading'?'Stoppa':'Spela igen'
      box.classList.toggle('speaking',status==='playing')
      if(status==='failed'){
        showText(true)
        caption.textContent='Ljud saknas. '+(writing?'Slå in siffrorna nedan.':'Läs upp siffrorna nedan för '+s.names[first.writer]+'.')
      }
    }):null
    box.classList.add('rx')
    const typing=()=>{
      keypad=TickControls.keypad(find('.rx-code'),send,signal,{
        event:'transmit',places:[0,1,2,3],submit:'Skicka',
        display:'<div class="live-digits" aria-live="polite" aria-label="Inmatad kod"><b></b><b></b><b></b><b></b></div>'
      })
    }
    function showText(open){
      transcript=open
      if(writing)caption.textContent=open?'Slå in siffrorna nedan.':'Lyssna och slå in fyra siffror.'
      find('.rx-text').hidden=!open
      button('rxText').textContent=open?'Dölj kod':'Läs koden'
      button('rxText').setAttribute('aria-expanded',String(open))
    }
    function mount(a){
      if(a.tuned){
        box.classList.add('locked')
        dials?.cleanup()
        if(listening){
          box.innerHTML=`<div class="rx-monitor">
            <div class="rx-stamp"><i></i> FM · ${mhz(a.frequency)} MHz · Låst</div>
            <p class="rx-say">${a.solo?'Lyssna och slå in fyra siffror.':'Läs upp fyra siffror för '+writer+'.'}</p>
            <div class="rx-text" role="status" hidden>${Array.from(a.code).join(' ')}</div>
            <div class="rx-actions">${btn('rxReplay','Spela upp','primary')}${btn('rxText','Läs koden')}</div>
          </div>${writing?'<div class="rx-code"></div>':'<div class="rx-speaker" aria-hidden="true"></div>'}`
          caption=find('.rx-say')
          on('rxReplay',()=>sound.active?sound.stop():sound.play(a.code))
          on('rxText',()=>showText(!transcript))
          // Efter en återanslutning krävs ett nytt tryck för att spela ljud.
          if(sound.active)sound.play(a.code)
          else if(dials)showText(true)
        }else if(writing){
          box.innerHTML=`<div class="rx-monitor">
            <div class="rx-stamp"><i></i> Signal låst</div>
            <p>Slå in de fyra siffrorna som ${operator} hör.</p>
          </div><div class="rx-code"></div>`
        }else{
          box.innerHTML=`<div class="rx-monitor"><div class="rx-stamp"><i></i> Signal låst</div>
            <p>${operator} läser upp koden för ${writer}. Ni fortsätter tillsammans när låset är öppet.</p></div>`
        }
        if(writing)typing()
      }else if(listening){
        box.innerHTML=`<p class="rx-band"></p>${tunerFace()}`
        dials=dial(box,s,send,signal,sound)
      }else if(writing){
        box.innerHTML=`<p>Läs upp sökbandet för <b>${operator}</b>.</p>
          <div class="rx-slip"><small>Sökband · FM</small><strong>${band(a.band)}</strong></div>
          <p>Lyssna sedan på ${operator} och slå in koden här när signalen är låst.</p>`
      }else{
        box.innerHTML=`<div class="rx-monitor"><div class="rx-stamp">Söker signal</div>
          <p>${operator} ställer in radion. ${writer} har kodlåset. Nästa gåta löser ni tillsammans.</p></div>`
      }
    }
    return state=>{
      const a=state.tick.live
      if(locked!==a.tuned){
        locked=a.tuned
        mount(a)
      }
      if(listening&&!locked){
        const hint=a.help?'Ställ in '+mhz(a.frequency)+' MHz':a.solo?'Sökband '+band(a.band):'Fråga '+writer+' om sökbandet.'
        if(find('.rx-band').textContent!==hint)find('.rx-band').textContent=hint
      }
      keypad?.(state)
    }
  }
  return {panel,notice,help,gauge,indicate}
})()
