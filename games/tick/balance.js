// Skakiga händer. Råa vinklar stannar i mobilen. Värden får ett besked när
// kulan varit i mitten tillräckligt länge och sedan så länge balansen håller.
const TickBalance = (() => {
  const ticks=Array.from({length:60},(_,i)=>
    `<path transform="rotate(${6*i} 100 100)" d="M100 6v${i%5?4:9}" stroke-width="${i%5?1:2.5}"/>`).join('')
  const pad=`<div class="live-level" tabindex="0" role="group" aria-label="Dra kulan till mitten eller använd piltangenterna">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <g fill="none" stroke="#cbc6ae">${ticks}
          <path d="M18 100h164M100 18v164" opacity=".45"/>
          <circle cx="100" cy="100" r="52" stroke-dasharray="1 3" opacity=".65"/>
          <circle cx="100" cy="100" r="25" stroke="#9cd2b1" stroke-width="2" fill="#5b99652b"/>
          <circle class="live-trace" cx="100" cy="100" r="80" stroke="#a0f4ba" stroke-width="5" transform="rotate(-90 100 100)" pathLength="100" stroke-dasharray="0 100"/>
          <path d="M94 61h12M94 139h12M61 94v12M139 94v12"/>
        </g>
      </svg><i class="live-ball"></i>
    </div>`

  function mount(box,send,seed,signal,keepLevel){
    const type=window.DeviceOrientationEvent
    const available=!!(window.isSecureContext&&type)
    box.innerHTML=`<h2>Skakiga händer</h2>
      <p class="live-guide">${keepLevel?'Håll kulan i mitten i 1,4 s. Håll sedan balansen tills alla klippt.':'Dra kulan till mitten. Håll den där i 1,4 sekunder.'}</p>
      ${pad}
      <div class="live-reading" role="status">För kulan till ringen</div>
      <div class="live-nudge" aria-label="Flytta kulan">
        ${['vänster','uppåt','nedåt','höger'].map((dir,j)=>btn('nudge'+j,['←','↑','↓','→'][j],'','aria-label="Flytta '+dir+'"')).join('')}
      </div>
      ${available?btn('tilt','Styr genom att luta mobilen','live-switch'):'<small>Dra eller använd pilarna.</small>'}
      <small class="live-sensor" role="status"></small>`
    const level=box.querySelector('.live-level'),bead=box.querySelector('.live-ball')
    const arc=box.querySelector('.live-trace'),readout=box.querySelector('.live-reading')
    const feedback=box.querySelector('.live-sensor')
    const hasMotion=button('tilt')
    const start=(seed%360)*Math.PI/180
    let x=.71*Math.cos(start),y=.71*Math.sin(start),vx=0,vy=0,tx=x,ty=y
    let motion=false,origin,drag,frame,last,aligned=0,waiting,frozen=false,timeout
    let lastSent=-Infinity,holdUntil=0,usingTilt=false,permission=0,drift=0
    const reduced=matchMedia('(prefers-reduced-motion:reduce)')
    const clamp=n=>Math.max(-1,Math.min(1,n))
    function turnOff(note=''){
      permission++
      clearTimeout(timeout)
      window.removeEventListener('deviceorientation',orientation)
      if(usingTilt){
        tx=x
        ty=y
        vx=vy=0
        origin=null
        motion=usingTilt=false
        hasMotion.textContent='Styr genom att luta mobilen'
      }
      feedback.textContent=note
    }
    function orientation(e){
      if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta)||document.hidden) return
      clearTimeout(timeout)
      if(!origin){
        origin=[e.gamma,e.beta]
        feedback.textContent='Luta försiktigt. Dra för att återgå till pekstyrning.'
      }
      const dx=clamp((e.gamma-origin[0])/13)
      const dy=clamp((e.beta-origin[1])/13)
      const a=-(window.screen.orientation?.angle??window.orientation??0)*Math.PI/180
      tx=dx*Math.cos(a)-dy*Math.sin(a)
      ty=dy*Math.cos(a)+dx*Math.sin(a)
      motion=true
    }
    async function tilt(){
      if(usingTilt) return turnOff()
      const token=++permission
      const denied='Lutning är inte tillgänglig. Dra kulan eller använd pilarna.'
      try{
        const granted=typeof type.requestPermission!=='function'||await type.requestPermission()==='granted'
        if(signal.aborted||document.hidden||frozen||token!==permission) return
        if(!granted)return turnOff(denied)
        usingTilt=true
        feedback.textContent='Håll mobilen stilla ett ögonblick …'
        hasMotion.textContent='Använd pekstyrning'
        timeout=setTimeout(()=>turnOff(denied),2300)
        window.addEventListener('deviceorientation',orientation)
      }catch{if(token===permission)turnOff(denied)}
    }
    on('tilt',tilt)

    const moves=[[-1,0],[0,-1],[0,1],[1,0]]
    function nudge(i){
      turnOff()
      tx=clamp(tx+moves[i][0]*.15)
      ty=clamp(ty+moves[i][1]*.15)
      SoffSound.effect('dial')
    }
    moves.forEach((_,i)=>on('nudge'+i,()=>nudge(i)))
    level.onkeydown=e=>{
      const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
      if(i!==-1){e.preventDefault();nudge(i)}
    }
    level.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0) return
      turnOff()
      level.setPointerCapture(e.pointerId)
      drag={x:e.clientX,y:e.clientY,sx:x,sy:y,r:level.clientWidth*.378}
    }
    level.onpointermove=e=>{
      if(!drag||!level.hasPointerCapture(e.pointerId)) return
      tx=clamp(drag.sx+(e.clientX-drag.x)/drag.r)
      ty=clamp(drag.sy+(e.clientY-drag.y)/drag.r)
    }
    level.onpointerup=level.onlostpointercapture=()=>{drag=null}

    function paint(now){
      if(signal.aborted||frozen) return
      const dt=last?Math.min(48,now-last)/1000:0
      last=now
      if(motion){
        // Lutning ger acceleration och dämpning. Kulan glider lite när
        // man rätar upp mobilen, till skillnad från vid direktstyrning.
        const axis=t=>Math.abs(t)<.06?0:t
        vx=(vx+axis(tx)*dt*10)*Math.exp(-dt*5.2)
        vy=(vy+axis(ty)*dt*10)*Math.exp(-dt*5.2)
        x+=vx*dt
        y+=vy*dt
      }else{
        // När någon annan ger tecken behöver en släppt kula små korrigeringar.
        // Sensorstyrningen har egen fysik. Dubbelroller låser kulan direkt.
        if(keepLevel&&holdUntil>now&&!drag&&!reduced.matches&&Math.hypot(tx,ty)<.34){
          drift+=dt
          const a=start+drift*.24
          tx+=Math.cos(a)*.049*dt
          ty+=Math.sin(a)*.049*dt
        }
        const blend=1-Math.exp(-dt*17)
        x+=(tx-x)*blend
        y+=(ty-y)*blend
      }
      const r=Math.hypot(x,y)
      if(r>1){x/=r;y/=r;vx*=.65;vy*=.65}
      bead.style.setProperty('--x',x.toFixed(4))
      bead.style.setProperty('--y',y.toFixed(4))
      aligned=r<=.22&&!document.hidden?Math.min(1,aligned+dt*1000/TickEvents.balanceMs):0
      level.classList.toggle('on-target',aligned>0)
      arc.setAttribute('stroke-dasharray',Math.round(aligned*100)+' 100')
      if(aligned>=1&&!waiting&&now-lastSent>(holdUntil>now?2800:1200)){
        lastSent=now
        waiting=true
        Promise.resolve(send({event:'steady'})).finally(()=>{waiting=false})
      }
      const message=holdUntil>now?(aligned?'Stabil! Håll kvar.':'Till mitten inom '+Math.ceil((holdUntil-now)/1000)+' s'):
        aligned>0?'Håll kvar …':'För kulan till ringen'
      if(readout.textContent!==message) readout.textContent=message
      frame=requestAnimationFrame(paint)
    }
    function stop(){
      turnOff()
      frozen=true
      cancelAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){turnOff();aligned=0;last=0}
    },{signal})
    signal.addEventListener('abort',stop,{once:true})
    frame=requestAnimationFrame(paint)
    return {
      update(ms){
        if(ms>0&&holdUntil<=performance.now()) SoffSound.effect('balance')
        holdUntil=performance.now()+ms
      },stop
    }
  }
  return {mount}
})()
