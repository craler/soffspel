'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog'), quit = $('#exit')
const {icon, avatar} = Art
const code = /^#\d{6}$/.test(location.hash) ? location.hash.slice(1) : ''
const isFile = location.protocol === 'file:'
const published = !!$('meta[name="public-rooms"]')
const isHost = published || ['127.0.0.1','localhost'].includes(location.hostname)
const draftKey = 'soffspel:ritstafetten:utkast:' + code
let local, stamp, version
const hasTick = typeof TickUI !== 'undefined'
let tickSelected = hasTick && /^#tick(?:-verkstad|-valv)?$/.test(location.hash)
let privateWifi = false
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn = (id,label,cls='',attrs='') =>
  `<button type="button" class="${cls}" data-id="${id}" ${attrs}>${label}</button>`
const button = id => main.querySelector('[data-id="' + id + '"]')
const on = (id,fn) => { if (button(id)) button(id).onclick = fn }
const error = message => { $('#error').textContent = message }
const forward = text => text + icon('arrow')
const count = (step,turns) => `<div class="eyebrow">Steg ${step+1} av ${turns}</div>`
const formatted = digits => digits.slice(0,3) + ' ' + digits.slice(3)
const subheading = label => `<div class="eyebrow">${label}</div>`

$('.brand').innerHTML = Art.logo
$('#help').innerHTML = icon('help') + '<span>Så spelar ni</span>'
$('#help').onclick = () => tickSelected ? TickUI.help() : dialog('Så spelar ni', `
  <ol class="guide">
    <li><b>Rita</b> ditt hemliga uppdrag utan bokstäver. Alla spelar samtidigt på varsin mobil.</li>
    <li><b>Gissa</b> vad någon annan har ritat. Nästa person ritar din gissning.</li>
    <li><b>Titta på TV:n</b> när alla är klara. Värden visar hur varje bildkedja förändrats.</li>
  </ol><p>Delar ni en skärm? Skicka runt den utan att tjuvkika.</p>`)
function fullscreenButton() {
  const full = $('#full')
  full.hidden = !document.fullscreenEnabled
  full.ariaLabel = document.fullscreenElement ? 'Lämna helskärm' : 'Helskärm'
  full.title = full.ariaLabel
  full.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
}
modal.onclose = () => { if (!modal.open) modal.replaceChildren() }
fullscreenButton()
document.addEventListener('fullscreenchange', fullscreenButton)
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { error('Webbläsaren kunde inte visa helskärm.') }
}

function dialog(title, text, label, action) {
  modal.innerHTML = `<h2 id="modal-heading">${title}</h2>${text}
    <div class="row"><button id="cancel" class="${action?'':'primary'}" autofocus>${action?'Avbryt':'Jag förstår'}</button>
    ${action?'<button id="confirm" class="primary">'+label+'</button>':''}</div>`
  $('#cancel').onclick = () => modal.close()
  if (action) $('#confirm').onclick = () => { modal.close(); action() }
  modal.showModal()
}
function page(name, html) {
  if (hasTick) TickUI.stop()
  $('#joinCode').hidden = !published || !['home','tick-home'].includes(name)
  $('#games').hidden = true
  document.title = (name.startsWith('tick') ? 'TICK!' : name === 'home' ? 'Ritstafetten' : 'Spelrum') + ' · Soffspel'
  $('meta[name="theme-color"]').content = '#fff0d5'
  if (modal.open && modal.querySelector('.contribution')) modal.close()
  if (local || name==='select') $('#storage').hidden = $('#network').hidden = true
  error('')
  document.body.dataset.view = name
  main.innerHTML = html
  window.scrollTo(0,0)
}
function exit(label, fn) {
  quit.hidden = !label
  quit.innerHTML = icon('exit') + (label || '')
  quit.onclick = fn
}
function homeLink() {
  if (location.hash) location.replace(location.href.split('#')[0])
  else location.reload()
}
window.addEventListener('hashchange', () => location.reload())

function pickGame(refresh) {
  if (!hasTick) return
  const menu = $('#games')
  menu.hidden = false
  menu.innerHTML = btn('relayGame',icon('pencil')+'Ritstafetten','','aria-pressed="'+!tickSelected+'"') +
    btn('tickGame',TickUI.icon+'TICK!','','aria-pressed="'+tickSelected+'"')
  menu.querySelectorAll('button').forEach((el,i) => el.onclick = () => {
    if (tickSelected === !!i) return
    const keyboard = el.matches(':focus-visible')
    tickSelected = !!i
    if (['home','tick-home'].includes(document.body.dataset.view) && !isFile)
      history.replaceState(null,'',location.pathname+(tickSelected?'#tick':''))
    refresh()
    if (keyboard) menu.children[i].focus()
  })
}
function hostRoom() {
  if (isFile) dialog('Spela med mobiler','<p>Dubbelklicka på <b>Starta.command</b> i mappen Soffspel på din Mac. Anslut mobilerna till samma wifi.</p>')
  else request('create')
}
function enterRoom() {
  $('#enter').onsubmit = event => {
    event.preventDefault()
    location.hash = $('#digits').value
  }
}
$('#joinCode').onclick = () => {
  dialog('Ange rumskod', '<form id="enter"><label for="digits">Sex siffror från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet</button></form>')
  $('#cancel').textContent = 'Avbryt'
  $('#digits').focus()
  enterRoom()
}
function home() {
  const remote = !isHost && !isFile
  if (tickSelected) {
    TickUI.home(remote)
    if (remote) enterRoom()
    else on('host',hostRoom)
    pickGame(home)
    return
  }
  page('home', `<div class="welcome">
    <div class="intro">
      <div class="meta">${icon('group')}3–8 spelare <i></i> ${icon('phone')}En mobil var</div>
      <h1>Ritstafetten${Art.wordmark}</h1>
      <p>Rita ett hemligt uppdrag. Gissa vad kompisen ritat. Se hur allt spårar ur!</p>
      ${remote ? '<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet'+icon('arrow')+'</button></form>' :
        btn('host',icon('tv') + forward('Skapa TV-rum'),'primary big')}
      <div class="alternatives">${btn('pass',icon('group')+'Dela en skärm')}${btn('solo',icon('pencil')+'Prova själv')}</div>
    </div>
    ${hasTick ? '<img class="hero paper-art" width="1200" height="1000" src="games/ritstafetten/stafett.png" alt="En fisk blir en val som blir en ubåt">' : Art.hero}
  </div>`)
  pickGame(home)
  on('host',hostRoom)
  if (remote) enterRoom()
  on('solo', () => startLocal(1))
  on('pass', () => {
    exit('Till start',homeLink)
    page('select', `<section class="sheet">
      ${subheading('Dela en skärm')}<h2>Hur många är ni?</h2>
      <p>Skicka runt skärmen. Tjuvkika inte!</p>
      <div class="numbers">${[3,4,5,6,7,8].map(n => btn(n,avatar(n-1)+n)).join('')}</div>
    </section>`)
    for (let n=3; n<=8; n++) on(n,() => startLocal(n))
  })
}
function join() {
  exit('Till start',homeLink)
  page('join', `<section class="sheet">
    <div class="cast">${avatar(1)}${avatar(0)}${avatar(3)}</div>
    ${subheading('Rum ' + formatted(code))}
    <h2>Vad heter du?</h2>
    ${published?'<p>Använd ett smeknamn. De andra i rummet ser det du skickar.</p>':''}
    <form><input required maxlength="16" autocomplete="off" placeholder="Smeknamn" aria-label="Smeknamn" value="${esc(client.pendingName())}">
      <button class="primary">${forward('Hoppa in!')}</button></form>
  </section>`)
  $('form').onsubmit = e => {
    e.preventDefault()
    const name = $('input').value.trim()
    if (name) request('join',name)
    else error('Skriv ett smeknamn.')
  }
}

function startLocal(n) {
  exit('Avsluta',() => dialog('Avsluta spelet?','<p>Bilder och gissningar raderas.</p>','Avsluta',homeLink))
  local = {g:Relay.start(n),names:Array.from({length:n},(_,i) => n===1?'Du':'Spelare '+(i+1))}
  pass()
}
function pass() {
  const {g,names} = local, i = g.ready.length
  if (g.step === g.turns) return gallery(Relay.reveal(g),names,names.map((_,j)=>j))
  const play = () => work(Relay.task(g,i),g.step,g.turns,value => {
    try { Relay.send(g,i,value); pass() } catch (e) { error(e.message) }
  })
  if (names.length === 1) return play()
  page('pass', `<section class="sheet">${avatar(i)}${count(g.step,g.turns)}
    <h2>Ge skärmen till ${names[i]}</h2>${btn('go',forward('Jag är redo!'),'primary')}</section>`)
  on('go',play)
}

function work({draw,item}, step, turns, send) {
  const draft = local ? null : RoomClient.read(draftKey)
  const saved = draft?.version === version ? draft?.value : null
  const store = value => {
    if (!local && !RoomClient.save(draftKey, value ? {version,value} : null)) {
      error('Utkastet kan inte sparas. Håll fliken öppen.')
    }
  }
  const heading = `<div class="task-head">${count(step,turns)}${draw?'<span>Rita utan bokstäver</span>':''}</div>`
  if (!draw) {
    page('guess', `<section class="task">${heading}
      <h2>Vad föreställer bilden?</h2>
      <img class="sketch" src="${esc(item.image)}" alt="Teckning från förra steget">
      <form><input aria-label="Din gissning" maxlength="60" required autocomplete="off" placeholder="Jag tror att det är …" value="${esc(saved || '')}">
        <button class="primary">${forward('Skicka gissning')}</button></form>
    </section>`)
    const input = $('input')
    input.oninput = () => store(input.value)
    $('form').onsubmit = e => {
      e.preventDefault()
      if (input.value.trim()) send(input.value)
      else error('Skriv en gissning.')
    }
    return
  }

  const colors = [
    ['#231c45','Svart'], ['#ee345b','Röd'], ['#ffb328','Gul'],
    ['#0caa77','Grön'], ['#4266ef','Blå'], ['#a14ada','Lila']
  ]
  const tool = (id,name,key=id) => btn(id,icon(key),'tool',`title="${name}" aria-label="${name}"`)
  page('draw', `<section class="task">${heading}
    <h2 class="${item.text.length>38?'long':''}">${esc(item.text)}</h2>
    <canvas class="sketch" width="720" height="480" aria-label="Rityta"></canvas>
    <div class="toolbox">
      <div class="colors" role="group" aria-label="Färg">
        ${colors.map(([color,name],i) =>
          `<button data-pen="${i}" title="${name}" aria-label="${name}" aria-pressed="${i===0}" style="--ink:${color}">${icon('tick')}</button>`).join('')}
      </div>
      <div class="tools" role="group" aria-label="Ritverktyg">
        ${tool('undo','Ångra')}${tool('redo','Gör om')}${btn('size','','tool')}${tool('erase','Sudd')}${tool('clear','Rensa bilden')}
      </div>
      ${btn('send',forward('Skicka bild'),'primary')}
    </div>
  </section>`)

  const canvas = $('canvas')
  const drawing = Drawing.create(canvas, () => {
    if (!canvas.isConnected) return
    update()
    if (local) return
    try { store(drawing.isEmpty() ? null : drawing.toPNG()) }
    catch (e) { error(e.message) }
  })
  function update() {
    button('undo').disabled = !drawing.canUndo()
    button('redo').disabled = !drawing.canRedo()
    button('clear').disabled = button('send').disabled = drawing.isEmpty()
  }
  function select(index, eraser=false) {
    color = index
    drawing.setColor(colors[color][0])
    drawing.setEraser(eraser)
    pens.forEach((b,i) => b.setAttribute('aria-pressed',!eraser && color===i))
    button('erase').setAttribute('aria-pressed',eraser)
    canvas.classList.toggle('erasing',eraser)
  }
  const pens = main.querySelectorAll('[data-pen]')
  let color = 0, size = 0
  pens.forEach((b,i) => b.onclick = () => select(i))
  on('erase',() => select(color,button('erase').getAttribute('aria-pressed') !== 'true'))
  const sizes = [[8,'Tunn'],[18,'Mellan'],[32,'Tjock']]
  function setSize(i) {
    size = i
    const [width,name] = sizes[i]
    drawing.setSize(width)
    const b = button('size')
    b.title = b.ariaLabel = 'Byt tjocklek · ' + name
    b.innerHTML = `<span style="width:${width/2+4}px"></span><small>${name}</small>`
  }
  setSize(0)
  select(0)
  update()
  on('size',() => setSize((size+1)%sizes.length))
  on('undo',drawing.undo)
  on('redo',drawing.redo)
  on('clear',() => dialog('Rensa bilden?','<p>Du kan få tillbaka bilden med Ångra.</p>','Rensa',drawing.clear))
  on('send',() => {
    try { send(drawing.toPNG()) } catch (e) { error(e.message) }
  })
  if (saved) drawing.restore(saved).catch(e => { if (canvas.isConnected) error(e.message) })
}

let overview = false
function gallery(s, names, figures) {
  const turns = Math.max(3,names.length), complete = s.stage === turns
  const all = overview && complete
  const columns = turns === 8 ? 3 : Math.ceil((turns+1)/2)
  const next = s.last ? (local?'Spela igen':'Till lobbyn') : complete?'Nästa kedja':'Visa nästa'
  function card(x,j) {
    const title = j ? avatar(figures[x.i]) + esc(names[x.i]) +
      (x.skip?' stod över':x.image?' ritade':' gissade') : icon('cards')+'Uppdraget'
    const content = x.skip ? icon('wait') + 'Överhoppat' : x.image
      ? '<img alt="Teckning av '+esc(names[x.i])+'" src="'+esc(x.image)+'">' : esc(x.text)
    return btn('card'+j, `<span class="byline">${title}</span>
      <span class="contribution ${x.skip?'skipped':''}">${content}</span>`,
      'gallery-card ' + (j===s.stage?'latest':'') + (j===0?' prompt':''))
  }
  const first = all ? 0 : Math.max(0,s.stage-1)
  const cards = s.items.slice(first).map((x,i) => card(x,first+i)).join('')
  page('gallery', `<div class="reveal">
    <div class="split">
      <h2>Bildkedja ${s.index+1} av ${names.length}</h2>
      ${subheading(s.stage?'Steg '+s.stage+' av '+turns:'Start')}
    </div>
    <div class="gallery ${all?'overview':s.stage?'pair':'single'}" style="--columns:${columns};--rows:${turns===8?3:2}">${cards}</div>
    <div class="controls">
      ${btn('prev',icon('back')+'<span>Bakåt</span>','','aria-label="Bakåt" '+(s.index||s.stage?'':'disabled'))}
      ${btn('all',icon('cards')+(all?'Visa paret':'Hela kedjan'),'quiet')}
      ${btn('next',forward(next),'primary',s.last?'data-end':'')}
    </div>
  </div>`)
  for (let j=first; j<=s.stage; j++) on('card'+j,() => {
    const card = button('card'+j)
    dialog(card.querySelector('.byline').innerHTML,card.querySelector('.contribution').outerHTML)
  })
  on('all',() => {
    overview = !all
    if (complete) return gallery(s,names,figures)
    if (!local) return request('revealChain')
    local.g.page += turns-s.stage
    pass()
  })
  for (const id of ['next','prev']) on(id,() => {
    overview = false
    const end = s.last && id==='next'
    if (!local) return request(end?'reset':id)
    if (end) return startLocal(names.length)
    local.g.page += id==='next'?1:-1
    pass()
  })
}
document.addEventListener('keydown', e => {
  if (modal.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey || document.body.dataset.view!=='gallery') return
  const action = {ArrowLeft:'prev',ArrowRight:'next'}[e.key]
  if (action) {
    e.preventDefault()
    // Piltangenter bläddrar men får aldrig radera en färdig omgång.
    if (!button(action).hasAttribute('data-end')) button(action).click()
  }
})

function people(s, slots=false) {
  const rows = s.names.map((name,j) => {
    const done = s.ready?.includes(j)
    const away = !s.online[j]
    const status = done ? icon('tick')+'Klar' : away ? icon('wifi')+'Pausad' : s.ready ? icon('wait')+'Spelar' : ''
    return `<li class="person ${done?'done':away?'away':''}">
      ${avatar(s.avatars[j])}
      <div><b>${esc(name)}</b>${status?'<span class="status">'+status+'</span>':''}</div>
      ${slots?btn('drop'+j,icon('x'),'quiet','aria-label="Ta bort '+esc(name)+'"'):''}
    </li>`
  })
  if (slots) for (let j=rows.length; j<8; j++) {
    rows.push('<li class="person empty">'+icon('group')+'Ledig plats</li>')
  }
  const compact = s.i >= 0 && s.names.some(name => name.length > 10)
  return '<ul class="people'+(compact?' compact':'')+'">'+rows.join('')+'</ul>'
}
function lobby(data) {
  const {state:s,code,privateAddress} = data
  const address = privateWifi && privateAddress || data.address
  overview = false
  if (s.i >= 0) {
    page('joined', `<section class="sheet">
      ${avatar(s.avatars[s.i])}${subheading('Du är med!')}<h2>Hej ${esc(s.names[s.i])}!</h2>
      <p>Värden startar på TV:n.</p>
      ${people(s)}</section>`)
    return
  }

  const loopback = !published && address.includes('127.0.0.1')
  const link = address + '/#' + code
  const n = s.names.length
  const min = tickSelected ? 2 : 3
  page('lobby', `<div class="lobby">
    <section class="invite">
      <h2>${loopback?'Prova på datorn':'Skanna med mobilen'}</h2>
      <div id="qr" role="img" aria-label="QR-kod till rummet"></div>
      ${privateAddress ? '<div class="net-picker" role="group" aria-label="Nät för QR-kod">'+
        btn('wifi','Wifi','','aria-pressed="'+!privateWifi+'"')+btn('private','Tailscale','','aria-pressed="'+privateWifi+'"')+'</div>' : ''}
      ${published?'<p>Eller öppna adressen och ange koden</p>':loopback?'<p>Endast denna dator. För mobilspel, kör Starta.command på wifi.</p>':privateWifi?'<p>Öppna med Tailscale på</p>':'<p>Samma wifi som TV-datorn</p>'}
      <div class="address">${loopback?'<a target="_blank" rel="noopener" href="'+esc(link)+'">'+esc(link)+'</a>':esc(address)}</div>
      <div class="digits">Kod <b>${formatted(code)}</b></div>
    </section>
    <section class="roster">
      <div class="split"><h2>Vilka är med?</h2>${subheading(n+' av 8')}</div>
      ${people(s,true)}
      <div class="start">
        <p>${n<min?'Väntar på '+(min-n)+' till':s.online.includes(false)?'Pausade spelare är kvar i rundan.':tickSelected?'Tre lås på två minuter.':'Alla får ett hemligt uppdrag.'}</p>
        ${btn('start',forward(tickSelected?'Starta TICK!':'Börja rita!'),'primary',n<min?'disabled':'')}
      </div>
    </section>
  </div>`)
  const qr = qrcode(0,'M')
  if (tickSelected) TickUI.theme()
  qr.addData(link)
  qr.make()
  $('#qr').innerHTML = qr.createSvgTag(8,32)
  pickGame(() => lobby(data))
  on('wifi',() => { privateWifi = false; lobby(data) })
  on('private',() => { privateWifi = true; lobby(data) })
  on('start',() => request('start',tickSelected?'tick':undefined))
  s.names.forEach((name,j) => on('drop'+j,() =>
    dialog('Ta bort '+esc(name)+'?','<p>Platsen blir ledig och spelaren behöver ansluta igen.</p>','Ta bort',() => request('remove',j))))
}

function waiting(s) {
  const host = s.i < 0, ready = s.ready.length, total = s.names.length
  page('waiting', `<section class="waiting">
    ${host?'':avatar(s.avatars[s.i])}
    ${count(s.step,s.turns)}
    <h2>${host?(s.step===0?'Pennorna fram!':'Stafetten går vidare!'):'Skickat!'}</h2>
    <div class="progress">
      <progress aria-label="Antal klara" value="${ready}" max="${total}"></progress>
      <b>${ready} av ${total} klara</b>
    </div>
    ${people(s)}
    ${host?btn('skip',forward('Gå vidare ändå')):'<p>Nästa steg börjar när alla är klara.</p>'}
  </section>`)
  on('skip',() => dialog('Gå vidare ändå?',
    '<p>De som inte skickat står över det här steget. Deras uppdrag går vidare.</p>',
    'Gå vidare',() => request('skip')))
}

function render(data) {
  const {state:s} = data
  const host = s.i < 0
  // Rita aldrig om ett påbörjat uppdrag för att någon annan svarar eller
  // pausar sin mobil. Ett byte av steg ska däremot alltid byta uppdrag.
  const next = s.show && !host ? 'watch' : JSON.stringify([
    s.version, !!s.task, ...(s.task || s.show ? [] : [s.ready,s.online])
  ])
  if (next === stamp && !s.tick) return
  stamp = next
  if (modal.open && version !== s.version && $('#confirm')) modal.close()
  version = s.version
  const draft = RoomClient.read(draftKey)
  if (draft && (!s.task || draft.version!==version)) RoomClient.save(draftKey,null)
  document.body.dataset.device = host?'tv':'phone'
  $('#roomcode').textContent = 'Rum ' + formatted(data.code)
  if (s.tick) {
    tickSelected = true
    return TickUI.render(s)
  }
  if (!s.ready && !s.show) {
    if (!host) tickSelected = false
    if (host) exit('Stäng rummet',() => dialog('Stäng rummet?','<p>Alla spelare kopplas från.</p>','Stäng rummet',() => request('close')))
    else exit('Lämna',() => dialog('Lämna rummet?','<p>Din plats blir ledig.</p>','Lämna',() => request('leave')))
    return lobby(data)
  }
  tickSelected = false
  exit(host?'Till lobbyn':'',() => dialog('Till lobbyn?',
    '<p>Bilder och gissningar raderas. Alla behåller sina platser.</p>','Till lobbyn',() => request('reset')))
  if (s.show) {
    if (host) return gallery(s.show,s.names,s.avatars)
    return page('watch', `<section class="sheet">
      ${icon('tv')}<h2>Upp med blicken!</h2><p>Nu visas alla bildkedjor på TV:n.</p>
    </section>`)
  }
  if (s.task) return work(s.task,s.step,s.turns,v => request('send',v))
  waiting(s)
}

const client = RoomClient.create({
  code, view:render, error,
  send:typeof PeerRoom==='undefined'?undefined:PeerRoom.send,
  storage(ok) { $('#storage').hidden = ok && (typeof PeerRoom==='undefined'||PeerRoom.persistent) },
  network(lost) {
    $('#network').hidden = !lost
    if (lost) $('#network').textContent = 'Ingen kontakt. Kontrollera wifi.'
  },
  busy(active) {
    main.inert = $('header').inert = active
    main.setAttribute('aria-busy', active)
  },
  end(reason) {
    RoomClient.save(draftKey,null)
    $('#storage').hidden = true
    if (!reason) return homeLink()
    modal.close()
    exit('')
    $('#roomcode').textContent = ''
    page('gone', `<section class="sheet">${icon('wifi')}<h2>${esc(reason)}</h2>
      <p>${code?'Skanna den aktuella koden på TV:n.':'Skapa ett nytt rum på startsidan.'}</p>
      ${code && reason==='Platsen finns inte kvar'?btn('rejoin','Anslut igen','primary'):''}${btn('home','Till start')}</section>`)
    on('rejoin',() => location.reload())
    on('home',homeLink)
  }
})
const {request} = client
if (client.resume()) page('connecting','<h2>Återansluter …</h2>')
else if (code && !isFile) join()
else home()
const poll = () => { if (!document.hidden) request('poll') }
setInterval(poll,1100)
document.addEventListener('visibilitychange',poll)
window.addEventListener('online',poll)
