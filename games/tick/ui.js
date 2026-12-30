// TICK! visar endast lagets läge på TV:n. Varje kontroll byggs från den egna mobilens vy.
const TickUI = (() => {
  const logo = `<span class="tick-logo" role="img" aria-label="TICK!">
    <svg viewBox="0 0 371 106" aria-hidden="true">
      <defs><linearGradient id="steel" x2="0" y2="100%">
        <stop stop-color="#fffdf3"/><stop offset=".46" stop-color="#f8e9d3"/>
        <stop offset="1" stop-color="#c5b59d"/>
      </linearGradient></defs>
      <g fill="url(#steel)">
        <path d="M1 3H78V26H54V103H25V26H1ZM88 3H116V103H88Z"/>
        <path d="M144 3H199L215 19V41H186V27H155V79H186V65H215V87L199 103H144L127 86V20Z"/>
        <path d="M227 3H256V42L283 3H316L281 51L318 103H283L256 64V103H227Z"/>
        <path fill="#ff7036" d="M331 3H367L362 68H336ZM335 77H363V103H335Z"/>
      </g>
    </svg>
  </span>`
  const looks = {verkstad:'Verkstaden',valv:'Valvet'}
  const lookKey = 'soffspel:tick:miljo'
  const initial = location.hash.split('-')[1] || RoomClient.read(lookKey)
  let look = Object.hasOwn(looks,initial) ? initial : 'verkstad'
  function chooseLook() {
    return '<div class="tick-looks" role="group" aria-label="Välj miljö på TV:n">'+
      Object.entries(looks).map(([id,label])=>
        `<button type="button" data-look-id="${id}" aria-pressed="${look===id}">${label}</button>`).join('')+'</div>'
  }
  function theme() {
    document.body.dataset.look = look
    $('meta[name="theme-color"]').content = '#151619'
  }
  function applyLook() {
    theme()
    if (bomb) bomb.destroy()
    bomb = TickBomb.mount($('.tick-bomb'),look)
    if (snapshot) { previous = null; step() }
    else bomb.update(120,'playing',0)
    bindLooks()
  }
  function bindLooks() {
    document.querySelectorAll('[data-look-id]').forEach(b=>{
      b.setAttribute('aria-pressed',look===b.dataset.lookId)
      b.onclick = () => {
        look = b.dataset.lookId
        RoomClient.save(lookKey,look)
        if (document.body.dataset.view==='tick-home' && !isFile)
          history.replaceState(null,'',location.pathname+'#tick-'+look)
        if (modal.open) modal.close()
        applyLook()
      }
    })
  }
  const icon = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="14" r="7.5"/><path d="m8 10-2 2m7-5 2-3 3 2-2 3m1-4 3-2m0 4 2 1m-6-6V1"/></svg>'
  const stages = ['Tidsbomber','Bombradar','Dubbelgångare']
  const time = s => [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
  function help() {
    dialog('Så spelar ni TICK!',`<ol class="guide">
    <li><b>Läs din fråga högt</b> för den som står vid frågan. Bara den personen har rätt bild. Du väljer svaret på din mobil.</li>
    <li><b>Hjälp en kompis</b> med din egen bild. Leta efter en tid, en riktning eller två likadana märken. Din bild ligger kvar när du har svarat.</li>
    <li><b>Öppna alla tre lås</b> på två minuter. Alla behövs på varje lås. Ett fel kostar laget fem sekunder.</li>
  </ol>${bomb?chooseLook():''}`)
    if (bomb) bindLooks()
  }
  let bomb, interval, audio, previous, deadline, retryAt, snapshot, panelKey

  function stop() {
    clearInterval(interval)
    bomb?.destroy()
    bomb = previous = snapshot = panelKey = null
    delete document.body.dataset.look
    if (audio) audio.close().catch(()=>{})
    audio = null
    delete main.dataset.status
    delete main.dataset.stage
    main.classList.remove('urgent')
  }
  function soundButton() {
    return btn('sound',Art.icon('wait')+'Tickljud av','tick-audio','aria-pressed="false"')
  }
  function mount() {
    applyLook()
    on('sound',async () => {
      const b = button('sound')
      if (audio) {
        audio.close().catch(()=>{})
        audio = null
      } else {
        try {
          audio = new AudioContext()
          await audio.resume()
        } catch { audio = null; error('Ljud kunde inte starta.') }
      }
      b.setAttribute('aria-pressed',!!audio)
      b.innerHTML = Art.icon('wait') + (audio?'Tickljud på':'Tickljud av')
    })
  }
  // Ett kort mekaniskt klick vid varje helt sekundbyte. Inget ljud utan ett aktivt val.
  function clickSound(fast) {
    if (!audio || document.hidden) return
    const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain()
    osc.frequency.setValueAtTime(fast?1750:1200,t)
    osc.frequency.exponentialRampToValueAtTime(190,t+.036)
    gain.gain.setValueAtTime(.09,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.045)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t+.05)
  }
  function landing(remote) {
    page('tick-home',`<section class="tick-intro">
      <div class="tick-pitch">
        <div class="tick-cap">2–8 spelare · 2 min</div>
        <h1>${logo}</h1>
        <p>En bomb. Tre lås. Du har frågan. En kompis har bilden.</p>
        ${remote?'<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet</button></form>':btn('host',Art.icon('tv')+'Skapa TV-rum','primary big')}
        ${btn('practice',Art.icon('group')+'Prova själv','tick-demo-link')}
        ${chooseLook()}
      </div>
      <div class="tick-bomb"></div>
    </section>`)
    on('practice',practice)
    mount()
    bomb.update(120,'playing',0)
  }

  function progress(t) {
    return stages.map((label,j) => {
      const done = t.stage>j || t.status==='won'
      return `<li class="${done?'opened':t.stage===j?'current':''}"><b>${done?Art.icon('tick'):j+1}</b>${label}</li>`
    }).join('')
  }
  function results(t) {
    const won = t.status==='won'
    return `<div class="tick-result" role="status">
      <div class="tick-cap">${won?'3 av 3 lås öppna':t.stage+' av 3 lås öppna'}</div>
      <h2>${won?'Desarmerad!':'Tiden är ute!'}</h2>
      <p>${won?time(Math.ceil(t.remainingMs/1000))+' kvar · ':''}${t.mistakes} fel</p>
    </div>`
  }
  function team(s) {
    const {tick:t} = s
    return `<div class="tick-cap">${t.ready.length} av ${s.names.length} klara</div>
      <ul class="tick-team">${s.names.map((name,i)=>{
        const ready = t.ready.includes(i), away = !s.online[i]
        return `<li class="${ready?'ok':away?'pause':''}">${Art.avatar(s.avatars[i])}
          <b>${esc(name)}</b>${Art.icon(ready?'tick':away?'wifi':'wait')}
          <span class="tick-sr">${ready?'Klar':away?'Pausad':'Spelar'}</span></li>`
      }).join('')}</ul>`
  }
  function television(s) {
    const t = s.tick, playing = t.status==='playing'
    if (!bomb) {
      page('tick-tv',`<section class="tick-stage">
        <div class="tick-left">${logo}<ol class="tick-steps"></ol>${soundButton()}</div>
        <div class="tick-bomb"></div>
        <div class="tick-right"></div>
        <div class="tick-bottom"></div>
      </section>`)
      mount()
    }
    const key = JSON.stringify([t.stage,t.status,t.ready,t.mistakes,s.online])
    if (key===panelKey) return
    panelKey = key
    $('.tick-steps').innerHTML = progress(t)
    $('.tick-right').innerHTML = playing ? team(s) : results(t)+btn('backLobby','Till lobbyn','primary')
    on('backLobby',()=>request('reset'))
    $('.tick-bottom').innerHTML = playing ? `<b>${['Läs upp frågan. Kompisen har tiderna.','Fråga var på radarn bomben finns.','Hitta paret. Markera båda platserna.'][t.stage]}</b>
       <span>${t.mistakes?'−'+5*t.mistakes+' s för fel svar':'Fel svar kostar 5 sekunder'}</span>` : ''
    exit(playing?'Till lobbyn':'',()=>dialog('Avbryt rundan?',
      '<p>Klockan stannar och alla behåller sina platser.</p>','Till lobbyn',()=>request('reset')))
  }

  function controls(t, answer) {
    const box = $('.tick-controls')
    const {letters,directions,positions,gauge} = TickPanels
    if (t.stage===0) {
      box.innerHTML = `<div class="tick-choices">${letters.map((letter,i)=>btn('symbol'+i,
        letter,t.lastWrong===i?'wrong':'',`aria-label="Bomb ${letter}"`)).join('')}</div>`
      for (let i=0;i<4;i++) on('symbol'+i,()=>answer(i))
    } else if (t.stage===1) {
      let direction = t.lastWrong ?? 0
      box.innerHTML = `<div class="tick-dial">
        ${btn('ccw',Art.icon('undo'),'','aria-label="Vrid moturs"')}
        <div id="compass" aria-live="polite"></div>
        ${btn('cw',Art.icon('redo'),'','aria-label="Vrid medurs"')}
      </div>${btn('lock','Lås riktning','primary')}`
      const turn = step => {
        direction = (direction+step+4)%4
        $('#compass').innerHTML = gauge(direction)+directions[direction]
      }
      turn(0)
      on('ccw',()=>turn(-1))
      on('cw',()=>turn(1))
      on('lock',()=>answer(direction))
    } else {
      box.innerHTML = `<div class="tick-lamps">${positions.map((label,i)=>btn('lamp'+i,
        '<i></i>','',`aria-label="${label}" aria-pressed="false"`)).join('')}</div>
        ${btn('lock','Välj två platser','primary','disabled')}`
      const lit = new Set()
      let choice
      for (let i=0;i<4;i++) on('lamp'+i,()=>{
        if (lit.has(i)) lit.delete(i)
        else {
          if (lit.size>=2) lit.delete(lit.values().next().value)
          lit.add(i)
        }
        for (let j=0;j<4;j++) button('lamp'+j).setAttribute('aria-pressed',lit.has(j))
        choice = TickGame.pairs.indexOf(Array.from(lit).sort().join(''))
        button('lock').disabled = choice===-1
        button('lock').textContent = choice===-1?'Välj två platser':'Lås paret'
      })
      on('lock',()=>answer(choice))
    }
  }

  function panel(s, send, hint) {
    const t = s.tick, done = t.ready.includes(s.i)
    // Behåll vriden kompass och valda lampor när bara tid eller andra spelares svar ändras.
    const key = [t.status,t.stage,t.attempt,done,t.question,t.clue].join('/')
    if (key===panelKey) return
    panelKey = key
    const area = $('.tick-panel')
    if (t.status!=='playing') {
      area.innerHTML = results(t)+(hint?btn('retry','Prova igen','primary'):'<p>Värden tar er till lobbyn.</p>')
      on('retry',practice)
      return
    }
    const name = i => Art.avatar(s.avatars[i])+'<strong>'+esc(s.names[i])+'</strong>'
    if (!Array.isArray(t.clue)) {
      area.innerHTML = '<p>TV:n kör en äldre version av TICK! Ladda om TV-fliken och starta om rundan.</p>'
      return
    }
    const picture = hint ? hint.clue : t.clue
    area.innerHTML = `<div class="tick-top"><b>${t.stage+1}/3 · ${stages[t.stage]}</b><span role="timer">${time(Math.ceil(t.remainingMs/1000))}</span></div>
      <div class="tick-clue">
        <div class="tick-who">${hint?'Bild från':'Hjälp'} ${name(t.target)}</div>
        ${TickPanels.picture(t.stage,picture)}
      </div>
      <div class="tick-own">
        ${done?`<div class="tick-check" role="status">${Art.icon('tick')}Rätt!</div><p>Hjälp ${esc(s.names[t.target])} med bilden ovan.</p>`:
          `${hint?'':`<div class="tick-who">Fråga ${name(t.source)}</div>`}
          <p class="tick-question">${esc(t.question)}</p>
          <div class="tick-controls"></div>
          ${t.lastWrong===null?'':'<div role="status" class="tick-feedback miss">Fel · −5 s. Försök igen!</div>'}`}
      </div>`
    if (!done) controls(t,choice=>{
      if (performance.now()>=retryAt && performance.now()<deadline) send({choice,attempt:t.attempt})
    })
  }
  function step() {
    const t = snapshot
    if (!t) return
    const seconds = Math.max(0,Math.ceil((t.status==='playing'?deadline-performance.now():t.remainingMs)/1000))
    const box = $('.tick-controls')
    if (box) box.inert = performance.now()<retryAt || !seconds
    if (previous===seconds) return
    if (previous && seconds>0 && seconds<previous && t.status==='playing') clickSound(seconds<=15)
    previous = seconds
    const timer = $('.tick-top [role=timer]')
    if (timer) timer.textContent = time(seconds)
    main.classList.toggle('urgent',seconds<=15 && t.status==='playing')
    bomb?.update(seconds,t.status,t.status==='won'?1:t.stage/3)
  }
  function sync(t) {
    const now = performance.now()
    const changed = t.status!==snapshot?.status || t.stage!==snapshot?.stage
    deadline = now+t.remainingMs
    retryAt = now+(t.retryMs||0)
    snapshot = t
    if (changed) previous = null
    main.dataset.status = t.status
    main.dataset.stage = t.stage
    step()
  }
  function render(s) {
    const started = !snapshot
    if (s.i<0) television(s)
    else {
      if (started) {
        page('tick-phone','<section class="tick-panel"></section>')
        theme()
        exit('')
      }
      $('#roomcode').textContent = s.names[s.i]
      panel(s, value=>request('tick',value))
    }
    if (started) interval = setInterval(step,100)
    sync(s.tick)
  }

  function practice() {
    page('tick-demo',`<section class="tick-practice">
      <div class="tick-coach">${logo}<div class="tick-bomb"></div>${soundButton()}</div>
      <div><div class="tick-cap">Övning · Lo spelar med dig</div><section class="tick-panel"></section></div>
    </section>`)
    exit('Till start',()=>{ exit(''); home() })
    mount()
    const g = TickGame.start(2)
    function refresh() {
      const t = TickGame.view(g,0), partner = TickGame.view(g,1)
      if (t.status==='playing' && !t.ready.includes(1))
        TickGame.answer(g,1,{choice:TickGame.solve(t.stage,partner.question,t.clue),attempt:0})
      panel({tick:t,names:['Du','Lo'],avatars:[0,1],i:0},value=>{
        TickGame.answer(g,0,value)
        refresh()
      },partner)
      sync(t)
    }
    refresh()
    interval = setInterval(()=>{ if (TickGame.expire(g)) refresh(); else step() },100)
  }
  return {home:landing,render,help,icon,stop,theme}
})()
