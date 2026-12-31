// Varje modul får bara den aktuella mobilens egen uppgift och en svarsfunktion.
// En avläsning av tiden ska aldrig flytta ett hjul eller rensa ett påbörjat svar.
const TickControls = (() => {
  const effect = name=>SoffSound.effect(name)
  const {letters,directions,positions,gauge} = TickPanels
  const indices = n=>Array.from({length:n},(_,i)=>i)
  const repeat = (n,render)=>indices(n).map(render).join('')
  const confirm = (label,disabled=false)=>btn('lock',label,'primary',disabled?'disabled':'')
  function lock(enabled,label) {
    const b = button('lock')
    b.disabled = !enabled
    b.textContent = label
  }
  function timers(box,t,answer) {
    box.innerHTML = '<div class="tick-choices">'+repeat(4,i=>btn('symbol'+i,
      letters[i],t.lastWrong===i?'wrong':'',`aria-label="Bomb ${letters[i]}"`))+'</div>'
    for (const i of indices(4)) on('symbol'+i,()=>answer(i))
  }
  function radar(box,t,answer) {
    let direction = t.lastWrong ?? 0
    box.innerHTML = `<div class="tick-dial">
      ${btn('ccw',Art.icon('undo'),'','aria-label="Vrid moturs"')}
      <div id="compass" aria-live="polite"></div>
      ${btn('cw',Art.icon('redo'),'','aria-label="Vrid medurs"')}
    </div>${confirm('Lås riktning')}`
    const turn = step=>{
      direction = (direction+step+4)%4
      $('#compass').innerHTML = gauge(direction)+directions[direction]
      if (step) effect('dial')
    }
    turn(0)
    on('ccw',()=>turn(-1))
    on('cw',()=>turn(1))
    on('lock',()=>answer(direction))
  }
  function pairs(box,t,answer) {
    box.innerHTML = `<div class="tick-lamps">${positions.map((label,i)=>btn('lamp'+i,
      '<i></i>','',`aria-label="${label}" aria-pressed="false"`)).join('')}</div>
      ${confirm('Välj två platser',true)}`
    const lit = new Set()
    let choice
    for (const i of indices(4)) on('lamp'+i,()=>{
      if (lit.has(i)) lit.delete(i)
      else {
        if (lit.size>=2) lit.delete(lit.values().next().value)
        lit.add(i)
      }
      effect('tap')
      for (const j of indices(4)) button('lamp'+j).setAttribute('aria-pressed',lit.has(j))
      choice = TickGame.pairs.indexOf(Array.from(lit).sort().join(''))
      lock(choice!==-1,choice===-1?'Välj två platser':'Lås paret')
    })
    on('lock',()=>answer(choice))
  }

  function signal(box,t,answer) {
    const picked = []
    box.innerHTML = `<div class="tick-sequence">
        <div class="tick-slots" aria-live="polite"></div>
        ${btn('undoSignal',Art.icon('undo'),'','aria-label="Ångra märke"')}
      </div>
      <div class="tick-pad">${TickGame.marks.map((mark,i)=>
        btn('mark'+i,TickMini.symbol(mark)+'<span>'+mark+'</span>')).join('')}</div>
      ${confirm('Tryck på tre märken',true)}`
    const paint = ()=>{
      $('.tick-slots').innerHTML = repeat(3,i=>{
        const mark = TickGame.marks[picked[i]]
        return `<span>${mark?TickMini.symbol(mark)+'<span class="tick-sr">'+mark+'</span>':i+1}</span>`
      })
      for (const i of indices(4)) button('mark'+i).disabled = picked.length===3
      button('undoSignal').disabled = !picked.length
      lock(picked.length===3,picked.length===3?'Skicka signal':'Tryck på tre märken')
    }
    for (const i of indices(4)) on('mark'+i,()=>{
      if (picked.length<3) picked.push(i)
      effect('tap')
      paint()
    })
    on('undoSignal',()=>{ picked.pop(); paint() })
    on('lock',()=>answer(picked.slice()))
    paint()
  }

  function switches(box,t,answer) {
    const bits = t.lastWrong?.slice() || [0,0,0,0]
    box.innerHTML = '<div class="tick-switches">'+repeat(4,i=>btn('switch'+i,
      `<b>${i+1}</b><i></i><small></small>`,'','role="switch" aria-label="Brytare '+(i+1)+'"'))+
      '</div>'+confirm('Lås brytarna')
    function paint(i) {
      const b = button('switch'+i)
      b.setAttribute('aria-checked',!!bits[i])
      b.querySelector('small').textContent = bits[i]?'Upp':'Ner'
    }
    for (const i of indices(4)) {
      paint(i)
      on('switch'+i,()=>{ bits[i]=1-bits[i]; effect('lever'); paint(i) })
    }
    on('lock',()=>answer(bits.slice()))
  }

  function safe(box,t,answer,inspect,showProp) {
    const digits = t.lastWrong?.slice() || [0,0,0]
    const {rear,prop}=TickLocks.get(t.lock)
    const {labels,sources,turns}=TickLocks.guide(t.lock,t.question)
    const look=[]
    if(showProp){
      if(sources.includes('Skylt'))look.push(['plate','skylten'])
      if(prop==='uv')look.push(['uv','UV-märken'])
      if(TickProps.names[prop])look.push(['instrument',TickProps.names[prop].toLowerCase()])
      if(sources.includes('Lapp'))look.push(['note','kabelkortet'])
      if(sources.includes('Bomben'))look.push(['front','sladdar'])
    }
    const compact=look.length+Number(rear)>1
    const tools=look.map(([id,n])=>btn('look-'+id,compact?n[0].toUpperCase()+n.slice(1):'Visa '+n)).join('')
    box.innerHTML = `<div class="tick-drums">${labels.map((label,i)=>{
      const shift=turns&&turns[i]!=='0'?turns[i]:''
      const name=sources[i]+' · '+label+(shift?' · vrid sedan '+shift:'')
      return `<div>
      <small>${sources[i]}</small><span>${label}</span>
      ${turns?`<b class="tick-adjust"${shift?'':' data-fixed'}>${shift||'±0'}</b>`:''}
      ${btn('plus'+i,'⌃','','aria-label="Öka '+name+'"')}
      <div class="tick-wheel" tabindex="0" role="spinbutton" aria-label="${name}" aria-valuemin="0" aria-valuemax="9"></div>
      ${btn('minus'+i,'⌄','','aria-label="Minska '+name+'"')}
    </div>`}).join('')}</div>
    <div class="tick-lock-row">${tools}${rear?btn('inspect',Art.icon('redo')+(compact?'Vänd':'Vänd bomben')):''}${confirm('Öppna')}</div>`
    for(const [id] of look)on('look-'+id,()=>showProp(id))
    box.querySelectorAll('.tick-wheel').forEach((el,i)=>{
      function change(delta) {
        digits[i] = (digits[i]+delta+10)%10
        el.textContent = digits[i]
        el.setAttribute('aria-valuenow',digits[i])
        if (delta) effect('dial')
      }
      change(0)
      on('plus'+i,()=>change(1))
      on('minus'+i,()=>change(-1))
      el.onkeydown = e=>{
        if (!['ArrowUp','ArrowDown'].includes(e.key)) return
        e.preventDefault()
        change(e.key==='ArrowUp'?1:-1)
      }
      let y
      el.onpointerdown = e=>{
        if (!e.isPrimary || e.button!==0) return
        el.setPointerCapture(e.pointerId)
        y=e.clientY
      }
      el.onpointermove = e=>{
        if (!el.hasPointerCapture(e.pointerId)) return
        const steps = Math.trunc((y-e.clientY)/21)
        if (steps) {
          y-=steps*21
          change(steps%10)
        }
      }
    })
    on('inspect',inspect)
    on('lock',()=>answer(digits.slice()))
    return state=>{
      if (!rear||!state.inspected) return
      button('inspect').disabled=true
      button('inspect').textContent='Se TV:n'
    }
  }

  function route(box,t,answer) {
    const points=[]
    box.innerHTML = `<div class="tick-trace">
      <div class="tick-board"><div class="tick-lines" aria-hidden="true"></div>
        ${repeat(9,i=>btn('node'+i,'','','aria-label="Punkt '+(i+1)+'"'))}
      </div>
      ${btn('undoRoute',Art.icon('undo'),'','aria-label="Ångra punkt"')}
    </div>${confirm('Följ fem punkter',true)}`
    const board = $('.tick-board')
    function paint(){
      $('.tick-lines').innerHTML=TickPanels.path(points)
      for (const i of indices(9)) {
        const b=button('node'+i),order=points.indexOf(i)
        b.setAttribute('aria-pressed',order!==-1)
        b.textContent=order===-1?'':String(order+1)
      }
      button('undoRoute').disabled=!points.length
      lock(points.length===5,points.length===5?'Lås spåret':points.length+' av 5 punkter')
    }
    function visit(i) {
      const last=points.at(-1)
      if (i===last || i===undefined) return
      if (points.length>1 && points.at(-2)===i) points.pop()
      else {
        if (points.length===5 || points.includes(i)) return
        if (last!==undefined && Math.abs(last%3-i%3)+Math.abs(Math.floor(last/3)-Math.floor(i/3))!==1) return
        points.push(i)
      }
      effect('tap')
      paint()
    }
    for (const i of indices(9)) on('node'+i,e=>{if (!e.detail) visit(i)})
    function hit(e) {
      const r=board.getBoundingClientRect()
      const x=3*(e.clientX-r.left)/r.width,y=3*(e.clientY-r.top)/r.height
      if (x<0||y<0||x>=3||y>=3) return
      visit(Math.floor(y)*3+Math.floor(x))
    }
    board.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return
      board.setPointerCapture(e.pointerId)
      hit(e)
    }
    board.onpointermove=e=>{if (board.hasPointerCapture(e.pointerId)) hit(e)}
    on('undoRoute',()=>{ points.pop();paint() })
    on('lock',()=>answer(points.slice()))
    paint()
  }

  // De två halvorna har gemensam vridpunkt för klippanimationen.
  const snips = `<svg aria-hidden="true" viewBox="0 0 60 56" fill="none" stroke="#101214" stroke-width="2.2" stroke-linejoin="round">
    <g>
      <path d="M8 3 19 7 28 15 34 26 47 45 42 48 28 31 16 21Z" fill="#848c8e"/>
      <path d="m9 4 14 14 7 5-7-11-6-4Z" fill="#e1e5e3" stroke="none"/>
      <path d="m33 35 6-5 12 17-1 5-6 2Z" fill="#a7311b"/>
      <path d="m39 34 9 14" stroke="#ef7650"/>
    </g>
    <g>
      <path d="M52 3 42 6 32 15 26 26 13 45 18 48 32 31 44 21Z" fill="#a7afb1"/>
      <path d="M51 4 37 18 30 23 37 12 44 8Z" fill="#eff3ed" stroke="none"/>
      <path d="m27 35-6-5-12 17 1 5 6 2Z" fill="#a7311b"/>
      <path d="M21 34 12 48" stroke="#ef7650"/>
    </g>
    <circle cx="30" cy="25" r="6.3" fill="#5b6264"/>
    <path d="M28 22h4l2 3-2 3h-4l-2-3Z" fill="#d2d7d6" stroke-width="1.2"/>
  </svg>`
  // Beskedet från värden anländer när panelen ska bytas ut. Spela klippet
  // där spelaren valde sladden utan att fördröja nästa uppdrag.
  function showCut(index) {
    const wire=button('wire'+index)
    if (!wire || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect=wire.getBoundingClientRect()
    if (!rect.width) return
    const live=wire.classList.contains('live-wire')
    const cut=document.createElement('div')
    cut.setAttribute('aria-hidden','true')
    if(live){
      cut.className='live-wire live-closing'
      cut.style.width=rect.width+'px'
      cut.style.height=rect.height+'px'
      cut.style.left=rect.left+'px'
      cut.style.top=rect.top+'px'
      cut.innerHTML=wire.innerHTML
      if(wire.classList.contains('mini'))cut.classList.add('mini')
    }else{
      cut.className='tick-cut'
      cut.style.left=rect.left+rect.width/2+'px'
      cut.style.top=rect.top+rect.height/2+'px'
      cut.innerHTML='<i></i><i></i>'+snips
    }
    cut.style.setProperty('--wire',wire.style.getPropertyValue('--wire'))
    main.append(cut)
    setTimeout(()=>cut.remove(),660)
  }
  const colorNames=['Röd','Blå','Gul','Grön','Lila','Orange','Vit','Rosa']
  function wires(box,t,answer,inspect) {
    let selected=-1
    const colors=t.colors.map(c=>TickGame.palette.includes(c)?c:'#ccc')
    const names=colors.map(c=>colorNames[TickGame.palette.indexOf(c)])
    box.innerHTML = `<div class="tick-harness" style="--cells:${colors.length>4?Math.ceil(colors.length/2):colors.length}">
        ${colors.map((c,i)=>btn('wire'+i,`<i></i><b>${i+1}</b><i></i>`,'',
           `aria-label="Sladd ${i+1}, ${names[i]}" aria-pressed="false" style="--wire:${c}"`)).join('')}
      </div><div class="tick-cut-row">
        ${TickGame.canInspect(t)?btn('inspect',Art.icon('redo')+'Vänd bomben'):''}
        ${btn('lock',snips+'<span>Välj sladd</span>','primary tick-snip','disabled')}
      </div>`
    on('inspect',inspect)
    function select(i) {
      selected=i
      for (const k of indices(colors.length)) button('wire'+k).setAttribute('aria-pressed',i===k)
      const lock=button('lock')
      lock.disabled=i<0
      lock.querySelector('span').textContent=i<0?'Välj sladd':`${t.live?'Lås val':'Klipp'} · ${names[i]} ${i+1}`
    }
    for (const i of indices(colors.length)) on('wire'+i,()=>{
      select(i)
      effect('tap')
    })
    on('lock',()=>{ if (selected>=0) answer(selected) })
    return state=>{
      if (state.inspected && button('inspect')) {
        button('inspect').disabled=true
        button('inspect').textContent='Se TV:n'
      }
      for (const i of state.cut) {
        const b=button('wire'+i)
        if (!b || b.disabled) continue
        b.disabled=true
        b.setAttribute('aria-label','Sladd '+(i+1)+' klippt')
        b.classList.add('severed')
        if (selected===i) select(-1)
      }
    }
  }

  function punch(box,t,answer) {
    const holes=t.question.match(/[1-9]/g).map(d=>Number(d)-1)
    box.innerHTML='<div class="tick-card">'+repeat(9,i=>holes.includes(i)?
      btn('hole'+i,i+1,'','aria-label="Hål '+(i+1)+'" aria-pressed="false"'):'<i></i>')+
      '</div>'+confirm('Välj ett hål',true)
    let selected
    for (const i of holes) on('hole'+i,()=>{
      selected=i
      for (const j of holes) button('hole'+j).setAttribute('aria-pressed',j===i)
      effect('tap')
      lock(true,'Stansa hål '+(i+1))
    })
    on('lock',()=>answer(selected))
  }

  function radio(box,t,answer) {
    const digits=t.lastWrong?.slice()||[0,0]
    box.innerHTML=`<div class="tick-radio">
      <div class="tick-receiver"><span>UV</span><output aria-live="polite"></output><span>CH</span></div>
      ${digits.map((v,i)=>`<label>${i+1}
        <input type="range" min="0" max="9" value="${v}" step="1" aria-label="Siffra ${i+1}">
        <b>${v}</b></label>`).join('')}
      </div>${confirm('Ställ in kanalen')}`
    const screen=box.querySelector('output')
    screen.textContent=digits.join('')
    box.querySelectorAll('input').forEach((el,i)=>{
      el.oninput=()=>{
        digits[i]=Number(el.value)
        el.nextElementSibling.textContent=el.value
        screen.textContent=digits.join('')
        effect('dial')
      }
    })
    on('lock',()=>answer(digits.slice()))
  }

  const controls = {timers,radar,pairs,signal,switches,safe,route,wires,punch,radio}
  function mount(t,answer,inspect,showProp) {
    const box = $('.tick-controls')
    const id=t.modules[t.stage]
    if (TickGame.kits[id]) return TickGame.kits[id].mount(box,t,answer)
    if (!Object.hasOwn(controls,id)) return TickInstruments.mount(id,box,t,answer)
    return controls[id](box,t,answer,inspect,showProp)
  }
  // Samma knappsats för strömavbrottets sifferpar och radions fyrsiffriga kod.
  function keypad(box,send,signal,{event,places,submit,display}){
    box.innerHTML=`${display}
      <div class="live-keypad">${[1,2,3,4,5,6,7,8,9,'del',0,'ok'].map(d=>
        btn('digit'+d,d==='del'?'⌫':d==='ok'?submit:d,d==='ok'?'primary':'',d==='del'?'aria-label="Radera en siffra"':'')).join('')}</div>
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
        if(!button('digitok').disabled) send({event,digits,attempt})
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
        attempt?(event==='transmit'?'Fel kod. Lyssna igen.':'Fel kod. Kontrollera ordningen och försök igen.'):''
      paint()
    }
  }

  return {mount,showCut,snips,colorNames,keypad}
})()
