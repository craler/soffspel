// Samtalet och strömavbrottet delar en gåta. Endast mottagaren hämtar
// inspelningen. Ingen ljudström, mikrofon eller adressbok är inblandad.
const TickBlackout = (() => {
  const files=[
    'games/tick/telefon/linje-1.wav?v=1443deda7d','games/tick/telefon/linje-2.wav?v=da29179815',
    'games/tick/telefon/linje-3.wav?v=044afc51ce','games/tick/telefon/linje-4.wav?v=02d675414c',
    'games/tick/telefon/linje-5.wav?v=7d4c3a71c9','games/tick/telefon/linje-6.wav?v=ee9bc5ee8c',
    'games/tick/telefon/linje-7.wav?v=1b4a360c1c','games/tick/telefon/linje-8.wav?v=d740a79375'
  ]
  const handset='<svg viewBox="0 0 32 32" width="32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><path d="M5 4 11 3 14 11 10 14Q13 19 18 22L21 18 29 21 28 27C23 34 3 15 3 7Z"/><path d="M19 4Q28 4 28 13M19 9Q23 9 23 13"/></svg>'
  const labels=['Uppe till vänster','Upptill','Uppe till höger','Nere till vänster','Luckan på bomben','Nere till höger']
  // I bred övningsvy upptar kontrollerna den högra delen av bilden.
  const practice=[[18,33],[33,22],[49,23],[18,78],[42,64],[49,81]]
  const xy=([x,y])=>'--x:'+x+'%;--y:'+y+'%'
  const pair=(tile,j)=>`<span class="live-glyph" style="${xy(TickEvents.points[j])};--desk-x:${practice[j][0]}%;--desk-y:${practice[j][1]}%">
    ${TickMini.symbol(tile.mark)}<strong>${esc(tile.pair)}</strong><small>${esc(tile.mark)}</small></span>`
  function screen(tiles){
    return `<div class="live-torch"><div class="live-shadow"></div>
      ${tiles.map(pair).join('')}</div>`
  }
  function shine(node,a,aim){
    const key=[a.seq,a.help].join('/')
    if(node.dataset.beam===key)return
    node.dataset.beam=key
    const focus=TickEvents.spot(...a.beam)
    node.style.setProperty('--beam-x',a.beam[0]+'%')
    node.style.setProperty('--beam-y',a.beam[1]+'%')
    if(a.solo){
      const [x,y]=practice[focus]||[9+a.beam[0]*.5,a.beam[1]]
      node.style.setProperty('--desk-x',x+'%')
      node.style.setProperty('--desk-y',y+'%')
    }
    // På telefonen följer ljuset fingret direkt. På TV:n dras mitten
    // en aning mot bläcket så att siffrorna går att läsa även vid kanten.
    if(aim){
      const xy=a.beam.map((value,i)=>focus<0?value:.4*value+.6*TickEvents.points[focus][i])
      aim(xy,a.solo?(practice[focus]||[9+xy[0]*.5,xy[1]]):null,a.help,focus===TickEvents.drawer)
    }
    node.classList.toggle('flood',a.help)
    node.querySelectorAll('.live-glyph').forEach((el,j)=>{
      const show=a.help||focus===j
      el.classList.toggle('seen',show)
      el.setAttribute('aria-hidden',!show)
    })
  }
  function telephone(box,a,send,signal){
    box.innerHTML=`<div class="live-receiver">
        <div class="live-call-type">${handset}<span>Inkommande samtal</span></div>
        <h2>Okänt nummer</h2>
        <div class="live-wave" aria-hidden="true">${Array.from({length:39},(_,i)=>`<i style="--h:${8+Math.round(68*Math.sin(i*.65)**2+15*Math.cos(i*.28)**2)}%;--d:${-i*.084}s"></i>`).join('')}</div>
        <p class="live-message" aria-live="polite">Lyssna efter tre märken. Säg dem i rätt ordning.</p>
        <div class="live-transcript" hidden></div>
        <div class="live-call-actions">${btn('answerCall','Svara med ljud','primary')}${btn('readCall','Läs tyst')}</div>
      </div>`
    const status=box.querySelector('.live-message'),panel=box.querySelector('.live-receiver')
    const heading=box.querySelector('.live-call-type span'),transcript=box.querySelector('.live-transcript')
    const listen=button('answerCall'),read=button('readCall')
    let audio,picked=a.picked
    const idle=()=>{
      listen.textContent='Lyssna igen'
      panel.classList.remove('listening')
    }
    function stop(){
      SoffSound.stop('ring')
      if(audio){
        audio.onended=audio.onerror=null
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        audio=null
        idle()
      }
    }
    function reveal(){
      transcript.hidden=false
      transcript.innerHTML=a.order.map((name,i)=>`<span>${TickMini.symbol(name)}<b>${i+1}. ${esc(name)}</b></span>`).join('')
      read.textContent='Dölj text'
    }
    function accept(){
      heading.textContent='Privat meddelande'
      if(!picked)send({event:'pickup'})
      status.textContent=a.solo?'Sök med UV-lampan i samma ordning.':'Säg de tre märkena till laget i rätt ordning.'
    }
    function fail(){
      if(signal.aborted||!audio)return
      stop()
      reveal()
      status.textContent='Ljudet kunde inte spelas. Här är märkena i ordning.'
    }
    on('answerCall',()=>{
      if(audio&&!audio.paused){stop();return}
      stop()
      accept()
      if(signal.aborted)return
      audio=new Audio(files[a.call])
      const current=audio
      listen.textContent='Stoppa ljud'
      panel.classList.add('listening')
      audio.onended=stop
      audio.onerror=fail
      audio.play().catch(()=>{if(audio===current)fail()})
    })
    on('readCall',()=>{
      stop()
      accept()
      if(transcript.hidden) reveal()
      else {transcript.hidden=true;read.textContent='Läs tyst'}
      idle()
    })
    if(picked){heading.textContent='Sparat meddelande';idle()}
    else SoffSound.effect('receiver')
    signal.addEventListener('abort',stop,{once:true})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
    window.addEventListener('pagehide',stop,{signal})
    $('#sound').addEventListener('click',()=>{if($('#sound').getAttribute('aria-pressed')==='false')stop()},{signal})
    return {stop,ack:value=>{picked=value}}
  }

  // Miniatyr av TV-bordet. Samma sex träffytor på fingertoppskartan
  // och i rummet. Inga sifferpar eller märken skickas till den som lyser.
  const plan=`<svg class="live-plan" viewBox="0 0 320 200" stroke="currentColor" fill="none" stroke-width="1.25" aria-hidden="true">
    <g opacity=".66">
      <path d="M2 101H318M0 188H320M0 194H320M6 97V16H100V97M8 16H96L102 22V100M97 22H32"/>
      <path d="M8 96L14 38L34 7L42 11L26 43L18 95M35 9L46 15M25 42H14M31 38L41 15L62 11L82 26Z"/>
      <rect x="27" y="46" width="60" height="37" rx="3"/>
      <path d="M104 8H182V96H104Z M104 32H182M106 65H182M110 32V16H120V32M128 32V12H142V32M151 32V15H174V32"/>
      <path d="M195 18L217 16L219 51L197 54ZM221 11L249 13L245 55L218 53ZM243 32H261V69H243Z"/>
      <path d="M279 12L318 3V80L279 75ZM281 18L318 10M280 23L318 17M280 29L318 24M280 35L318 31M280 41L318 39M280 47L318 46M280 53H318M280 59L318 60M280 65L318 67"/>
      <path d="M8 179L14 138L86 132L95 168Z M92 140L105 170M220 107H248M257 155H301M238 171H270"/>
    </g>
    <g stroke-width="2">
      <rect x="113" y="93" width="94" height="65" rx="6"/>
      <rect x="129" y="103" width="62" height="24" rx="2"/>
      <path d="M127 151H193M137 129L126 145M146 129L139 146M165 129L175 146M181 129L192 146"/>
    </g>
  </svg>`

  function lamp(box,a,send,signal){
    box.innerHTML=`<h2>UV-lampan</h2>
      <p class="live-guide">${a.solo?'Lys på en plats. Leta efter två siffror per märke.':'Svep över kartan eller tryck på en plats. Läs upp sifferparen på TV:n.'}</p>
      <div class="live-map">
        ${plan}${a.solo?screen(a.tiles):'<i class="live-map-beam"></i>'}
        ${TickEvents.points.map((p,j)=>btn('aim'+j,'<i></i>','','aria-label="'+labels[j]+'" style="'+xy(p)+'"')).join('')}
      </div>
      <div class="live-map-status"><b></b><span>UV · 6 platser</span></div>
      <small>Glöm inte luckan under klockan.</small>`
    const pad=box.querySelector('.live-map'),preview=pad.querySelector('.live-torch')
    const light=TickUV.mount(pad.querySelector('.live-map-beam,.live-shadow'),signal,{mini:true})
    let seq=a.seq,pending,running=false,last=0,job,active,lastPoint
    function move(point){
      if(lastPoint&&lastPoint[0]===point[0]&&lastPoint[1]===point[1])return
      lastPoint=point
      light(point)
    }
    function display([x,y]){
      move([x,y])
      pad.style.setProperty('--beam-x',x+'%')
      pad.style.setProperty('--beam-y',y+'%')
      pad.querySelectorAll('button').forEach((button,j)=>{
        button.setAttribute('aria-pressed',j===TickEvents.spot(x,y))
      })
    }
    // Rita rörelsen lokalt. Skicka bara senaste läget, högst tolv gånger per
    // sekund, så att ett långt svep aldrig köar en rad gamla positioner.
    async function flush(){
      if(signal.aborted||running||!pending) return
      clearTimeout(job)
      const wait=84-(performance.now()-last)
      if(wait>0){job=setTimeout(flush,wait);return}
      running=true
      const [x,y]=pending
      pending=null
      last=performance.now()
      await send({event:'aim',seq:++seq,x,y})
      running=false
      if(pending&&!signal.aborted) flush()
    }
    function aim(p){
      display(p)
      pending=p
      flush()
    }
    TickEvents.points.forEach((p,j)=>on('aim'+j,e=>{
      if(!e.detail){SoffSound.effect('dial');aim(p)}
    }))
    function drag(e){
      const rect=pad.getBoundingClientRect()
      const limit=n=>Math.min(100,Math.max(0,Math.round(n*100)))
      const x=limit((e.clientX-rect.left)/rect.width)
      const y=limit((e.clientY-rect.top)/rect.height)
      const k=TickEvents.spot(x,y)
      aim(k>=0&&e.type!=='pointermove'?TickEvents.points[k]:[x,y])
    }
    pad.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0) return
      pad.setPointerCapture(e.pointerId)
      active=e.pointerId
      SoffSound.effect('dial')
      drag(e)
    }
    pad.onpointermove=e=>{if(e.pointerId===active)drag(e)}
    pad.onpointerup=e=>{if(e.pointerId===active){drag(e);active=null}}
    pad.onlostpointercapture=()=>{active=null}
    signal.addEventListener('abort',()=>clearTimeout(job),{once:true})
    return v=>{
      seq=Math.max(seq,v.seq)
      if(!running&&!pending)display(v.beam)
      if(preview)shine(preview,v)
      v.lit.forEach(j=>button('aim'+j)?.classList.add('scanned'))
      box.querySelector('.live-map-status b').textContent=v.lit.length+' av 6 belysta'
      if(v.solo){
        const found=v.tiles[TickEvents.spot(...v.beam)]
        box.querySelector('.live-map-status span').textContent=found?found.mark+' '+found.pair:'Sök med lampan'
      }
    }
  }

  function keypad(box,a,send,signal){
    const places=a.positions,groups=['Första','Andra','Tredje']
    const hint=places.length===6?'Slå in alla tre sifferpar i samtalets ordning.':
      places.length===1?groups[Math.floor(places[0]/2)]+' märket · '+(places[0]%2?'högra':'vänstra')+' siffran.':
      'Slå in siffrorna på de markerade platserna.'
    box.innerHTML=`<h2>Kodlåset</h2><p class="live-guide">${hint}</p>
      <div class="live-digits" aria-live="polite">${groups.map((label,j)=>`<div><small>${label}</small><b></b><b></b></div>`).join('')}</div>
      <div class="live-keypad">${[1,2,3,4,5,6,7,8,9,'del',0,'ok'].map(d=>
        btn('digit'+d,d==='del'?'⌫':d==='ok'?'Lås upp':d,d==='ok'?'primary':'',d==='del'?'aria-label="Radera en siffra"':'')).join('')}</div>
      <p class="live-code-status" role="status"></p>`
    const keys=box.querySelector('.live-keypad')
    const status=box.querySelector('.live-code-status')
    const cells=Array.from(box.querySelectorAll('.live-digits b'))
    let digits='',attempt=0,done=false,blocked=0
    function paint(){
      cells.forEach((cell,j)=>{
        const i=places.indexOf(j)
        cell.classList.toggle('private',i!==-1)
        cell.classList.toggle('next',i===digits.length)
        cell.textContent=i<0?'·':digits[i]??'–'
      })
      button('digitok').disabled=digits.length!==places.length||performance.now()<blocked
      button('digitdel').disabled=!digits
    }
    function key(id){
      if(done||box.hidden||modal.open) return
      SoffSound.effect('tap')
      if(id==='ok'){
        if(!button('digitok').disabled) send({event:'code',digits,attempt})
        return
      }
      if(id==='del')digits=digits.slice(0,-1)
      else if(digits.length<places.length) digits+=id
      paint()
    }
    for(const k of ['del','ok',0,1,2,3,4,5,6,7,8,9]) on('digit'+k,()=>key(k))
    document.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||e.repeat||box.hidden||modal.open)return
      if(/^\d$/.test(e.key)) key(e.key)
      else if(e.key==='Backspace'){e.preventDefault();key('del')}
      else if(e.key==='Enter'&&e.target.tagName!=='BUTTON')key('ok')
    },{signal})
    let unlock
    signal.addEventListener('abort',()=>clearTimeout(unlock),{once:true})
    return ({tick:t,i})=>{
      if(t.attempt!==attempt) digits=''
      attempt=t.attempt
      done=t.ready.includes(i)
      keys.hidden=done
      if(done) digits='✓'.repeat(places.length)
      blocked=performance.now()+t.retryMs
      clearTimeout(unlock)
      if(t.retryMs)unlock=setTimeout(paint,t.retryMs+15)
      status.textContent=done?'Din del är klar. Hjälp laget hitta de andra märkena.':
        attempt?'Fel kod. Kontrollera ordningen och försök igen.':''
      paint()
    }
  }

  function panel(box,s,send,signal){
    const {tick:{live:a},i}=s
    const caller=i===a.caller,light=i===a.lamp,decoder=!!a.positions.length
    const roles=[caller&&['call','Samtal'],light&&['lamp','Lampa'],decoder&&['code','Kod']].filter(Boolean)
    const tabs=roles.length>1
    if(tabs)box.insertAdjacentHTML('beforebegin','<div class="live-tabs">'+
      roles.map(([id,text],j)=>btn('tab'+id,'<span>'+(j+1)+' · </span>'+text)).join('')+'</div>')
    box.innerHTML=`${roles.map(([id])=>'<div class="live-role live-'+id+'"></div>').join('')}
      <p class="live-black-status"></p>`
    const find=key=>box.querySelector('.live-'+key)
    const phone=caller&&telephone(find('call'),a,send,signal)
    const aim=light&&lamp(find('lamp'),a,send,signal)
    const enter=decoder&&keypad(find('code'),a,send,signal)
    const line=box.querySelector('.live-black-status')
    function select(id){
      if(id!=='call'&&phone)phone.stop()
      roles.forEach(([key])=>{
        find(key).hidden=key!==id
        button('tab'+key).setAttribute('aria-pressed',key===id)
      })
    }
    if(tabs){
      for(const [id] of roles)on('tab'+id,()=>select(id))
      select(roles[0][0])
    }
    return next=>{
      const t=next.tick,v=t.live
      if(phone)phone.ack(v.picked)
      if(aim)aim(v)
      if(enter)enter(next)
      const solved=v.slots.filter(k=>t.ready.includes(k)).length
      line.textContent=solved===6?(!v.picked?'Svara på samtalet.':'Lys på alla tre märkena.'):
        a.solo?'Prova alla tre rollerna i ordning.':
        (caller?'Lampa · '+s.names[v.lamp]:'Samtal · '+s.names[v.caller])+'   /   '+solved+' av 6 rätt'
    }
  }
  return {panel,screen,shine}
})()
