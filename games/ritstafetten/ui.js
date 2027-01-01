'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog'), quit = $('#exit')
const {icon, avatar} = Art
const code = /^#\d{6}$/.test(location.hash) ? location.hash.slice(1) : ''
const isFile = location.protocol === 'file:'
const published = !!$('meta[name="public-rooms"]')
const isHost = published || ['127.0.0.1','localhost'].includes(location.hostname)
const draftKey = 'soffspel:ritstafetten:utkast:' + code
let local, stamp, version, finishDrawing, autoSubmit, relayClock
const hasTick = typeof TickUI !== 'undefined'
let selected = hasTick && /^#tick(?:-verkstad|-valv|-sladdar|-kodlas(?:-[a-z]+)?|-explosion|-ovningar|-modeller|-stromavbrott|-samtal|-balans|-final|-par|-robotarm|-djupsokning|-fjadrar|-slussen|-radio(?:rum)?)?$/.test(location.hash) ? 'tick' :
  typeof KlurUI!=='undefined' && /^#klur(klubben)?$/.test(location.hash) ? 'klur' :
  typeof BluffUI!=='undefined' && /^#bluff(byran)?$/.test(location.hash) ? 'bluff' : 'relay'
let privateWifi = false
let relayOptions=Relay.settings()
const relayPoster='<img class="paper-art" width="1200" height="1000" src="games/ritstafetten/stafett.png" alt="En fisk blir en val som blir en ubåt">'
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
$('#help').onclick = () => selected==='bluff' ? BluffUI.help() : selected==='tick' ? TickUI.help() : selected==='klur' ? KlurUI.help() : dialog('Så spelar ni', `
  <ol class="guide">
    <li><b>Rita</b> ditt ord utan bokstäver. Du får rita hela saken eller delarna var för sig. Tryck på <b>Dela ordet</b> om du vill ha ett tips.</li>
    <li><b>Gissa</b> vad någon annan har ritat. Nästa person ritar din gissning.</li>
    <li><b>Titta på TV:n</b> när alla är klara. Värden visar hur varje bildkedja förändrats.</li>
  </ol><p>${document.body.dataset.view==='draw'
    ? 'Tryck på pricken för att byta tjocklek. Med Fyll kan du färglägga en sluten yta. Tryck på Fyll igen för att rita.'
    : document.body.dataset.view==='gallery'
      ? 'Tryck på ett kort för att förstora det. Spela upp visar ett kort i taget och pausar efter sista kedjan.'
      : 'Delar ni en skärm? Skicka runt den utan att tjuvkika.'}</p>`)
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
  finishDrawing?.()
  pausePlayback()
  modal.innerHTML = `<h2 id="modal-heading">${title}</h2>${text}
    <div class="row"><button id="cancel" class="${action?'':'primary'}" autofocus>${action?'Avbryt':'Jag förstår'}</button>
    ${action?'<button id="confirm" class="primary">'+label+'</button>':''}</div>`
  $('#cancel').onclick = () => modal.close()
  if (action) $('#confirm').onclick = () => { modal.close(); action() }
  modal.showModal()
}
function page(name, html) {
  if (hasTick) TickUI.stop()
  if (typeof KlurUI!=='undefined') KlurUI.stop()
  if (typeof BluffUI!=='undefined') BluffUI.stop()
  finishDrawing = autoSubmit = null
  if (name!=='gallery') {
    clearTimeout(galleryCue)
    pausePlayback()
  }
  $('#joinCode').hidden = !published || !['home','tick-home','klur-home','bluff-home'].includes(name)
  $('#games').hidden = true
  document.title = (name.startsWith('bluff') ? 'Bluffbyrån' : name.startsWith('tick') ? 'TICK!' : name.startsWith('klur') ? 'Klurklubben' : name === 'home' ? 'Ritstafetten' : 'Spelrum') + ' · Soffspel'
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

function selectGame(id) {
  if (selected===id) return
  selected=id
  // Bara värdens flik byter speladress. Mobilen måste behålla rumskoden.
  const hash=id==='tick'?'#tick':id==='klur'?'#klurklubben':id==='bluff'?'#bluffbyran':''
  if (!code && !isFile) history.replaceState(null,'',location.pathname+hash)
}

function pickGame(refresh) {
  if (!hasTick) return
  const menu=$('#games')
  const entries=[['relay',icon('pencil')+'Ritstafetten'],['tick',TickUI.icon+'TICK!']]
  if (typeof KlurUI!=='undefined') entries.push(['klur',KlurUI.icon+'Klurklubben'])
  if (typeof BluffUI!=='undefined') entries.push(['bluff',BluffUI.icon+'Bluffbyrån'])
  menu.hidden=false
  menu.innerHTML=entries.map(([id,label])=>btn(id+'Game',label,'','aria-pressed="'+(selected===id)+'"')).join('')
  menu.querySelectorAll('button').forEach((el,i) => el.onclick = () => {
    const id=entries[i][0]
    if (selected===id) return
    const keyboard=el.matches(':focus-visible')
    if(document.body.dataset.view==='lobby'){
      request('setup',selection(id)).then(()=>{if(keyboard) menu.children[i]?.focus()})
    }else{
      selectGame(id)
      refresh()
      if (keyboard) menu.children[i].focus()
    }
  })
}
function selection(id=selected){
  return id==='tick'?TickUI.selection():id==='klur'?KlurUI.selection():id==='bluff'?BluffUI.selection():relayOptions
}
function hostRoom() {
  if (isFile) dialog('Spela med mobiler','<p>Dubbelklicka på <b>Starta.command</b> i mappen Soffspel på din Mac. Anslut mobilerna till samma wifi.</p>')
  else request('create',selection())
}
function enterRoom() {
  $('#enter').onsubmit = event => {
    event.preventDefault()
    location.hash = $('#digits').value
  }
}
$('#joinCode').onclick = () => {
  dialog('Ange rumskod', '<form id="enter"><label for="digits">Sex siffror från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet</button></form>')
  $('#cancel').classList.remove('primary')
  $('#cancel').textContent = 'Avbryt'
  $('#digits').focus()
  enterRoom()
}
function home() {
  const remote = !isHost && !isFile
  if (selected==='klur'||selected==='bluff') {
    const ui=selected==='klur'?KlurUI:BluffUI
    ui.home(remote,home)
    if (remote) enterRoom()
    else on('host',hostRoom)
    pickGame(home)
    return
  }
  if (selected==='tick') {
    if (TickUI.openExercise(location.hash)) return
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
      <p>Rita ett ord. Gissa vad kompisen ritat. Se hur allt spårar ur!</p>
      ${remote ? '<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet'+icon('arrow')+'</button></form>' :
        btn('host',icon('tv') + forward('Skapa TV-rum'),'primary big')}
      <div class="alternatives">${btn('pass',icon('group')+'Dela en skärm')}${btn('solo',icon('pencil')+'Prova själv')}</div>
    </div>
    ${hasTick ? relayPoster.replace('paper-art','hero paper-art') : Art.hero}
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
    <div class="join-mark" aria-live="polite">Soffspel</div>
    ${subheading('Rum ' + formatted(code))}
    <h2>Vad heter du?</h2>
    ${published?'<p>Använd ett smeknamn. De andra i rummet ser det du skickar.</p>':''}
    <form><input required maxlength="16" autocomplete="off" placeholder="Smeknamn" aria-label="Smeknamn" value="${esc(client.pendingName())}">
      <button class="primary">${forward('Hoppa in!')}</button></form>
  </section>`)
  // Byt bara märket och färgerna. Låt det påbörjade smeknamnet och
  // tangentbordet vara kvar om värden svarar efter att man börjat skriva.
  if(!published||typeof PeerRoom!=='undefined') client.preview().then(id=>{
    if(document.body.dataset.view!=='join'||!['relay','tick','klur','bluff'].includes(id)) return
    const mark=$('.join-mark')
    selectGame(id)
    if(id==='tick'){
      TickUI.theme()
      mark.innerHTML=TickUI.logo
    }else if(id==='bluff'){
      BluffUI.style()
      mark.innerHTML=BluffUI.icon+'Bluffbyrån'
    }else if(id==='klur'){
      KlurUI.style()
      mark.innerHTML=KlurUI.icon+'Klurklubben'
    }else{
      mark.innerHTML=Art.wordmark
      mark.setAttribute('role','img')
      mark.setAttribute('aria-label','Ritstafetten')
    }
  })
  $('form').onsubmit = e => {
    e.preventDefault()
    const name = $('input').value.trim()
    if (name) request('join',name)
    else error('Skriv ett smeknamn.')
  }
}

function startLocal(n) {
  overview = false
  exit('Avsluta',() => dialog('Avsluta spelet?','<p>Bilder och gissningar raderas.</p>','Avsluta',homeLink))
  local = {g:Relay.start(n,local?.g.deck),names:Array.from({length:n},(_,i) => n===1?'Du':'Spelare '+(i+1))}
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
  if(local) globalThis.SoffSound?.effect(draw?'drawStart':'guessStart')
  const heading = `<div class="task-head">${count(step,turns)}${clockFace()}${draw?'<span role="status">Rita utan bokstäver</span>':''}</div>`
  if (!draw) {
    page('guess', `<section class="task">${heading}
      <h2>Vad föreställer bilden?</h2>
      <div class="paper-frame"><img class="sketch" src="${esc(item.image)}" alt="Teckning från förra steget"></div>
      <form><input aria-label="Din gissning" maxlength="60" required autocomplete="off" placeholder="Jag tror att det är …" value="${esc(saved || '')}">
        <button class="primary">${forward('Skicka gissning')}</button></form>
    </section>`)
    const input = $('input')
    input.oninput = () => store(input.value)
    autoSubmit=()=>{ if (input.value.trim()) send(input.value) }
    $('form').onsubmit = e => {
      e.preventDefault()
      if (input.value.trim()) send(input.value)
      else error('Skriv en gissning.')
    }
    return
  }

  // Ett tips syns bara på originalkortet, aldrig på en spelares gissning.
  const parts=item.i===undefined&&Relay.parts(item.text)
  const colors = [
    ['#231c45','Svart'], ['#ee345b','Röd'], ['#ffb328','Gul'],
    ['#0caa77','Grön'], ['#4266ef','Blå'], ['#a14ada','Lila']
  ]
  const tool = (id,name,short=name) => btn(id,icon(id)+'<small>'+short+'</small>','tool',`title="${name}" aria-label="${name}"`)
  page('draw', `<section class="task">${heading}
    ${parts?`<div class="word-card"><h2 id="word" aria-live="polite">${esc(item.text)}</h2>
      ${btn('parts','Dela ordet','word-button','aria-controls="word" aria-expanded="false"')}</div>`:
      `<h2 class="${item.text.length>38?'long':''}">${esc(item.text)}</h2>`}
    <div class="paper-frame"><canvas class="sketch" width="720" height="480" aria-label="Rityta"></canvas></div>
    <div class="toolbox">
      <div class="colors" role="group" aria-label="Färg">
        ${colors.map(([color,name],i) =>
          `<button data-pen="${i}" title="${name}" aria-label="${name}" aria-pressed="${i===0}" style="--ink:${color}">${icon('tick')}</button>`).join('')}
      </div>
      <div class="tools" role="group" aria-label="Ritverktyg">
        ${tool('undo','Ångra')}${tool('redo','Gör om')}${btn('size','','tool')}${tool('fill','Fyll med färg','Fyll')}${tool('erase','Sudd')}${tool('clear','Rensa bilden','Rensa')}
      </div>
      ${btn('send',forward('Skicka bild'),'primary')}
    </div>
    <p class="turn-phone">${icon('phone')}Vänd mobilen för större rityta</p>
  </section>`)

  on('parts',()=>{
    const control=button('parts')
    const open=control.getAttribute('aria-expanded')!=='true'
    $('#word').textContent=open?parts:item.text
    control.setAttribute('aria-expanded',open)
    control.textContent=open?'Hela ordet':'Dela ordet'
    globalThis.SoffSound?.effect('sheet')
  })
  const canvas = $('canvas')
  const drawing = Drawing.create(canvas, () => {
    if (!canvas.isConnected) return
    update()
    if (local) return
    try { store({paper:drawing.draft(),color,size}) }
    catch (e) { error(e.message) }
  })
  finishDrawing = drawing.finish
  canvas.addEventListener('pointerdown',event=>{
    if (event.isPrimary && event.button===0 && mode==='fill') globalThis.SoffSound?.effect('pick')
  })
  canvas.addEventListener('pointermove',event=>{
    if (event.isPrimary && mode==='pen' && drawing.isDrawing()) globalThis.SoffSound?.effect('draw')
  })
  canvas.addEventListener('lostpointercapture',event=>{
    if (event.isPrimary) globalThis.SoffSound?.stop('draw')
  })
  // Ett andra finger ska aldrig råka skicka ett pågående drag.
  $('.toolbox').addEventListener('click',e => {
    if (drawing.isDrawing()) e.stopPropagation()
    else if (e.target.closest('button:not([data-id="send"])')) globalThis.SoffSound?.effect('pick')
  },true)
  function update() {
    button('undo').disabled = !drawing.canUndo()
    button('redo').disabled = !drawing.canRedo()
    button('erase').disabled = button('clear').disabled = button('send').disabled = drawing.isEmpty()
    if (mode==='erase' && drawing.isEmpty()) select(color)
  }
  function select(index, tool='pen') {
    color = index
    mode = tool
    drawing.setColor(colors[color][0])
    if (mode==='erase') drawing.setEraser(true)
    else drawing.setBucket(mode==='fill')
    pens.forEach((b,i) => b.setAttribute('aria-pressed',mode!=='erase' && color===i))
    for (const id of ['erase','fill']) button(id).setAttribute('aria-pressed',mode===id)
    canvas.classList.toggle('erasing',mode==='erase')
    $('.task-head [role=status]').textContent = mode==='fill' ? 'Tryck i en sluten yta' :
      mode==='erase' ? 'Sudda med ett drag' : 'Rita utan bokstäver'
  }
  const pens = main.querySelectorAll('[data-pen]')
  let color, size, mode
  pens.forEach((b,i) => b.onclick = () => select(i,mode==='fill' ? mode : 'pen'))
  for (const id of ['erase','fill']) on(id,() => select(color,mode===id?'pen':id))
  const sizes = [[8,'Tunn'],[18,'Mellan'],[32,'Tjock']]
  function setSize(i) {
    size = i
    const [width,name] = sizes[i]
    drawing.setSize(width)
    const b = button('size')
    b.title = b.ariaLabel = 'Byt tjocklek · ' + name
    b.innerHTML = `<span style="width:${width/2+4}px"></span><small>${name}</small>`
  }
  setSize(Number.isInteger(saved?.size) && sizes[saved.size] ? saved.size : 0)
  select(Number.isInteger(saved?.color) && colors[saved.color] ? saved.color : 0)
  update()
  on('size',() => {
    if (mode==='fill') select(color)
    setSize((size+1)%sizes.length)
  })
  on('undo',drawing.undo)
  on('redo',drawing.redo)
  on('clear',() => dialog('Rensa bilden?','<p>Du kan få tillbaka bilden med Ångra.</p>','Rensa',drawing.clear))
  function sendPaper(){
    try { send(drawing.toPNG()) } catch (e) { error(e.message) }
  }
  on('send',sendPaper)
  autoSubmit=()=>{
    drawing.finish()
    if(!drawing.isEmpty()) sendPaper()
  }
  if (saved) drawing.restore(saved.paper || saved).catch(e => { if (canvas.isConnected) error(e.message) })
}

const reactions = ['Haha!','Snyggt!','Va?!']
let reactionCounts, overview = false, playing = false, slideTimer

function watch(s) {
  if (!Number.isInteger(s.galleryIndex) || !Number.isInteger(s.galleryStep)) return page('watch', `<section class="sheet">
    ${icon('tv')}<h2>Upp med blicken!</h2><p>Nu visas alla bildkedjor på TV:n.</p>
  </section>`)
  const sent = Number.isInteger(s.reaction)
  const step = s.galleryStep ? 'Steg '+s.galleryStep : 'Startordet'
  page('watch', `<section class="audience">
    ${subheading('Kedja '+(s.galleryIndex+1)+' av '+s.names.length+' · '+step)}
    <h2>Titta på TV:n!</h2>
    <div class="stamps" role="group" aria-label="Reagera på det som visas">
      ${reactions.map((label,i) => btn('react'+i, Art.reaction(i)+'<span>'+label+'</span>','',
        `aria-pressed="${s.reaction===i}"${sent?' disabled':''}`)).join('')}
    </div>
    <p role="status">${sent ? icon('tick')+'Stämplat!' : 'Stämpla om du vill'}</p>
  </section>`)
  if (!sent) reactions.forEach((_,i) => on('react'+i,() => {
    if (!main.inert && s.version===version) request('react',i)
  }))
}

// Reaktioner ändrar inte steget. Uppdatera bara stämpeln som fick ett nytt antal.
function showStamps(live=false) {
  let added=false
  main.querySelectorAll('.tv-stamps>span').forEach((slot,i) => {
    const n = Number(reactionCounts[i])
    if (Number(slot.dataset.count)===n) return
    if (live && n>Number(slot.dataset.count)) added=true
    slot.dataset.count = n
    slot.innerHTML = n ? `<span role="img" class="${live?'fresh':''}" aria-label="${reactions[i]} ${n}">${Art.reaction(i)}<b>${n}</b></span>` : ''
  })
  if (added) globalThis.SoffSound?.effect('stamp')
}
function playButton(delay) {
  const control = button('play')
  if (!control) return
  const label = playing ? 'Pausa' : 'Spela upp'
  control.setAttribute('aria-pressed',playing)
  control.setAttribute('aria-label',label)
  control.title = label
  control.style.setProperty('--delay',delay+'ms')
  control.innerHTML = icon(playing?'pause':'play') + '<span>'+label+'</span>'
}
function pausePlayback() {
  if (!playing) return
  clearTimeout(slideTimer)
  playing = false
  playButton(0)
}
// Jämför startordet med den sista gissningen. Versaler och skiljetecken spelar ingen roll.
function verdict(items) {
  const guess = items.slice(1).findLast(x => x.text && !x.skip)
  if (!guess) return null
  const plain = text => text.normalize().toLocaleLowerCase('sv').replace(/[^\p{L}\p{N}]/gu,'')
  return {from:items[0].text, to:guess.text, same:plain(items[0].text)===plain(guess.text)}
}
const festive=['#ce341b','#006f71','#ffda54','#1d1915','#ffffff']
let galleryCue
function gallery(s, names, figures) {
  clearTimeout(slideTimer)
  clearTimeout(galleryCue)
  const turns = Math.max(3,names.length), complete = s.stage === turns
  const all = overview && complete
  const columns = turns === 8 ? 3 : Math.ceil((turns+1)/2)
  const next = s.last ? (local?'Spela igen':'Till lobbyn') : complete?'Nästa kedja':'Visa nästa'
  const pageId = s.index+'-'+s.stage
  const turning = $('.gallery')?.dataset.page !== pageId
  const forwards = turning && s.stage && !($('.gallery')?.dataset.page.startsWith(s.index+'-') && +$('.gallery').dataset.page.split('-')[1]>s.stage)
  const end = complete && verdict(s.items)
  const suspense = forwards && end && !all && !Scene.calm()
  const number = 'Bildkedja '+(s.index+1)+' av '+names.length
  const outcome = end && esc(end.from)+(end.same?' höll hela vägen!':' blev '+esc(end.to)+'!')
  function card(x,j) {
    const title = j ? avatar(figures[x.i]) + esc(names[x.i]) +
      (x.skip?' stod över':x.image?' ritade':' gissade') : 'Startordet'
    const content = x.skip ? icon('wait') + 'Överhoppat' : x.image
      ? '<img alt="Teckning av '+esc(names[x.i])+'" src="'+esc(x.image)+'">'
      : `<span class="caption" style="--letters:${x.text.length}">${esc(x.text)}</span>`
    return btn('card'+j, `<span class="byline"><span class="folio">${j || icon('cards')}</span>
      <span class="credit">${title}</span>${icon('zoom')}</span>
      <span class="contribution ${x.skip?'skipped':''}">${content}</span>`,
      'gallery-card' + (j===s.stage?' latest':'') + (j===0?' prompt':''), 'title="Förstora"')
  }
  const first = all ? 0 : Math.max(0,s.stage-1)
  const cards = s.items.slice(first).map((x,i) => card(x,first+i)).join('')
  const steps = Array.from({length:turns},(_,j) => `<i class="${j<s.stage?'seen':''}"></i>`).join('')
  page('gallery', `<div class="reveal">
    <div class="split">
      <h2${end&&!suspense?' class="verdict"':''}>${end&&!suspense?outcome:number}</h2>
      <div class="chain-steps" aria-hidden="true">${steps}</div>
      ${!local && reactionCounts ? '<div class="tv-stamps">'+reactions.map(()=>'<span></span>').join('')+'</div>' : ''}
      ${subheading(end&&!suspense?'Kedja '+(s.index+1)+' av '+names.length:s.stage?'Steg '+s.stage+' av '+turns:'Start')}
    </div>
    <div class="gallery ${all?'overview':s.stage?'pair':'single'}" data-page="${pageId}" style="--columns:${columns};--rows:${turns===8?3:2}">${cards}${end&&!all?'<strong class="chain-stamp '+(end.same?'kept':'')+'" aria-hidden="true">'+(end.same?'Mästerligt!':'Spårade ur!')+'</strong>':''}</div>
    <div class="controls">
      ${btn('prev',icon('back')+'<span>Bakåt</span>','','aria-label="Bakåt" '+(s.index||s.stage?'':'disabled'))}
      ${btn('play','','',s.last && all?'disabled':'')}
      ${btn('all',icon('cards')+(all?'Visa paret':'Hela kedjan'),'quiet')}
      ${btn('next',forward(next),'primary',s.last?'data-end':'')}
    </div>
    ${end && s.last && !all?'<div class="encore" aria-hidden="true">'+figures.map((f,i)=>'<span style="--n:'+i+'">'+avatar(f)+'</span>').join('')+'</div>':''}
  </div>`)
  showStamps()
  // Lappen dras bara bort när ett nytt kort visas, aldrig när man bläddrar bakåt.
  if (forwards && !all) $('.reveal').classList.add('unveil',...(end?['finish']:[]))
  if (suspense) {
    globalThis.SoffSound?.effect('chainDrum')
    galleryCue = setTimeout(() => {
      if (document.body.dataset.view!=='gallery') return
      const title = $('.reveal h2')
      title.className = 'verdict'
      title.innerHTML = outcome
      globalThis.SoffSound?.effect('chainEnd',end.same?1:0)
      Scene.confetti(s.last||end.same?110:46,festive,s.last||end.same?'rain':'burst')
    },1480)
  } else if (turning) globalThis.SoffSound?.effect(s.stage?'sheet':'stamp')
  for (let j=first; j<=s.stage; j++) on('card'+j,() => magnify(j,first,s.stage))
  on('all',() => {
    pausePlayback()
    overview = !all
    if (complete) return gallery(s,names,figures)
    if (!local) return request('revealChain')
    local.g.page += turns-s.stage
    pass()
  })
  function move(id) {
    overview = false
    if (!local) return request(id)
    local.g.page += id==='next'?1:-1
    pass()
  }
  for (const id of ['next','prev']) on(id,() => {
    pausePlayback()
    // Endast ett aktivt tryck får avsluta rundan och radera bilderna.
    if (s.last && id==='next') return local ? startLocal(names.length) : request('reset')
    move(id)
  })
  function schedule() {
    if ((all && s.last) || document.hidden || modal.open) playing = false
    const delay = all ? 6000 : 4000
    playButton(delay)
    if (!playing) return
    const current = $('.gallery')
    slideTimer = setTimeout(async () => {
      if (main.inert || document.hidden || modal.open) return pausePlayback()
      if (complete && !all) {
        overview = true
        return gallery(s,names,figures)
      }
      if (!s.last) await move('next')
      // Vid uteblivet svar får värden själv välja när vi ska försöka igen.
      if (current.isConnected) pausePlayback()
    },delay)
  }
  on('play',() => {
    if (playing) return pausePlayback()
    playing = true
    schedule()
  })
  schedule()
}

function magnify(index,first,last) {
  const selected = button('card'+index)
  dialog(selected.querySelector('.credit').innerHTML,selected.querySelector('.contribution').outerHTML)
  const close = $('#cancel')
  close.textContent = 'Stäng'
  if (first===last) return
  close.insertAdjacentHTML('beforebegin',
    btn('zoom-prev',icon('back'),'','aria-label="Föregående kort"') +
    btn('zoom-next',icon('arrow'),'','aria-label="Nästa kort"'))
  const prev = modal.querySelector('[data-id=zoom-prev]'), next = modal.querySelector('[data-id=zoom-next]')
  function display(j) {
    if (j!==index) {
      const card = button('card'+j)
      $('#modal-heading').innerHTML = card.querySelector('.credit').innerHTML
      modal.querySelector('.contribution').replaceWith(card.querySelector('.contribution').cloneNode(true))
    }
    prev.disabled = j===first
    next.disabled = j===last
    index = j
  }
  prev.onclick = () => display(index-1)
  next.onclick = () => display(index+1)
  display(index)
}

function pauseView() {
  finishDrawing?.()
  pausePlayback()
}
document.addEventListener('visibilitychange',() => { if (document.hidden) pauseView() })
window.addEventListener('pagehide',pauseView)
document.addEventListener('keydown', e => {
  if (main.inert || e.repeat || e.altKey) return
  if (modal.open) {
    const id = {ArrowLeft:'zoom-prev',ArrowRight:'zoom-next'}[e.key]
    if (id && !e.ctrlKey && !e.metaKey) modal.querySelector('[data-id="'+id+'"]')?.click()
    return
  }
  if (e.ctrlKey || e.metaKey) {
    if (document.body.dataset.view!=='draw' || !['z','y'].includes(e.key.toLowerCase())) return
    e.preventDefault()
    button(e.shiftKey || e.key.toLowerCase()==='y' ? 'redo' : 'undo').click()
    return
  }
  if (document.body.dataset.view!=='gallery') return
  const action = e.key===' ' && !e.target.closest('button') ? 'play' : {ArrowLeft:'prev',ArrowRight:'next'}[e.key]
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
    if(slots&&s.bluffModes) return BluffUI.seat(s,j,status)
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
function relayMenu(){
  const {pack,seconds}=relayOptions
  return `<div class="relay-settings">
    <div role="group" aria-label="Välj ord">${Object.entries(Relay.packs).map(([id,label])=>
      btn('pack-'+id,label,'','aria-pressed="'+(pack===id)+'"')).join('')}</div>
    <div role="group" aria-label="Tid per steg">${Relay.clocks.map(n=>
      btn('time-'+n,n?n+' s':'Fri tid','','aria-pressed="'+(seconds===n)+'"')).join('')}</div>
    <p>${seconds?'Per steg · Bild och gissning skickas vid noll.':'Byt steg när alla är klara.'}</p>
  </div>`
}
function poster(phone){
  if(selected==='bluff') return BluffUI.poster()
  if(selected==='tick'){
    return `<section class="game-poster tick-poster"><h1>${TickUI.logo}</h1>
      ${phone?'':'<div class="tick-bomb"></div><p></p>'}</section>`
  }
  if(selected==='klur'){
    return `<section class="game-poster klur-poster"><h1>Klurklubben</h1>${KlurUI.cover}</section>`
  }
  return `<section class="game-poster relay-poster">
    <h1 aria-label="Ritstafetten">${Art.wordmark}</h1>${relayPoster}</section>`
}
function lobby(data) {
  const {state:s,code,privateAddress} = data
  const address = privateWifi && privateAddress || data.address
  const tick=selected==='tick', klur=selected==='klur', bluff=selected==='bluff', phone=s.i>=0
  const title=bluff?'Bluffbyrån':tick?'TICK!':klur?'Klurklubben':'Ritstafetten'
  overview = false
  const {seconds,pack}=relayOptions
  const details=bluff?BluffUI.summary():tick?TickUI.summary(s.names.length):klur?KlurUI.summary():Relay.packs[pack]+' · '+(seconds?seconds+' s per steg':'Fri tid')
  if (phone) {
    page('joined', `<div class="in-room">
      ${poster(true)}
      <section class="room-welcome" aria-live="polite">
        ${avatar(s.avatars[s.i])}
        <h2>Hej ${esc(s.names[s.i])}!</h2>
        <p>Värden startar på TV:n.</p>
        <strong>${esc(details)}</strong>
      </section>
      ${bluff?BluffUI.mode(s.bluffMode):''}
      ${people(s)}
    </div>`)
    document.title=title+' · Soffspel'
    if (tick) TickUI.theme()
    if (klur) KlurUI.style()
    if (bluff) BluffUI.style()
    return
  }
  const link=address+'/#'+code
  const n=s.names.length, min=klur?1:tick?2:3
  const loopback=!published&&address.includes('127.0.0.1')
  // Behåll affisch, QR-kod och vridning när någon hoppar in eller byter nivå.
  const current=$('.lobby')
  if(current?.dataset.game!==selected||current.dataset.link!==link){
    page('lobby',`<div class="lobby" data-game="${selected}">
      ${poster(false)}
      <section class="invite">
        <h2>${loopback?'Prova på datorn':'Skanna med mobilen'}</h2>
        <div id="qr" role="img" aria-label="QR-kod till rummet"></div>
        ${privateAddress?'<div class="net-picker" role="group" aria-label="Nät för QR-kod">'+
          btn('wifi','Wifi','','aria-pressed="'+!privateWifi+'"')+btn('private','Tailscale','','aria-pressed="'+privateWifi+'"')+'</div>':''}
        <div class="digits">Kod <b>${formatted(code)}</b></div>
        <p>${published?'Eller ange koden på':loopback?'Endast den här datorn':privateWifi?'Öppna med Tailscale på':'Samma wifi som TV-datorn'}</p>
        <div class="address">${loopback?'<a target="_blank" rel="noopener" href="'+esc(link)+'">'+esc(link)+'</a>':esc(address)}</div>
      </section>
      <section class="roster"></section>
    </div>`)
    $('.lobby').dataset.link=link
    document.title=title+' · Soffspel'
    const qr=qrcode(0,'M')
    qr.addData(link)
    qr.make()
    $('#qr').innerHTML=qr.createSvgTag(8,32)
    pickGame()
  }
  on('wifi',() => { privateWifi=false; lobby(data) })
  on('private',() => { privateWifi=true; lobby(data) })
  const focus=document.activeElement?.matches(':focus-visible')&&document.activeElement?.dataset.id
  const expanded=button('settings')?.getAttribute('aria-expanded')==='true'
  const controls=bluff?BluffUI.choices():klur?KlurUI.choices():`
    ${btn('settings','<b>Inställningar</b><span>'+esc(details)+'</span>','quick-choice',
      'aria-controls="gameSettings" aria-expanded="'+expanded+'"')}
    <div id="gameSettings">${tick?TickUI.levelMenu():relayMenu()}</div>`
  $('.roster').innerHTML=`<div class="split"><h2>Vilka är med?</h2>${subheading(n+' av 8')}</div>
    ${bluff?'<p class="bb-seat-note">Tryck på ett namn för att byta mellan eget svar och tre förslag.</p>':''}
    ${people(s,true)}
    ${controls}
    <div class="start">
      <p class="${n>=min&&!s.online.includes(false)?tick?'start-details tick-lobby-intro':'start-details':''}">${n<min?'Väntar på '+(min-n)+' till':s.online.includes(false)?'Pausade spelare är kvar i rundan.':bluff?'Skrivsättet låses vid start.':klur?'En poäng per rätt svar.':tick?'':'Alla får varsitt ord.'}</p>
      ${btn('start',forward(bluff?'Börja bluffa!':klur?'Börja klura!':tick?'Starta TICK!':'Börja rita!'),'primary',n<min?'disabled':'')}
    </div>`
  on('settings',()=>{
    const el=button('settings')
    const open=el.getAttribute('aria-expanded')!=='true'
    el.setAttribute('aria-expanded',open)
    if(open) el.scrollIntoView({block:'nearest'})
    $('.roster .start').scrollIntoView({block:'nearest'})
  })
  const save=()=>request('setup',selection())
  if(tick){
    TickUI.poster(n)
    TickUI.bindLevels(n,save)
  }else if(klur) KlurUI.bindChoices(save)
  else if(bluff) BluffUI.bindChoices(save,s.bluffModes)
  else{
    for(const pack of Object.keys(Relay.packs)) on('pack-'+pack,()=>request('setup',{...relayOptions,pack}))
    for(const seconds of Relay.clocks) on('time-'+seconds,()=>request('setup',{...relayOptions,seconds}))
  }
  if(focus) button(focus)?.focus({preventScroll:true})
  on('start',() => request('start',selection()))
  s.names.forEach((name,j) => on('drop'+j,() =>
    dialog('Ta bort '+esc(name)+'?','<p>Platsen blir ledig och spelaren behöver ansluta igen.</p>','Ta bort',() => request('remove',j))))
}

// Bara värden flyttar fram stafetten. Mobilen avslutar pennstrecket och
// skickar sitt bidrag en gång när den gemensamma tiden passerar noll.
function clockFace(){
  return relayClock?'<span class="relay-clock" role="timer" aria-label="Tid kvar"></span>':''
}
function stopClock(){
  if(!relayClock) return
  clearInterval(relayClock.timer)
  relayClock=null
  globalThis.SoffSound?.stop('clock')
}
function stepClock(){
  const c=relayClock
  if(!c||version!==c.version) return
  const seconds=Math.max(0,Math.ceil((c.until-performance.now())/1000))
  const face=$('.relay-clock')
  if(!face) return
  if(seconds!==c.left||!face.textContent){
    face.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    face.classList.toggle('last',seconds<=5)
    if(c.host&&seconds>0&&seconds<=5&&c.left>seconds) globalThis.SoffSound?.effect('pencilTick')
    c.left=seconds
  }
  if(seconds===0&&!c.ended){
    c.ended=true
    if(autoSubmit){
      if(modal.open) modal.close()
      autoSubmit()
      const task=$('.task')
      if(task){
        task.inert=true
        task.classList.add('time-up')
      }
    }
  }
}
function syncClock(s){
  if(relayClock?.version!==s.version||!s.clock) stopClock()
  if(!s.clock) return
  const until=performance.now()+s.clock.remainingMs
  if(relayClock){
    relayClock.until=Math.min(until,relayClock.until)
  }else{
    relayClock={until,host:s.i<0,version:s.version,timer:setInterval(stepClock,95)}
  }
}
function waiting(s) {
  const host = s.i < 0, ready = s.ready.length, total = s.names.length
  page('waiting', `<section class="waiting">
    ${host?'':avatar(s.avatars[s.i])}
    <div class="relay-step">${count(s.step,s.turns)}${clockFace()}</div>
    <h2>${host?(s.phase==='guess'?'Gissa bilden!':s.phase==='both'?'Rita eller gissa!':'Dags att rita!'):'Skickat!'}</h2>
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
  Scene.change(data.state,() => {
    syncClock(data.state)
    const focused = document.activeElement?.dataset?.id
    renderState(data)
    // Ridån kan rita om efter att ett tangentbordsval redan fått fokus.
    if (focused && document.activeElement===document.body) document.querySelector('#games [data-id="'+focused+'"]')?.focus()
    if(relayClock) stepClock()
  })
}
function renderState(data) {
  const {state:s} = data
  const host = s.i < 0
  // Rita aldrig om ett påbörjat uppdrag för att någon annan svarar eller
  // pausar sin mobil. Ett byte av steg ska däremot alltid byta uppdrag.
  if (s.show && host) reactionCounts = s.reactions
  const next = JSON.stringify([
    s.version, !!s.task, s.reaction, s.bluffMode, ...(s.task || s.show ? [] : [s.ready,s.online])
  ])
  if (next === stamp && !s.tick && !s.klur && !s.bluff) {
    if (s.show && host && reactionCounts) showStamps(true)
    return
  }
  stamp = next
  if (version!==undefined && s.version!==version && s.ready && (host||s.task)) {
    const draw=host?s.phase!=='guess':s.task.draw
    globalThis.SoffSound?.effect(draw?'drawStart':'guessStart')
  }else if(!host&&s.ready&&!s.task&&['draw','guess'].includes(document.body.dataset.view)){
    globalThis.SoffSound?.effect('pass')
  }else if(s.lobby) globalThis.SoffSound?.stop('paper')
  if (!host && Number.isInteger(s.reaction) && document.body.dataset.view==='watch') globalThis.SoffSound?.effect('stamp')
  // En öppen hjälptext eller ett valt kommando kan tillhöra förra spelet.
  if (modal.open && version !== s.version) modal.close()
  version = s.version
  const draft = RoomClient.read(draftKey)
  if (draft && (!s.task || draft.version!==version)) RoomClient.save(draftKey,null)
  document.body.dataset.device = host?'tv':'phone'
  $('#roomcode').textContent = 'Rum ' + formatted(data.code)
  if (s.bluff) {
    selectGame('bluff')
    return BluffUI.render(s)
  }
  if (typeof BluffUI!=='undefined') BluffUI.forgetDraft()
  if (s.klur) {
    selectGame('klur')
    return KlurUI.render(s)
  }
  if (s.tick) {
    selectGame('tick')
    return TickUI.render(s)
  }
  if (!s.ready && !s.show) {
    if(s.lobby){
      selectGame(s.lobby.game)
      if(selected==='tick') TickUI.configure(s.lobby)
      else if(selected==='klur') KlurUI.configure(s.lobby)
      else if(selected==='bluff') BluffUI.configure(s.lobby)
      else relayOptions=s.lobby
    }
    if (host) exit('Stäng rummet',() => dialog('Stäng rummet?','<p>Alla spelare kopplas från.</p>','Stäng rummet',() => request('close')))
    else exit('Lämna',() => dialog('Lämna rummet?','<p>Din plats blir ledig.</p>','Lämna',() => request('leave')))
    return lobby(data)
  }
  selectGame('relay')
  exit(host?'Till lobbyn':'',() => dialog('Till lobbyn?',
    '<p>Bilder och gissningar raderas. Alla behåller sina platser.</p>','Till lobbyn',() => request('reset')))
  if (s.show) {
    if (host) return gallery(s.show,s.names,s.avatars)
    return watch(s)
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
    Scene.reset()
    stopClock()
    if (typeof BluffUI!=='undefined') BluffUI.forgetDraft()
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
