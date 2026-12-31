'use strict'
const KlurUI=(()=>{
  const mark='<svg class="icon" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M2 16Q16-5 30 16Q16 37 2 16Z"/><circle cx="16" cy="16" r="6.8"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>'
  const labels=['7–9 år','10–12 år','13+ år']
  const letters='ABCD'
  const {Workshop}=KlurBank
  const settings={...KlurGame.defaults}
  let round,interval,soloHistory=[]
  const selection=()=>({...settings})
  function stop(){
    if (round) SoffSound.stop('clock')
    clearInterval(interval)
    round=null
    delete document.body.dataset.klur
  }
  function style(){
    document.body.dataset.klur=''
    $('meta[name="theme-color"]').content='#efe7ff'
  }
  function help(){
    dialog('Så spelar ni Klurklubben',`<ol class="guide">
      <li><b>Titta på TV:n.</b> Lös frågan på egen hand. Alla får samma uppgift.</li>
      <li><b>Svara på mobilen.</b> Tryck på ett svar eller lös pusslet och välj Skicka svar. Du kan ändra dig tills facit visas.</li>
      <li><b>Värden</b> kan ge en ledtråd och visa facit när alla svarat. Annars visas facit när tiden är ute.</li>
      <li><b>En poäng</b> för varje rätt. Lika många rätt ger delad plats.</li>
    </ol>`)
  }

  // Ett litet optiskt pussel på omslaget. Samma färger återkommer i svaren.
  const cover=`<svg aria-hidden="true" class="hero klur-cover" viewBox="0 0 600 480" fill="none" stroke="#241b46" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <pattern id="kkdots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="#241b46" stroke="none"/></pattern>
      <pattern id="kklines" width="14" height="14" patternTransform="rotate(34)" patternUnits="userSpaceOnUse"><path d="M1 0v14" stroke-width="3"/></pattern>
      <path id="kkstar" d="M0-29Q2-3 25 0Q3 3 0 29Q-3 3-25 0Q-3-3 0-29Z"/>
    </defs>
    <circle cx="315" cy="248" r="211" fill="url(#kkdots)" stroke="none"/>
    <g transform="translate(134 266) rotate(-23)">
      <rect x="-72" y="-144" width="201" height="263" rx="14" fill="#241b46"/>
      <rect x="-79" y="-152" width="201" height="263" rx="14" fill="#ffda54"/>
      <path d="M-50 13L9-71H68L9 13Z" fill="#ff94b1"/><path d="M-50 13h59l30 48h-60Z" fill="#fffdf3"/>
      <path d="M-53-116h30m-15-15v30" />
    </g>
    <g transform="translate(430 228) rotate(23)">
      <rect x="-95" y="-101" width="209" height="276" rx="15" fill="#241b46"/>
      <rect x="-103" y="-111" width="209" height="276" rx="15" fill="#78e0c3"/>
      <path d="M-50-76h128V135H-50Z" fill="url(#kklines)"/>
      <circle cx="21" cy="37" r="51" fill="#fffdf3"/>
      <path d="M44 21q0-24-21-24T2 17m42 4q0 12-22 20v5m0 15v2" stroke-width="11"/>
    </g>
    <g transform="translate(291 241) rotate(-6)">
      <rect x="-123" y="-163" width="258" height="354" rx="16" fill="#241b46"/>
      <rect x="-132" y="-174" width="258" height="354" rx="16" fill="#835cf3"/>
      <rect x="-117" y="-158" width="228" height="322" rx="10" stroke-width="3" stroke="#fffae9"/>
      <use href="#kkstar" x="-76" y="-112" fill="#ffda54"/><use href="#kkstar" x="70" y="116" fill="#ffda54"/>
      <path d="M-107 8Q0-130 103 8Q0 148-107 8Z" fill="#241b46"/>
      <path d="M-107-2Q0-142 103-2Q0 129-107-2Z" fill="#fffdf3"/>
      <circle cx="-3" cy="-2" r="59" fill="#ffabbe"/><circle cx="-3" cy="-2" r="38" fill="#241b46"/>
      <circle cx="12" cy="-17" r="14" fill="white" stroke="none"/>
      <path d="M-4-85v-25M30-80l13-21M-38-81l-9-17M-3 82v24M31 77l11 18M-37 77l-12 21"/>
    </g>
    <use href="#kkstar" x="510" y="76" fill="#ffda54"/><use href="#kkstar" x="112" y="417" fill="#ff94b1"/>
    <path d="M78 83l-22-20m44 5l-8-28M54 101l-27-4m502 283l29 18m-49 4l16 28"/>
  </svg>`

  function menu(){
    return btn('klurOptions',KlurGame.packs[settings.pack]+' · '+labels[settings.level-1]+' · '+settings.count+' frågor · '+settings.seconds+' s '+icon('arrow'),'klur-options')
  }
  function bindMenu(refresh){
    style()
    on('klurOptions',()=>{
      const select=(key,label,values)=>`<label>${label}<select name="${key}">${values.map(([id,text])=>`<option value="${id}" ${settings[key]===id?'selected':''}>${text}</option>`).join('')}</select></label>`
      dialog('Välj runda',`<section class="klur-settings">
        ${select('level','Nivå',labels.map((v,i)=>[i+1,v]))}
        ${select('pack','Innehåll',Object.entries(KlurGame.packs))}
        ${select('count','Frågor',[[5,'5 frågor'],[10,'10 frågor']])}
        ${select('seconds','Tid per fråga',[25,40,60].map(n=>[n,n+' sekunder']))}
      </section>`,'Klar',()=>{
        for (const el of modal.querySelectorAll('select')) settings[el.name]=el.name==='pack'?el.value:Number(el.value)
        refresh()
      })
    })
  }
  let goHome
  function home(remote,refresh){
    goHome=refresh
    exit('')
    page('klur-home',`<div class="welcome">
      <div class="intro">
        <div class="meta">${icon('group')}1–8 spelare<i></i>${icon('phone')}En mobil var</div>
        <h1>Klurklubben</h1>
        <p>Kan du lita på dina ögon? Lös bildgåtor, bygg pussel och avslöja synvillor.</p>
        ${remote?'<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet'+icon('arrow')+'</button></form>':btn('host',icon('tv')+forward('Skapa TV-rum'),'primary big')}
        <div class="alternatives">${btn('solo',mark+'Prova själv')}</div>
        <div class="klur-preset">${menu()}</div>
      </div>
      ${cover}
    </div>`)
    bindMenu(refresh)
    on('solo',practice)
  }

  function practice(){
    const game=KlurGame.start(1,Date.now(),selection(),soloHistory)
    let version=1
    function send(op,value){
      if(KlurGame.expire(game,Date.now())) version++
      else if(op!=='poll'){
        if(KlurGame.act(game,op==='klur'?0:-1,op,value,Date.now())) version++
        if(op==='klur'){
          KlurGame.act(game,-1,'reveal',null,Date.now())
          version++
        }
      }
      const klur=KlurGame.view(game,0,Date.now())
      if(klur.id && soloHistory.at(-1)!==klur.id) soloHistory=[...soloHistory.filter(id=>id!==klur.id),klur.id]
      render({i:0,names:['Du'],avatars:[0],klur,version},send)
    }
    send('poll')
  }

  const category={ord:'Ordpar',luring:'Luring',tal:'Talserie',logik:'Logik',monster:'Mönster',rum:'Rumsuppfattning',
    gata:'Gåta',deckare:'Minimysterium',vardag:'Tankevurpa',ordlek:'Ordlek'}
  function picture(q,t,player) {
    if(t.phase==='study') return q.before
    const solved=t.phase==='reveal'
    if (q.interactive) {
      if (!solved && player) return ''
      const solution=t.right?t.pick:q.example
      return solved?Workshop.board(q,solution,'solution'):Workshop.board(q)
    }
    if(q.diagram) return KlurBank.board(q.diagram,t.variant)
    if(q.picture) return solved?q.solution:q.picture
    return q.clue?`<strong class="klur-clue">${esc(q.clue)}</strong>`:''
  }
  function options(q,t,host){
    if(q.interactive || t.phase==='study') return ''
    const solved=t.phase==='reveal'
    const content=t.choices.map((choice,j)=>{
      const label=`<b>${letters[j]}</b><span>${q.visual?KlurBank.symbol(choice,t.variant):esc(choice)}</span>`
      if(host || solved) return `<div class="klur-alt ${t.answer===j?'klur-correct':''}">${label}${solved && t.answer===j?icon('tick'):''}</div>`
      return btn('pick'+j,label,'klur-alt','aria-pressed="'+(j===t.pick)+'"')
    }).join('')
    const long=!q.visual && t.choices.some(c=>c.length>12 || /[^ -]{7}/.test(c))
    return `<div class="klur-choices ${long?'klur-long':''}">${content}</div>`
  }
  function next(t){
    return btn('klurNext',forward(t.index+1===t.total?'Se resultat':'Nästa fråga'),'primary')
  }
  function scoreboard(s,final){
    const t=s.klur
    const list=s.names.map((name,i)=>({name,i,score:t.scores[i]}))
    if(final) list.sort((a,b)=>b.score-a.score)
    return `<div class="klur-people">${list.map(({name,i,score})=>{
      const rank=1+list.filter(p=>p.score>score).length
      const status=final?rank===1?'winner':'':t.correct?.[i]?'right':''
      return `<div class="${status}">${final?'<b>'+rank+'.</b>':''}${avatar(s.avatars[i])}
        <span>${esc(name)}</span>${!final && status?icon('tick'):''}<b>${score} p</b></div>`
    }).join('')}</div>`
  }
  function result(s,solo){
    const {scores,total}=s.klur, top=Math.max(...scores)
    const winners=s.names.filter((_,i)=>scores[i]===top)
    const title=solo?top+' av '+total+' rätt':winners.length>1?'Delad seger!':esc(winners[0])+' vann!'
    return `<section class="klur-final">
      <div class="eyebrow">${mark}Klurklubben · ${total} frågor</div>
      <h2>${title}</h2>${scoreboard(s,true)}
      ${solo?btn('more',forward('Spela igen'),'primary'):s.i<0?btn('lobby',forward('Till lobbyn'),'primary'):'<p>Värden tar er till lobbyn.</p>'}
    </section>`
  }
  function content(s,q,solo){
    const t=s.klur, host=s.i<0, reveal=t.phase==='reveal', study=t.phase==='study'
    const art=picture(q,t,!host)
    const heading=study?'Minns bilden!':q.q
    const title=q.title||category[q.cat]||'Klurklubben'
    const status=host?'Facit':t.right?'Rätt!':t.pick===null?'Tiden är ute':'Inte riktigt'
    const controls=reveal?`<div class="klur-feedback"><b>${status}${host?'':' · '+t.scores[s.i]+' p'}</b>
      <p>${esc(q.why)}</p></div>${solo||host?next(t):'<p>Vänta på nästa fråga.</p>'}`:
      study?'<p>Snart får du se en ny bild.</p>':
      `<p class="klur-hint" hidden></p>
      ${!host && q.interactive?Workshop.form(q,round.editor,t.pick):''}
      ${!host?'<p class="klur-received" role="status"></p>':''}
      ${host||solo?'<div class="klur-nav">'+btn('hint','Ledtråd')+(host?btn('reveal','Visa facit','primary','disabled'):'')+'</div>':''}`
    return `<section class="klur-round ${host?'klur-tv':'klur-player'} ${q.interactive?'klur-build':''} ${study?'klur-study':''} ${reveal?'klur-solved':''}">
      <div class="klur-bar">
        <span>${mark} ${t.index+1} / ${t.total}</span>
        <strong>${esc(title)}</strong>
        ${reveal?'<span>Facit</span>':'<span role="timer"></span>'}
      </div>
      <div class="klur-body">
        <div class="klur-question">
          <h2 class="${heading.length>110?'wordy':''}">${esc(heading)}</h2>
          ${art?'<div class="klur-art">'+art+'</div>':''}
        </div>
        <div class="klur-input">
          ${options(q,t,host)}
          ${host && !study && !reveal?'<p class="klur-count" role="status"></p>':''}
          ${controls}
        </div>
      </div>
      ${host && reveal?scoreboard(s,false):''}
    </section>`
  }
  function sync(t) {
    if(t.phase!=='question') return
    const {q,solo,host}=round
    if(host){
      const count=t.ready.filter(Boolean).length
      $('.klur-count').textContent=count+' av '+t.ready.length+' har svarat'
      button('reveal').disabled=count<t.ready.length
    }else{
      const changed=t.edit!==round.edit
      if(changed && round.edit!==undefined && !solo) SoffSound.effect('ready')
      if(changed && q.interactive && round.edit!==undefined) Workshop.update(q,round.editor,t.pick)
      round.edit=t.edit
      round.pick=t.pick
      if(!q.interactive) t.choices.forEach((_,i)=>button('pick'+i).setAttribute('aria-pressed',String(t.pick===i)))
      $('.klur-received').textContent=t.pick===null?(q.interactive?'':'Välj ditt svar'):'Mottaget! Du kan ändra dig.'
    }
    if(t.hint) {
      $('.klur-hint').textContent='Ledtråd · '+q.hint
      $('.klur-hint').hidden=false
      if(button('hint')) button('hint').hidden=true
    }
  }
  function countdown(){
    const r=round
    if(!r)return
    const time=Math.max(0,Math.ceil((r.deadline-performance.now())/1000))
    if(r.left===time) return
    $('.klur-bar [role=timer]').textContent=time+' s'
    $('.klur-bar').classList.toggle('last',time<=5)
    $('.klur-input').inert=!time
    if((r.host||r.solo) && time>0 && time<=5 && r.left>time) SoffSound.effect('tock')
    r.left=time
    if(!time) r.send('poll')
  }
  function render(s,practiceSend){
    const t=s.klur, host=s.i<0, solo=!!practiceSend, send=practiceSend||request
    const key=[s.version,t.phase,t.id,t.index,t.variant].join('/')
    const deadline=performance.now()+t.remaining
    if(!host && !solo) $('#roomcode').textContent=s.names[s.i]
    if(round?.key===key) {
      round.deadline=deadline
      sync(t)
      return
    }
    const before=round
    if(modal.open) modal.close()
    page(host?'klur-tv':solo?'klur-demo':'klur-phone','')
    style()
    if(solo) exit('Till start',goHome)
    else if(host && t.phase!=='final') exit('Till lobbyn',()=>dialog('Avbryt rundan?',
      '<p>Poängen nollställs. Alla behåller sina platser.</p>','Till lobbyn',()=>request('reset')))
    else exit('')
    const q=t.id && KlurBank.get(t.id,t.variant)
    const r=round={key,q,host,solo,send,deadline}
    if(t.phase==='final'){
      main.innerHTML=result(s,solo)
      on('more',practice)
      on('lobby',()=>request('reset'))
      if(before) SoffSound.effect('ready')
      return
    }
    if(q.interactive && !host) r.editor=Workshop.editor(q,t.pick)
    main.innerHTML=content(s,q,solo)
    if(t.phase==='reveal'){
      if(before) SoffSound.effect(host?'stamp':t.right?'ready':'error')
      on('klurNext',()=>send('next'))
      return
    }
    on('hint',()=>send('hint'))
    on('reveal',()=>send('reveal'))
    if(!host && t.phase==='question'){
      const submit=pick=>{ if(r===round && r.left>0) send('klur',{pick,edit:r.edit}) }
      t.choices.forEach((_,j)=>on('pick'+j,()=>submit(j)))
      if(q.interactive) $('.klur-input').onclick=e=>{
        const target=e.target.closest('[data-build]')
        if(!target || target.disabled || r!==round) return
        const action=target.dataset.build
        if(action==='send') return submit(r.editor.value)
        if(Workshop.change(q,r.editor,action)){
          SoffSound.effect('pick')
          Workshop.update(q,r.editor,r.pick,e.detail?null:action)
        }
      }
    }
    sync(t)
    if(before && (host||solo)) SoffSound.effect('card')
    interval=setInterval(countdown,100)
    countdown()
  }
  return {home,help,icon:mark,menu,bindMenu,selection,render,stop}
})()
