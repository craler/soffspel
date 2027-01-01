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
  const icon = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 9h20v11H2zM5 8C3-1 10 2 10 8M14 8c0-6 8-7 6 0M5 12h10v5H5zM18 12v2m0 1v2"/></svg>'
  const modules = {
    ...Object.fromEntries(Object.entries(TickGame.kits).map(([id,k])=>[id,[k.title,k.lead,k.help]])),
    timers:['Tidsbomber','Läs upp frågan. Kompisen jämför tiderna.','Tryck på rätt bokstav.'],
    radar:['Bombradar','Hitta märket på radarn. Vrid pilen.','Vrid pilen med knapparna och lås.'],
    pairs:['Dubbelgångare','Hitta paret. Markera båda platserna.','Markera båda platserna, även diagonalt.'],
    signal:['Signaler','Tre märken i följd. Lyssna på ordningen.','Tryck på märkena i den ordning du frågat efter.'],
    switches:['Brytare','Fråga efter upp eller ner. Vippa rätt brytare.','Fäll upp de nummer du får som svar.'],
    safe:['Kodlås','Tre siffror från kortet och rummet.','Följ texten över hjulen. Fråga kompisen och leta i rummet.'],
    route:['Spåret','Beskriv vägen. Följ fem punkter.','Dra med fingret eller tryck på en punkt i taget.'],
    gears:['Kugghjul','Varje kugghjul vänder riktningen.','Börja vid A. Två hjul som möts går åt motsatt håll. Räkna också de små mellanhjulen.'],
    pressure:['Manometern','Jämför trycket på två mätare.','Fråga efter de två värdena. Dra visaren till ditt svar eller använd minus och plus.'],
    punch:['Hålkort','Bara ett hål går genom båda korten.','Be om hålen i kompisens kort. Stansa det enda hålet som också finns i ditt nedre kort.'],
    fuses:['Stubiner','Jämför längderna. Ordna stubinerna.','Fråga efter längderna. Tryck på alla fyra bokstäver i efterfrågad ordning.'],
    radio:['UV-radio','Läs märkena på väggen. Ställ in kanalen.','Läs de två lysande märkena på väggen från vänster. Fråga efter siffrorna och dra reglagen. Vänd ordningen om frågan säger baklänges.'],
    wires:['Sladdar','Hitta bokstaven på lappen. Klipp din sladd.','Fråga efter bokstaven. Läs numret på lappen på TV:n. Välj sladden och klipp.']
  }
  const time = s => [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
  const effect = (name,value)=>SoffSound.effect(name,value)
  const current = t=>t.modules[t.stage]
  const angleIcon = '<svg aria-hidden="true" viewBox="0 0 32 24" class="icon" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8C12 3 30 5 30 12S13 21 5 16M5 3V9L11 10"/></svg>'
  let bomb, interval, previous, deadline, retryAt, snapshot, panelKey, refreshControls
  let previousDemo, previousRadio, skyImage, lobbyModel, lobbyBomb
  const lockKey='soffspel:tick:kodlas'
  let practiceLocks=RoomClient.read(lockKey)
  // Sätt till true om de tidigare spellägena med samtidiga uppgifter ska erbjudas igen.
  const showGroupModes=false
  const groupOptions={duoMode:'duo',liveMode:'live',airMode:'air',normalMode:undefined}
  let selectedLevel=0,mode='duo',extra=0
  const withEvents=()=>mode==='live'||mode==='air'
  const penalty=t=>TickGame.levels[t?.level-1]?.penalty??5
  const levelNames=['Blandat',...TickGame.levels.map((_,i)=>'Nivå '+(i+1))]
  const finals=['Följ kabelkortet','Följ kabelkortet','Följ kabelkortet','Gå ett steg med pilen','Jämför baksidan med skylten','Jämför baksidan med skylten']
  const gradeNames=['Vanlig','Klurig','Svår']
  const profile=i=>{
    const counts=[0,0,0]
    for(const grade of TickGame.grades(i))counts[grade]++
    return counts.flatMap((n,j)=>n?[n+' '+(n===1?gradeNames[j].toLowerCase():['vanliga','kluriga','svåra'][j])]:[]).join(' + ')
  }
  const levelAt=i=>TickGame.levels[i-1]??TickGame.levels[1]
  const duration=(i,n)=>levelAt(i).seconds+(n>4?30:0)+(withEvents()?TickEvents.extraSeconds:0)+extra
  const selection=()=>({game:'tick',mode,level:selectedLevel||undefined,extra})
  function configure(settings){
    selectedLevel=settings.level??0
    mode=showGroupModes?settings.mode:'duo'
    extra=settings.extra??0
  }
  const descriptions={
    duo:'Ni spelar två i taget. Radio och UV-lampa ger 90 s extra när de dyker upp.',
    live:'Tre gåtor, strömavbrott och sladdar på signal.',
    air:'En ställer in radion. En skriver koden. Klipp på signal.',
    classic:'Alla frågar och hjälper. Klipp varsin sladd.'
  }
  const summary=n=>[mode==='duo'?'':mode==='live'?'Med händelser':mode==='air'?'Radiosignal':'Klassiskt',
    levelNames[selectedLevel],time(duration(selectedLevel,n)),'−'+levelAt(selectedLevel).penalty+' s per fel'].filter(Boolean).join(' · ')
  function levelMenu(){
    return `<div class="tick-levels">
      ${showGroupModes?`<div class="tick-modes" role="group" aria-label="Spelläge">
        ${btn('duoMode','Två i taget')}${btn('liveMode','Med händelser')}${btn('airMode','Radiosignal')}${btn('normalMode','Klassiskt')}
      </div>`:''}
      <div class="tick-difficulty" role="group" aria-label="Välj svårighetsgrad">
        ${levelNames.map((name,i)=>btn('level'+i,name+'<small></small>')).join('')}
      </div>
      <div class="tick-level-info"><span aria-live="polite"></span>${btn('moreTime','+60 s')}</div></div>`
  }
  function bindLevels(n,update=()=>{}){
    const modes=showGroupModes?groupOptions:{}
    function choose(){
      for(const [id,value] of Object.entries(modes)) button(id).setAttribute('aria-pressed',mode===value)
      button('moreTime').setAttribute('aria-pressed',extra===60)
      const intro=$('.tick-lobby-intro')
      if(intro) intro.textContent=descriptions[mode||'classic']
      const i=selectedLevel
      levelNames.forEach((_,j)=>{
        const option=button('level'+j)
        option.setAttribute('aria-pressed',j===i)
        option.querySelector('small').textContent=time(duration(j,n))
      })
      $('.tick-level-info span').innerHTML=`<b>−${levelAt(i).penalty} s per fel</b> <em>${profile(i)}</em><small>Sladdar · ${finals[i]}</small>`
    }
    function change(){
      effect('lever')
      choose()
      update()
    }
    levelNames.forEach((_,i)=>on('level'+i,()=>{selectedLevel=i;change()}))
    for(const [id,value] of Object.entries(modes)) on(id,()=>{mode=value;change()})
    on('moreTime',()=>{extra=extra?0:60;change()})
    choose()
  }
  function cableHelp(t) {
    const base='Fråga efter bokstaven. Börja på numret som står vid bokstaven på lappen.'
    const choose=t.live?' Lås ditt val nu. Klipp först på signal.':''
    if(!(t.level>=3)) return base+(choose||' Klipp sladden med det numret.')
    const wrap=' Efter '+t.colors.length+' kommer 1. Bakåt från 1 kommer '+t.colors.length+'.'
    if(t.level===3) return base+' Följ pilen på bomben ett steg. Höger ökar numret och vänster minskar det.'+wrap+choose
    return base+' Vänd bomben. Är sista siffran i serienumret högre än skylten? Gå framåt, annars bakåt. Gå lika många steg som skylten visar.'+wrap+choose
  }

  function theme() {
    document.body.dataset.look = 'bevisrum'
    $('meta[name="theme-color"]').content='#151619'
  }

  function help() {
    if(document.body.dataset.view==='tick-models'){
      dialog('Undersök bomben',`<p>Vrid med ett svep i sidled eller tryck på Vänd. Tryck på en sladd eller dess nummer för att provklippa. Med tangentbord kan du fokusera modellen och trycka på en siffra.</p>
        <p>Öppna de tre låsen i tur och ordning. Välj Återställ för att prova igen. I närbild står klockan stilla.</p>`)
      return
    }
    if(TickLive.help()) return
    const id = snapshot?.status==='playing' && current(snapshot)
    const helpText=id==='safe'?TickLocks.get(snapshot.lock).help+(snapshot.grade?' Ställ först in koden. Vrid sedan markerade hjul så många steg som står i orange. Från 9 ger +1 siffran 0.':''):
      id==='wires'?cableHelp(snapshot):TickGame.guide(id,snapshot?.question)?.help||
        (snapshot?.grade&&!snapshot.question?'Läs upp hela regeln på frågemobilen. Beskriv bilden en del i taget.':modules[id]?.[2])
    if(document.body.dataset.view==='tick-demo'&&snapshot?.modules?.length===1&&id){
      dialog(modules[id][0],`<p>${helpText}</p>`)
      return
    }
    const pass=snapshot?.modules.length===1?'':`<li><b>Hoppa över.</b> En gång per runda kan ni byta ${TickEvents.skipCost} sekunder mot att gå vidare från en av de tre gåtorna. ${document.body.dataset.view==='tick-demo'?'Bekräfta på skärmen.':'Två spelare måste godkänna.'}</li>`
    if(snapshot?.duos||(!snapshot&&mode==='duo')){
      dialog('Så spelar ni TICK!',`${id?`<p><b>${modules[id][0]}</b> · ${helpText}</p>`:''}
        <ol class="guide">
          <li><b>En frågar.</b> Läs upp din fråga för den som har bilden. Bara du har reglagen.</li>
          <li><b>En beskriver.</b> Titta på bilden och berätta det som kompisen frågar efter.</li>
          <li><b>Nytt par för varje lås.</b> TV:n visar vilka två som spelar. På din mobil ser du när det blir din tur.</li>
          ${pass}
          <li><b>Extra uppdrag.</b> Ibland ringer telefonen eller så hör ni en radiosignal. Då får ni 90 sekunder extra.</li>
          <li><b>Högre nivå</b> ger kortare tid och större avdrag per fel. Från nivå 3 får ni svårare varianter av gåtorna och fler steg i sladdfinalen. Alla ${TickGame.challenges.length} gåtor kan dyka upp på varje nivå.</li>
          <li><b>Nivå 3</b> har två kluriga gåtor. På nivå 4 är två kluriga och en svår. På nivå 5 är en klurig och två svåra.</li>
          <li><b>Blandat</b> byter bombmodell och har samma svårighetsgrad som nivå 2.</li>
          <li><b>Ett enda klipp.</b> Sista paret hittar rätt sladd med hjälp av kabelkortet på TV:n.</li>
        </ol>`)
      return
    }
    dialog('Så spelar ni TICK!',`${id?`<p><b>${modules[id][0]}</b> · ${helpText}</p>`:''}
    <ol class="guide">
      <li><b>Fråga</b> den som står vid din fråga. Kompisen har bilden du behöver. Du väljer svaret.</li>
      <li><b>Hjälp</b> en annan spelare med din bild. Den finns kvar när du svarat rätt.</li>
      <li><b>Undersök rummet.</b> Vrid bomben och kika på väggen. På bordet ligger lappen till sladdarna.</li>
      ${pass}
      <li><b>Alla behövs.</b> Lös tre gåtor och klipp varsin sladd. ${id?'Ett fel kostar '+penalty(snapshot)+' sekunder.':'Värden väljer Blandat eller en av fem nivåer.'} Alla ${TickGame.challenges.length} gåtor kommer med innan en upprepas i rummet.</li>
    </ol>${snapshot?.live?.air||(!snapshot&&mode==='air')?'<p><b>Radiosignal.</b> En spelare har sökbandet och tar emot koden. Den andra letar upp sändningen och läser upp fyra siffror. Sedan fortsätter gåtorna och finalen på signal.</p>':snapshot?.live||(!snapshot&&mode==='live')?'<p><b>Med händelser</b> kommer ett samtal, ett strömavbrott och en final i två lag. Två spelare kan tillsammans byta 15 sekunder mot hjälp.</p>':''}${document.body.dataset.view==='tick-demo'?'<p>I övningen visar Lo sin bild direkt på din skärm.</p>':''}`)
  }
  function stop() {
    clearInterval(interval)
    lobbyBomb?.destroy()
    lobbyBomb=lobbyModel=null
    if (bomb || snapshot) SoffSound.stop()
    TickLive.stop()
    TickBlast.stop()
    bomb?.destroy()
    bomb = previous = snapshot = panelKey = refreshControls = null
    delete document.body.dataset.look
    for (const field of ['status','stage','module','lens','instrument']) delete main.dataset[field]
    main.classList.remove('urgent')
    if (modal.open && modal.querySelector('.tick-prop')) modal.close()
  }

  function poster(n){
    theme()
    const model=Math.max(0,selectedLevel-1),count=Math.max(2,n)
    lobbyBomb??=TickBomb.mount($('.game-poster .tick-bomb'),'bevisrum')
    if(!lobbyModel||lobbyModel.model!==model||lobbyModel.colors.length!==count){
      lobbyModel=TickGame.start(count,Date.now(),null,model+1)
    }
    lobbyBomb.update(duration(selectedLevel,n),'playing',0,{
      model,count,colors:lobbyModel.colors,seed:lobbyModel.seed,serial:lobbyModel.roomHints.serial,cut:[]
    })
    $('.game-poster p').textContent=selectedLevel?TickGame.models[model]:'Slumpad modell'
  }

  function mount(tryWire) {
    theme()
    const container = $('.tick-bomb')
    bomb = TickBomb.mount(container,'bevisrum',tryWire)
    container.addEventListener('tickpuff',()=>effect('puff'))
    const b = button('rotate')
    if (b) {
      on('rotate',()=>bomb.turn(bomb.side?0:1))
      container.addEventListener('tickturn',e=>{
        b.innerHTML = angleIcon+(e.detail?'Visa framsidan':'Vänd bomben')
        const plate = $('.tick-rear')
        if (plate) plate.hidden = !e.detail
        const timer=$('.tick-tools [role=timer]')
        if (timer) timer.hidden=!e.detail
        effect('dial')
      })
    }
  }
  function display(t,seconds) {
    const id = current(t)
    const blackout=t.status==='playing'&&t.live?.phase==='blackout'
    const progress=blackout?Math.max(.25,t.stage/4):id==='wires' ? .75 : t.stage/t.modules.length
    bomb.update(seconds,t.status,t.status==='won'?1:progress,{
      count:t.colors.length,cut:t.cut,active:id==='wires'&&!blackout,module:id,
      compartment:blackout?t.live.tiles?.[TickEvents.drawer]:null,lighting:TickLive.lighting(t),
      beam:blackout?t.live.beam:undefined,
      lit:blackout&&(t.live.help||TickEvents.spot(...t.live.beam)===TickEvents.drawer),
      arrow:id==='wires'&&t.level===3?t.roomHints.shift:undefined,
      model:t.model,seed:t.seed,colors:t.colors,serial:t.roomHints.serial
    })
  }
  function scene() {
    return `<div class="tick-object"><div class="tick-bomb"></div>
      <div class="tick-tools">
        <span role="timer" hidden></span><span class="tick-rear" hidden></span>
        ${btn('rotate',angleIcon+'Vänd bomben','tick-rotate')}
      </div></div>`
  }

  const arrows=()=>`<div class="tick-variants">
    ${btn('modelPrev','‹','','aria-label="Föregående bomb"')}
    <span aria-live="polite"></span>
    ${btn('modelNext','›','','aria-label="Nästa bomb"')}
  </div>`
  const magnifier='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M10 6v8M6 10h8m1 1 7 7"/></svg>'
  const modelName=index=>'Nivå '+(index+1)+' · '+TickGame.models[index]
  const modelIndex=i=>(i+TickGame.models.length)%TickGame.models.length

  function landing(remote) {
    page('tick-home',`<section class="tick-intro">
      <div class="tick-pitch">
        <div class="tick-cap">${mode==='duo'?'Två i taget':mode==='air'?'Radiosignal':'Bevisrummet'} · 2–8 spelare</div>
        <h1>${logo}</h1>
        <p>${mode==='duo'?'En har frågan. En har bilden. Ni turas om i par och sista paret klipper en sladd.':mode==='air'?'Ställ in radion och lyssna efter koden i bruset. Tre gåtor och en final på signal.':mode==='live'?'Tre gåtor. Ett hemligt samtal. Hinner ni hitta koden och klippa på signal?':'Du har frågan. En kompis har bilden. Hinner ni klippa alla sladdar?'}</p>
        ${remote?'<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet</button></form>':btn('host',Art.icon('tv')+'Skapa TV-rum','primary big')}
        <div class="tick-start-links">
          ${btn('practice','Prova själv','tick-demo-link')}
          ${btn('training','Öva moment','tick-demo-link')}
        </div>
      </div>
      <div class="tick-showcase"><div class="tick-bomb"></div>
        ${btn('detail',magnifier+'<span>Närbild</span>','tick-detail','aria-label="Visa bomben i närbild"')}
        ${arrows()}
        <small></small>
      </div>
    </section>`)
    mount()
    let index = selectedLevel?selectedLevel-1:0
    let preview
    const draw = dir=>{
      index = modelIndex(index+dir)
      if (dir) {effect('lever');selectedLevel=index+1}
      preview = TickGame.start(4,Date.now(),null,index+1)
      const level=TickGame.levels[index]
      $('.tick-variants span').textContent = modelName(index)
      $('.tick-showcase small').textContent='Dra i sidled för att vrida · '+time(level.seconds+(withEvents()?TickEvents.extraSeconds:0))+' · −'+level.penalty+' s vid fel'
      bomb.turn(0)
      display(TickGame.view(preview,-1),level.seconds+(withEvents()?TickEvents.extraSeconds:0))
    }
    on('detail',()=>closeup(index,preview))
    on('modelPrev',()=>draw(-1))
    on('modelNext',()=>draw(1))
    on('practice',()=>practice(index))
    on('training',()=>drills(index))
    draw(0)
    if (!quickOpened && location.hash==='#tick-ovningar') {
      quickOpened=true
      drills(index)
    }
  }

  // En större visning av samma modell. Här skickas inget till rummet och
  // spelarnas aktuella etapp ändras aldrig. Startsidans nivåval är kvar.
  function closeup(index,initial) {
    page('tick-models',`<section class="tick-closeup">
      <div class="tick-detail-title">${logo}<span role="status"></span></div>
      <div class="tick-bomb" tabindex="0" role="group"></div>
      <div class="tick-detail-controls">
        ${arrows()}
        <div>
          ${btn('flip',angleIcon+'Vänd','', 'aria-label="Vänd bomben"')}
          ${btn('change','Byt variant')}
          ${btn('unlock','Lås upp','primary')}
        </div>
      </div>
    </section>`)
    if(!isFile)history.replaceState(null,'',location.pathname+'#tick-modeller')
    exitPractice()
    let preview=initial,stage=0
    const snip=i=>{
      if(i<0 || i>=preview.colors.length || preview.cut.includes(i))return
      preview.cut.push(i)
      effect('snip')
      if (done()) effect('won')
      show()
    }
    mount(snip)
    const object=$('.tick-closeup .tick-bomb')
    $('.tick-closeup').addEventListener('keydown',event=>{
      if(event.altKey || event.metaKey || event.ctrlKey || event.repeat || !/^[1-8]$/.test(event.key))return
      snip(Number(event.key)-1)
    })
    const done=()=>preview.cut.length===preview.colors.length
    const show=()=>{
      const visible=TickGame.view(preview,-1)
      const seconds=TickGame.levels[index].seconds
      $('.tick-variants span').textContent=modelName(index)
      const left=visible.colors.length-visible.cut.length
      const last=visible.cut.at(-1)
      const hint=last===undefined?'Dra för att vrida. Tryck på en sladd för att klippa.':
        left?'Sladd '+(last+1)+' klippt · '+left+' kvar':'Alla sladdar klippta'
      $('.tick-detail-title [role=status]').textContent=hint
      object.setAttribute('aria-label',modelName(index)+'. Klipp med siffertangenterna 1 till '+visible.colors.length+'. '+hint)
      button('unlock').textContent=stage===3 || done()?'Återställ':'Lås upp '+(stage+1)+'/3'
      bomb.update(seconds,done()?'won':'playing',done()?1:stage/4,{
        ...visible,serial:visible.roomHints.serial,count:visible.colors.length,
        module:['safe','pressure','signal','wires'][stage],active:true,
        compartment:stage===1?{mark:'Krona',pair:visible.roomHints.serial.slice(1)}:null,
        arrow:index===2?visible.roomHints.shift:undefined
      })
    }
    const change=(dir)=>{
      if(dir)index=modelIndex(index+dir)
      const last=preview
      const count=!dir && last?.colors.length===4 ? 8 : 4
      preview=TickGame.start(count,Date.now(),null,index+1)
      // Växla mellan de två utförandena även om slumpen gav samma igen.
      if(!dir && last)preview.seed=(preview.seed & ~1) | ((last.seed & 1) ^ 1)
      stage=0
      bomb.turn(0)
      effect('lever')
      show()
    }
    on('modelPrev',()=>change(-1))
    on('modelNext',()=>change(1))
    on('change',()=>change(0))
    on('flip',()=>{effect('dial');bomb.turn(bomb.side?0:1)})
    on('unlock',()=>{
      stage=stage===3 || done()?0:stage+1
      if(!stage)preview.cut=[]
      effect(stage?'unlock':'lever')
      show()
    })
    if(!preview)preview=TickGame.start(4,Date.now(),null,index+1)
    show()
  }

  function progress(t) {
    return t.modules.map((id,j)=>{
      if(j===t.skipped)return `<li class="skipped"><b>↷</b>${modules[id][0]} <small>−${TickEvents.skipCost} s</small></li>`
      const done = t.stage>j || t.status==='won'
      return `<li class="${done?'opened':t.stage===j?'current':''}"><b>${done?Art.icon('tick'):j+1}</b>${modules[id][0]}</li>`
    }).join('')
  }
  function resultHeading(t){
    if(t.live?.drill==='broadcast')return 'Radiosignal'
    if(t.live?.drill==='blackout')return 'Strömavbrott'
    if(t.modules.length===1&&current(t)!=='wires')return modules[current(t)][0]
    if(t.duos)return t.status==='won'?'Rätt sladd klippt':levelNames[t.level??0]+' · '+TickGame.models[t.model]
    return t.cut.length+' av '+t.colors.length+' klippta'
  }
  function resultStats(t){
    return t.mistakes+' fel'+(t.skipped===undefined?'':' · 1 gåta överhoppad')
  }
  function results(t) {
    const won = t.status==='won'
    const drill = t.modules.length===1 && current(t)!=='wires'
    return `<div class="tick-result" role="status">
      <div class="tick-cap">${resultHeading(t)}</div>
      <h2>${won?(t.live?.drill==='broadcast'?'Kod mottagen!':t.live?.drill==='blackout'?'Ljuset är tillbaka!':drill?'Låset öppet!':'Desarmerad!'):'Tiden är ute!'}</h2>
      <p>${won?time(Math.ceil(t.remainingMs/1000))+' kvar · ':''}${resultStats(t)}</p>
    </div>`
  }
  function turns(s,personal=false) {
    const {duos,stage,extraTask,live}=s.tick
    const name=i=>`<b>${esc(s.names[i])}</b>`
    const role=(i,label)=>`<li class="${s.online[i]?'':'pause'}">${Art.avatar(s.avatars[i])}
      <div><small>${label}${s.online[i]?'':' · Pausad'}</small>${name(i)}</div></li>`
    const queue=duos.slice(stage)
    if(extraTask&&(extraTask.after>stage||live))queue.splice(extraTask.after-stage,0,extraTask)
    const [{ask,show,kind},...rest]=queue
    const next=rest[0]
    const later=rest.find(pair=>pair.ask===s.i||pair.show===s.i)
    const [first,second]=kind==='radio'?['Radio','Kod']:kind==='uv'?['Samtal och kod','UV-lampa']:
      [stage===3?'Klipper':'Frågar','Har bilden']
    const job=pair=>pair.kind?'Du får ett extrauppdrag':
      pair.show===s.i?'Du hjälper '+name(pair.ask):'Du frågar '+name(pair.show)
    const after=personal?!later?'Din del är klar. Följ laget på TV:n.':
      `${later===next?'Nästa steg':'Din nästa tur'} · ${job(later)}`:
      next?`På tur · ${name(next.ask)} &amp; ${name(next.show)}`:'Sista paret · Ett klipp'
    return `<div class="duo-turns">
      <div class="tick-cap">Nu spelar</div>
      <ul class="tick-team">${role(ask,first)}${role(show,second)}</ul>
      <p>${after}</p>${personal?'':standIn(s)}</div>`
  }
  // Ett ensamt förslag kan inte godkännas. Då får värden hoppa över.
  function missing(s) {
    const {duos,stage,skip}=s.tick
    return skip&&duos?[duos[stage].ask,duos[stage].show].filter(i=>!s.online[i]):[]
  }
  const late=t=>t.remainingMs<=TickEvents.skipCost*1000
  function standIn(s) {
    return missing(s).length?btn('standIn','Hoppa över · −'+TickEvents.skipCost+' s','',
      late(s.tick)?'disabled title="För lite tid kvar"':''):''
  }
  function askStandIn(s) {
    const names=missing(s).map(i=>esc(s.names[i])).join(' och ')
    dialog('Hoppa över gåtan?',`<p>${names} har tappat kontakten. Laget går vidare direkt och klockan tappar ${TickEvents.skipCost} sekunder. Det går bara en gång per runda.</p>`,
      'Hoppa över',()=>request('tickSkip'))
  }
  function team(s) {
    const {tick:t} = s
    if(t.duos) return turns(s)
    const radio=t.live?.phase==='broadcast'&&t.live
    const a=t.live?.phase==='signal'&&t.live
    const total=a?t.cut.length:t.ready.length
    const caption=radio?(radio.tuned?'Signalen låst':'Söker signal'):total+' av '+s.names.length+(a?' klippta':' klara')
    return `<div class="tick-cap">${caption}</div>
      <ul class="tick-team">${s.names.map((name,i)=>{
        const ready = t.ready.includes(i), away = !s.online[i]
        const role=radio?(i===radio.tuner?'Radio':i===radio.writer?'Kod':''):a&&(ready?'Klippt':a.cutters.includes(i)?'Klipp':a.holders.includes(i)&&!a.steady.includes(i)?'Balans':a.reader===i?'Signal':'Håll')
        return `<li class="${ready?'ok':away?'pause':''}">${Art.avatar(s.avatars[i])}
          <b>${esc(name)}</b>${role&&!away?'<small>'+role+'</small>':Art.icon(ready?'tick':away?'wifi':'wait')}
          <span class="tick-sr">${ready?'Klar':away?'Pausad':'Spelar'}</span></li>`
      }).join('')}</ul>`
  }

  function showPenalty(seconds) {
    const object=$('.tick-object')
    if (!object) return
    object.querySelector('.tick-penalty')?.remove()
    const flash=document.createElement('span')
    flash.className='tick-penalty'
    flash.setAttribute('role','status')
    flash.textContent='−'+seconds+' s'
    object.append(flash)
    setTimeout(()=>flash.remove(),1550)
  }

  // Rummets gemensamma ledtrådar finns bara på värdskärmen och i övningen.
  function note(t) {
    return `<span class="tick-slip"><b>Kabelkort</b><span class="tick-pins">
      ${t.roomHints.cables.map((c,i)=>`<span><strong>${TickPanels.letters[i]}</strong> → <b>${c+1}</b></span>`).join('')}
      </span></span>`
  }
  function uv(t) {
    return '<span class="tick-uv-marks">'+TickGame.uvMarks(t.roomHints).map(index=>{
      const mark=TickGame.marks[index]
      return '<span>'+TickMini.symbol(mark)+'<b>'+mark+'</b></span>'
    }).join('')+'</span>'
  }
  const signs=TickProps.names
  function instrument(t){
    const type=TickLocks.get(t.roomHints.lock).prop
    if(!signs[type])return ''
    const face=TickProps.render(type,TickLocks.values(t.roomHints))
    return btn('instrument',face,'tick-instrument','aria-label="Förstora '+signs[type].toLowerCase()+'"')
  }
  function props(t) {
    return `<div class="tick-bench">
      <img src='games/tick/bord.jpg' alt="" decoding="sync" draggable="false">
      <button type="button" class="tick-plate" data-id="plate" aria-label="Förstora väggskylten">
        <small>BEVISRUM</small><b>${t.roomHints.wall}</b></button>
      ${instrument(t)}
      ${btn('uv',uv(t),'tick-uv','aria-label="Förstora UV-märkena"')}
      ${btn('note',note(t),'tick-note','aria-label="Förstora kabelkortet"')}</div>`
  }
  function bindProps(t) {
    const lock=TickLocks.get(t.roomHints.lock)
    const inLock=()=>current(snapshot||t)==='safe'
    on('instrument',()=>dialog(signs[lock.prop],'<div class="tick-prop lock-large">'+button('instrument').innerHTML+'</div><p>'+lock.help+'</p>'))
    on('note',()=>{
      effect('card')
      dialog('Lappen på bordet',`<div class="tick-prop">${note(t)}</div><p>${inLock()?lock.help:cableHelp(t)}</p>`)
    })
    on('plate',()=>dialog('Skylten på väggen',`<div class="tick-prop"><strong>${t.roomHints.wall}</strong></div><p>${inLock()?lock.help:t.level>=4?'Siffran anger hur många steg ni flyttar i sladdfinalen.':'Skylten visar numret på bevisrummet.'}</p>`))
    on('uv',()=>dialog('UV-märken på väggen',`<div class="tick-prop">${uv(t)}</div><p>${inLock()?lock.help:'Läs från vänster. Kompisen har siffrorna.'}</p>`))
    $('.tick-rear').textContent = 'Nr '+t.roomHints.serial
  }
  function television(s) {
    const t = s.tick, playing = t.status==='playing'
    if(bomb && t.status==='lost' && $('.tick-heaven')) return
    if (!bomb) {
      page('tick-tv',`<section class="tick-stage">
        ${props(t)}
        <div class="tick-left">
          <ol class="tick-steps"></ol>
        </div>
        ${scene()}
        <div class="tick-log">
          <div class="tick-log-title">${logo}<b>${t.level?'Nivå '+t.level+' · ':''}${TickGame.models[t.model]}</b></div>
          <div class="tick-right"></div>
        </div>
        <div class="tick-bottom"></div>
      </section>`)
      mount()
      bindProps(t)
    }
    const key = JSON.stringify([t.stage,t.status,t.ready,t.mistakes,s.online,t.live?.phase,t.live?.wave,t.live?.steady,t.live?.tuned,t.cut,late(t)])
    if (key===panelKey) return
    panelKey = key
    error('')
    $('.tick-steps').innerHTML = progress(t)
    const next=t.status==='won'&&t.level<TickGame.levels.length
    $('.tick-right').innerHTML = playing ? team(s) : results(t)+
      (next?btn('nextLevel','Välj nivå '+(t.level+1),'primary'):'')+btn('backLobby','Till lobbyn',next?'':'primary')
    on('standIn',()=>askStandIn(s))
    on('nextLevel',()=>request('reset',{...selection(),level:t.level+1}))
    on('backLobby',()=>request('reset'))
    const complex=current(t)==='wires'&&t.level>=3
    const direction=t.roomHints.shift>0?'→':'←'
    const rule=t.level===3?'Från lappens nummer · Följ pilen ett steg '+direction:
      'Baksidans sista siffra högre än skylten? Gå framåt. Annars bakåt.'
    const lead=t.lead||({
      pairs:'Jämför de fyra platserna. Följ regeln på mobilen.',
      gears:'Läs startvillkoret. Varje möte vänder riktningen.',
      switches:'Läs alla fyra pilarna i nummerordning.',
      punch:'Håll knappkortet stilla. Flytta bara bilden.',
      signal:'Vilka tre märken blinkar? Följ regeln på mobilen.'
    })[current(t)]
    const tip=t.grade&&lead?lead:modules[current(t)]?.[1]
    $('.tick-bottom').innerHTML = playing ? `<b>${current(t)==='safe'?TickLocks.get(t.lock).hint:complex?rule:t.live&&current(t)==='wires'?'Hitta din sladd. Lås valet och invänta signal.':tip}</b>
       <span>${complex?(t.level>=4?'Gå skyltens antal steg':'Efter '+t.colors.length+' kommer 1'):
        t.mistakes?'−'+(t.live?.damage??penalty(t)*t.mistakes)+' s för fel svar':'Fel svar kostar '+penalty(t)+' sekunder'}</span>` : ''
    exit(playing?'Till lobbyn':'',()=>dialog('Avbryt rundan?',
      '<p>Klockan stannar och alla behåller sina platser.</p>','Till lobbyn',()=>request('reset')))
  }

  function panel(s,send,hint) {
    const t=s.tick,done=t.ready.includes(s.i)
    if (!t.modules) {
      $('.tick-panel').innerHTML='<p>Ladda om TV-fliken och mobilerna för att få samma version av TICK!</p>'
      return
    }
    // När sista tången sluts byter gruppen uppdrag direkt. Låt det
    // bekräftade klippet synas på sin ursprungliga plats under bytet.
    const wire=snapshot?.live?.wire
    if(wire!=null&&t.cut.includes(wire)&&!snapshot.cut.includes(wire)&&
       (t.status!=='playing'||snapshot.live.wave!==t.live?.wave)){
      TickControls.showCut(wire)
    }
    if(t.live&&t.live.phase!=='puzzle'&&t.status==='playing'){
      const area=$('.tick-panel')
      if(t.live.waiting){
        const key=['wait',s.version,s.online].join('/')
        if(panelKey===key)return
        panelKey=key
        refreshControls=null
        area.dataset.turn='watch'
        area.innerHTML=`<div class="tick-top"><b>${t.live.phase==='broadcast'?'Radiosignal':'Strömavbrott'}${t.bonusSeconds?' · +'+t.bonusSeconds+' s':''}</b>
          <span role="timer">${time(Math.ceil(t.remainingMs/1000))}</span></div>${turns(s,true)}`
        return
      }
      delete area.dataset.turn
      panelKey=refreshControls=null
      return
    }
    const id=current(t), pair=t.duos?.[t.stage]
    // Behåll hjul, spår och valda sladdar när de andra spelarna gör något.
    // En vilande mobil kan ha missat lobbyn och vakna i en helt ny runda.
    const key=[s.version,t.status,t.stage,t.attempt,done,t.question,t.clue,s.i,pair&&s.i!==pair.ask&&s.i!==pair.show?s.online:''].join('/')
    if (key===panelKey) { refreshControls?.(t); return }
    panelKey=key
    error('')
    refreshControls=null
    const area=$('.tick-panel')
    if (t.status!=='playing') {
      area.innerHTML=results(t)+(hint?btn('retry','Prova ny bomb','primary'):'<p>Värden tar er till lobbyn.</p>')
      on('retry',()=>practice())
      return
    }
    const name=i=>hint&&!pair?Art.avatar(1)+'<strong>Lo</strong>':Art.avatar(s.avatars[i])+'<strong>'+esc(s.names[i])+'</strong>'
    if (id==='wires' && !t.live && snapshot && t.cut.length>snapshot.cut.length && (done || hint)) {
      TickControls.showCut(t.cut[hint?t.cut.length-1:t.ready.indexOf(s.i)])
    }
    const picture=hint?hint.clue:t.clue
    const myPicture=!pair||pair.show===s.i||hint
    const myQuestion=!pair||pair.ask===s.i
    const long=!['radar','pairs','route','punch'].includes(id)
    const pairedHint=!hint&&({
      sonar:'Be om nummer och ring. Tryck på din radar.',
      rover:'Vrid pilen. Tryck Gå för varje steg du hör.'
    })[id]
    const guide=myQuestion&&(id==='safe'?TickLocks.guide(t.lock,t.question):TickGame.guide(id,t.question))
    const question=guide?.prompt||(id==='punch'?'Vilket hål har båda korten?':TickGame.kits[id]?.ask?.(!!hint)||t.question)
    const instruction=guide?.hint||pairedHint||TickGame.kits[id]?.hint || {
      safe:TickLocks.get(t.lock).hint+(guide?.turns?' Justera orange hjul sist.':''),
      wires:t.level>=4?(hint?'Gå skyltens antal steg från lappen. Högre slutsiffra på baksidan? Framåt, annars bakåt.':'Från lappen · Gå skyltens antal steg'):t.level===3?'Från lappen · Ett steg med pilen':
          hint?'Se kabelkortet på bordet':'Se kabelkortet på TV:n',
      switches:'Fäll upp numren du får som svar',
      gears:'Räkna alla hjul. Varje möte vänder hållet.',
      pressure:'Dra visaren eller tryck på − och +',
      fuses:'Tryck på bokstäverna i rätt ordning',
      radio:hint?'Se märkena på väggen':'Se märkena på TV-väggen',
      punch:'Välj hålet som också finns hos kompisen',
      route:'Dra eller tryck på fem punkter'
    }[id]
    const count=t.modules.length===1?(id==='wires'?t.cut.length+1:''):t.stage+1
    area.dataset.turn=!pair?'all':hint?'demo':myQuestion?'ask':myPicture?'show':'watch'
    const top=`<div class="tick-top"><b>${count?count+'/4 · ':''}${modules[id][0]}${t.grade?'<small>'+gradeNames[t.grade]+'</small>':''}</b><span role="timer">${time(Math.ceil(t.remainingMs/1000))}</span></div>`
    if(!myPicture&&!myQuestion){
      area.innerHTML=top+turns(s,true)
      return
    }
    const card=myPicture?`<div class="tick-clue ${long?'wide':''}">
        <div class="tick-who">${id==='sluice'?(hint?'Ditt mål från':'Mål för'):hint?(id==='safe'?'Kort från':'Bild från'):['safe','rover','sonar','springs'].includes(id)?'Läs för':'Hjälp'} ${name(hint&&pair?pair.show:t.target)}</div>
        ${TickPanels.picture(id,picture)}
      </div>`:''
    const own=myQuestion?`<div class="tick-own">
        ${done?`<div class="tick-check" role="status">${Art.icon('tick')}${id==='wires'?(t.live?'Sladd vald!':'Klippt!'):'Rätt!'}</div><p>${hint?'Invänta nästa moment.':'Hjälp '+esc(s.names[t.target])+' med bilden ovan.'}</p>`:
          `${hint?'':`<div class="tick-who">Fråga ${name(t.source)}</div>`}
          <p class="tick-question">${esc(question)}</p>
          ${instruction?`<div class="tick-hint">${instruction}${id==='wires'&&t.live?' · Klipp senare':''}</div>`:''}
          <div class="tick-controls"></div>
          ${t.lastWrong===null?'':'<div role="status" class="tick-feedback miss">Fel · −'+penalty(t)+' s. Försök igen!</div>'}`}
      </div>`:''
    const prompt=hint&&pair?`${esc(s.names[pair.ask])} frågar · ${esc(s.names[pair.show])} har bilden`:
      myQuestion?'Läs upp frågan och välj svaret.':'Beskriv det som kompisen frågar efter.'
    const tip=id==='sluice'?(myQuestion?'':'Läs upp antal liter i A, B och C.'):prompt
    area.innerHTML=top+card+own+(pair&&tip?`<p class="duo-tip">${tip}</p>`:'')
    if(myPicture) TickGame.kits[id]?.activate?.(area.querySelector('.tick-picture'))
    if (!done&&myQuestion) {
      refreshControls=TickControls.mount(t,choice=>{
        if (performance.now()>=retryAt && performance.now()<deadline) send({choice,attempt:t.attempt})
      },()=>{
        if (hint) {
          main.dataset.lens='room'
          bomb.turn(1)
        } else request('inspect')
      },hint?prop=>{
        if(prop==='front'){
          main.dataset.lens='room'
          bomb.turn(0)
        }else button(prop)?.click()
      }:undefined)
      refreshControls?.(t)
    }
  }

  function step() {
    const t=snapshot
    if (!t) return
    TickLive.step()
    const seconds=Math.max(0,Math.ceil((t.status==='playing'?deadline-performance.now():t.remainingMs)/1000))
    const box=$('.tick-controls')
    if (box) box.inert=performance.now()<retryAt || !seconds
    if (previous===seconds) return
    // Hämta slutbilden i förväg så att alla hinner se porten när röken lättar.
    if (!skyImage && seconds<=40 && t.status==='playing') {
      skyImage=new Image()
      skyImage.fetchPriority='low'
      skyImage.src='games/tick/himmel.png'
    }
    if (!seconds && previous && t.status==='playing' && document.body.dataset.view!=='tick-demo')
      request('poll')
    if (bomb && previous && seconds>0 && seconds<previous && t.status==='playing')
      effect('clock',seconds)
    previous=seconds
    for (const timer of main.querySelectorAll('[role=timer]')) timer.textContent=time(seconds)
    main.classList.toggle('urgent',seconds<=15 && t.status==='playing')
    if (bomb) display(t,seconds)
  }

  // Behåll resultatknappen och rummet även när bordet försvinner.
  function heaven(t,party,animate) {
    if($('.tick-heaven'))return
    if(modal.open)modal.close()
    const control=button('backLobby')||button('again')||button('retry')
    const stage=main.firstElementChild
    if(!stage)return
    const people=party?party.names.map((name,j)=>[name,party.avatars[j]]):[['Du',0],['Lo',1]]
    const wing='<svg aria-hidden="true" viewBox="0 0 64 58"><path d="M62 50C38 57 23 50 21 42Q28 43 34 39C16 39 5 31 5 22Q14 26 24 24C9 19 3 12 3 2Q19 11 34 13Q60 16 62 50Z" fill="#fffdf3" stroke="#f1d89c" stroke-width="2"/></svg>'
    const sky=document.createElement('section')
    sky.className='tick-heaven'+(animate?' arriving':'')
    sky.innerHTML=`<div class="tick-result" role="status">
      <div class="tick-cap">00:00 · Tiden är ute</div>
      <h2>En himla smäll!</h2>
      <p>${resultHeading(t)} · ${resultStats(t)}</p>
      </div><div class="tick-angels" style="--souls:${people.length}">${people.map(([name,avatar],j)=>
        `<div class="tick-angel" style="--order:${j}"><div>${wing}${Art.avatar(avatar)}${wing}</div><b>${esc(name)}</b></div>`).join('')}</div>
      <div class="tick-return"></div>`
    const dock=sky.querySelector('.tick-return')
    if(control)dock.append(control)
    else dock.textContent='Värden tar er till lobbyn.'
    stage.inert=true
    main.append(sky)
  }
  function sync(t,i,party) {
    if (!t.modules) return
    const now=performance.now(), old=snapshot
    const changed=t.status!==old?.status || t.stage!==old?.stage ||
      t.live?.phase!==old?.live?.phase || t.live?.wave!==old?.live?.wave
    const snipped=t.cut.length>(old?.cut.length||0)
    deadline=now+t.remainingMs
    retryAt=now+(t.retryMs||0)
    snapshot=t
    const jumped=t.skipped!==undefined&&t.skipped!==old?.skipped
    const paid=(t.live?.spent||0)-(old?.live?.spent||0)+(jumped?TickEvents.skipCost:0)
    const aiming=bomb&&t.status==='playing'&&t.live?.phase==='blackout'&&t.live.seq!==old?.live?.seq
    if(aiming&&!changed&&previous!==null) display(t,previous)
    if (changed || snipped || t.mistakes>old?.mistakes || paid || !!t.live?.fault!==!!old?.live?.fault) {
      previous=null
      SoffSound.stop('clock')
    }
    main.dataset.status=t.status
    main.dataset.stage=t.stage
    main.dataset.module=current(t)
    main.dataset.instrument=current(t)==='safe'?TickLocks.get(t.lock).prop:''
    if(t.status==='playing'&&t.live?.phase==='blackout'&&bomb&&bomb.side)bomb.turn(0)
    if (changed && old) {
      bomb?.turn(0)
      main.dataset.lens=t.status==='lost'?'room':'panel'
      if (t.status==='lost' && button('toPanel')) button('toPanel').textContent='Se resultatet'
      if (modal.open && modal.querySelector('.tick-prop')) modal.close()
    }
    if (bomb && t.inspections && t.inspections!==old?.inspections) bomb.turn(1)
    if (old) {
      if (snipped) effect('snip')
      if(paid>0){effect('lever');showPenalty(paid)}
      if (t.status!=='playing' && changed) effect(t.status)
      else if (t.mistakes>old.mistakes && (i<0 || t.attempt>old.attempt)) {
        effect('error')
        showPenalty(t.live?.damage!==undefined?t.live.damage-(old.live?.damage||0):penalty(t)*(t.mistakes-old.mistakes))
      }
      else if (changed&&!jumped) effect(t.live?.phase==='blackout'?'blackout':old.live?.phase==='blackout'?'power':'unlock')
      else if (old.live?.fault&&!t.live?.fault) effect('power')
      else if (!snipped && (i<0 ? t.ready.length>old.ready.length : t.ready.includes(i) && !old.ready.includes(i))) effect('ready')
    }
    step()
    if(changed && t.status==='lost'){
      const animate=!!old&&!document.hidden
      if(animate) TickBlast.play(bomb?$('.tick-bomb'):$('.tick-panel'))
      heaven(t,party,animate)
    }
  }
  function render(s) {
    // En vilande flik kan gå direkt från en slutscen till en ny runda.
    if (snapshot && (snapshot.seed!==s.tick.seed || snapshot.model!==s.tick.model ||
        snapshot.modules[0]!==s.tick.modules?.[0] ||
        (snapshot.status!=='playing' && snapshot.status!==s.tick.status))) stop()
    const started=!snapshot
    if (s.i<0) {
      if(started){
        selectedLevel=s.tick.level??0
        mode=s.tick.duos||!showGroupModes?'duo':s.tick.live?.air?'air':s.tick.live?'live':undefined
      }
      television(s)
    }
    else {
      if (started) {
        page('tick-phone','<section class="tick-panel"></section>')
        theme()
        exit('')
      }
      $('#roomcode').textContent=s.names[s.i]
      panel(s,value=>request('tick',value))
    }
    if (started && s.tick.modules) interval=setInterval(step,100)
    sync(s.tick,s.i,s)
    TickLive.update(s,value=>request('tick',value))
  }

  let quickOpened=false
  function openExercise(hash) {
    if(!quickOpened && hash==='#tick-modeller'){
      quickOpened=true
      closeup(TickGame.models.length-1)
      return true
    }
    if (!quickOpened && hash==='#tick-explosion') {
      quickOpened=true
      previewBlast()
      return true
    }
    const prop={'#tick-kodlas-skylt':'sign','#tick-kodlas-ur':'clock','#tick-kodlas-spar':'tracks',
      '#tick-kodlas-skiva':'disc','#tick-kodlas-lampor':'lamps'}[hash]
    const id=prop?'safe':{'#tick-slussen':'sluice','#tick-radio':'broadcast','#tick-robotarm':'rover','#tick-djupsokning':'sonar','#tick-fjadrar':'springs',
      '#tick-sladdar':'wires','#tick-kodlas':'safe','#tick-stromavbrott':'blackout',
      '#tick-samtal':'blackout','#tick-balans':'finale','#tick-final':'finale'}[hash]
    if (quickOpened || !id) return false
    quickOpened=true
    practice(undefined,id,prop)
    return true
  }

  function exitPractice() {
    exit('Till start',()=>{
      if (!isFile) history.replaceState(null,'',location.pathname+'#tick')
      exit('')
      home()
    })
  }

  // En egen femsekunders provvisning går aldrig via spelrummet.
  function previewBlast() {
    const g=TickGame.exercise('wires')
    const view=()=>TickGame.view(g,-1)
    page('tick-demo',`<section class="tick-preview">
      ${scene()}
      <div class="tick-countdown"></div>
    </section>`)
    exitPractice()
    mount()
    $('.tick-rear').textContent='Nr '+g.roomHints.serial
    display(view(),5)
    const controls=$('.tick-countdown')
    controls.innerHTML=btn('detonate','Starta nedräkning · 5 s','primary')
    on('detonate',()=>{
      controls.innerHTML='<span role="status">Nedräkning …</span>'
      g.deadline=Date.now()+5000
      sync(view(),-1)
      effect('clock',5)
      interval=setInterval(()=>{
        if (!TickGame.expire(g)) return step()
        clearInterval(interval)
        controls.innerHTML=btn('again','Prova en ny bomb','primary')
        on('again',previewBlast)
        sync(view(),-1)
      },50)
    })
  }

  const categories=TickGame.categories
  let lastCategory=5
  // Öva den vanligaste svårigheten på nivån. Alla frågetyper har
  // fortfarande samma tre minuter i en enskild övning.
  const practiceGrade=model=>TickGame.grades(model===undefined?undefined:model+1)[1]
  function drills(model,active) {
    const here=categories.findIndex(([,ids])=>ids.includes(active))
    if (here!==-1) lastCategory=here
    const title=['Välj en övning','Öva kluriga gåtor','Öva svåra gåtor'][practiceGrade(model)]
    dialog(title,`<div class="tick-drill-tabs" role="group" aria-label="Typ av gåta">
        ${categories.map(([name],i)=>btn('group'+i,name)).join('')}
      </div>
      <div class="tick-drills"></div>
      <div class="tick-extras">
        ${btn('drill-broadcast','Radiosignal')}${btn('drill-blackout','Strömavbrott')}${btn('drill-finale','På min signal')}
        ${btn('drill-wires','Sladdar')}${btn('blast','Se explosionen')}
        ${btn('full-round','Spela en hel runda','primary')}
      </div>`)
    const action=(id,fn)=>{modal.querySelector('[data-id="'+id+'"]').onclick=fn}
    const choose=id=>{modal.close();practice(model,id)}
    const tabs=modal.querySelectorAll('.tick-drill-tabs button')
    function select(i) {
      lastCategory=i
      tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
      const ids=categories[i][1]
      $('.tick-drills').innerHTML=ids.map(id=>btn('drill-'+id,modules[id][0])).join('')
      for (const id of ids) action('drill-'+id,()=>choose(id))
    }
    tabs.forEach((b,i)=>{b.onclick=()=>select(i)})
    select(lastCategory)
    for(const id of ['wires','broadcast','blackout','finale']) action('drill-'+id,()=>choose(id))
    action('full-round',()=>choose())
    action('blast',()=>{modal.close();previewBlast()})
    $('#cancel').textContent=document.body.dataset.view==='tick-demo'?'Fortsätt spela':'Till start'
  }

  function practice(selectedModel,exercise,prop) {
    const level=selectedModel===undefined?undefined:selectedModel+1
    const grade=practiceGrade(selectedModel)
    const g=exercise?
      TickGame.exercise(exercise,selectedModel,Date.now(),exercise==='broadcast'?previousRadio:practiceLocks,prop,grade):
      TickGame.start(level>=3||mode==='duo'?4:2,Date.now(),previousDemo,level,mode,extra,true)
    if(exercise==='broadcast')previousRadio=TickGame.history(g,previousRadio)
    if(exercise==='safe'){
      practiceLocks=TickLocks.keep(practiceLocks,g.roomHints.lock)
      RoomClient.save(lockKey,practiceLocks)
    }
    if (!exercise) {
      if (level) selectedLevel=level
      previousDemo=TickGame.history(g,previousDemo)
    }
    const tv=TickGame.view(g,-1)
    page('tick-demo',`<section class="tick-practice">
      <div class="tick-coach">
        ${props(tv)}
        ${scene()}
        ${btn('toPanel','Till kontrollen','tick-lens')}
      </div>
      <div class="tick-player">
        <div class="tick-demo-head">${btn('training','Öva moment ▾','tick-training')}
        ${btn('toRoom',icon+'Se bordet','tick-lens')}</div>
        <section class="tick-panel"></section>
      </div>
    </section>`)
    main.dataset.lens='panel'
    on('toRoom',()=>{main.dataset.lens='room'})
    on('toPanel',()=>{main.dataset.lens='panel'})
    on('training',()=>drills(g.model,g.modules[g.stage]))
    exitPractice()
    mount()
    bindProps(tv)
    let turn=0
    const operator=()=>g.live?.solo?0:g.duos?.[g.stage].ask??0
    function send(value){
      if(g.status!=='playing') return
      try{
        if(TickGame.answer(g,operator(),value)) turn++
        refresh()
      }catch(e){error(e.message)}
    }
    function refresh() {
      const i=exercise==='wires'?g.ready.length:operator()
      let t=TickGame.view(g,i)
      // Lo väljer sin sladd när spelaren är klar. Övriga svar är färdiga
      // från start. I soloövningar får spelaren prova alla specialroller.
      if(!g.duos && exercise!=='wires' && t.status==='playing' && (!t.live||t.live.phase==='puzzle') &&
          (current(t)!=='wires'||t.ready.includes(0))){
        for(let j=1;j<g.order.length;j++){
          if(g.ready.includes(j)) continue
          const other=TickGame.view(g,j)
          const clue=TickGame.view(g,other.source).clue
          const choice=TickGame.solve(current(t),other.question,clue,tv.roomHints)
          if(TickGame.answer(g,j,{choice,attempt:other.attempt})){
            turn++
            return refresh()
          }
        }
        t=TickGame.view(g,i)
      }
      const s={tick:t,i,version:turn,names:g.duos?['Lo','Kim','Sam','Bo']:['Du','Lo'],avatars:[0,1,2,3]}
      const partner=Number.isInteger(t.source)?TickGame.view(g,t.source):{}
      panel(s,exercise==='wires'?value=>{TickGame.answer(g,i,value);refresh()}:send,partner)
      sync({...t,roomHints:tv.roomHints},i)
      TickLive.update(s,send)
      if (!exercise && t.status!=='playing' && t.level) {
        const next=t.status==='won'&&t.level<TickGame.levels.length
        button('retry').textContent=next?'Spela nivå '+(t.level+1):'Försök igen'
        on('retry',()=>practice(next?g.model+1:g.model))
      }
      if (exercise && t.status!=='playing') {
        button('retry').textContent='Öva igen'
        on('retry',()=>practice(selectedModel,exercise))
      }
    }
    refresh()
    interval=setInterval(()=>{
      const fault=g.live?.fault
      if(TickGame.expire(g)||fault!==g.live?.fault) refresh()
      else step()
    },100)
  }
  return {home:landing,render,help,icon,stop,theme,openExercise,levelMenu,bindLevels,selection,configure,summary,logo,poster}
})()
