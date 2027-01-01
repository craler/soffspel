'use strict'
const KlurUI=(()=>{
  const mark='<svg class="icon" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M2 16Q16-5 30 16Q16 37 2 16Z"/><circle cx="16" cy="16" r="6.8"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>'
  const labels=['7–9 år','10–12 år','13+ år']
  const letters='ABCD'
  const {Workshop}=KlurBank
  const settings={...KlurGame.defaults}
  let round,interval,soloHistory=[]
  // Facit byggs upp i tre steg: svaren, trumvirveln och lösningen.
  // Pallen kröner trean, tvåan och vinnaren. Tiderna räknas från värdens klocka.
  const truthAt=2500, crownAt=3600
  const party=['#80f4d0','#ffdf77','#ff9fc4','#b9a0ff','#ffffff']
  const selection=()=>({...settings})
  function stop(){
    if (round) SoffSound.stop('clock')
    clearInterval(interval)
    round?.cues?.forEach(clearTimeout)
    round=null
    delete document.body.dataset.klur
  }
  function style(){
    document.body.dataset.klur=''
    $('meta[name="theme-color"]').content='#191338'
  }
  function help(){
    dialog('Så spelar ni Klurklubben',`<ol class="guide">
      <li><b>Titta på TV:n.</b> Lös frågan på egen hand. Alla får samma uppgift.</li>
      <li><b>Svara på mobilen.</b> Tryck på ett svar eller lös pusslet och välj Skicka svar. Du kan ändra dig tills facit visas.</li>
      <li><b>Värden</b> kan ge en ledtråd och visa facit när alla på plats har svarat. Annars visas facit när tiden är ute.</li>
      <li><b>En poäng</b> för varje rätt. Lika många rätt ger delad plats.</li>
    </ol>`)
  }

  // Klubbens tre kort. Ögat och omloppsbanorna hör ihop med symbolen i frågeraden.
  const cover=`<svg aria-hidden="true" class="hero klur-cover" viewBox="0 0 640 500" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="kkpurple" x1="0" x2=".8" y1="0" y2="1">
        <stop stop-color="#b497ff"/><stop offset=".45" stop-color="#8056f5"/><stop offset="1" stop-color="#45279d"/>
      </linearGradient>
      <linearGradient id="kkmint" x1=".2" x2=".8" y1="0" y2="1">
        <stop stop-color="#cbffea"/><stop offset=".52" stop-color="#72efd1"/><stop offset="1" stop-color="#3e9fab"/>
      </linearGradient>
      <linearGradient id="kkgold" x1="0" x2=".9" y1="0" y2="1">
        <stop stop-color="#fff5a8"/><stop offset=".65" stop-color="#ffbb51"/><stop offset="1" stop-color="#f3817a"/>
      </linearGradient>
      <path id="kkstar" d="M0-29Q2-3 25 0Q3 3 0 29Q-3 3-25 0Q-3-3 0-29Z"/>
    </defs>
    <g stroke="#c3b4ff" stroke-width="1.5" opacity=".58">
      <ellipse cx="320" cy="250" rx="324" ry="159" transform="rotate(-18 320 250)"/>
      <circle cx="320" cy="250" r="231" stroke-dasharray="2 12" stroke-width="3"/>
    </g>
    <g fill="#f3e7ff">
      <use href="#kkstar" transform="translate(121 78) scale(.83)"/>
      <use href="#kkstar" transform="translate(517 425) scale(.56)"/>
      <use href="#kkstar" transform="translate(39 367) scale(.36)"/>
      <use href="#kkstar" transform="translate(554 78) scale(.44)"/>
      <circle cx="606" cy="213" r="7"/><circle cx="149" cy="61" r="4"/>
      <circle cx="67" cy="407" r="4"/><circle cx="405" cy="31" r="4"/>
    </g>
    <g transform="translate(199 281) rotate(-27)">
      <rect x="-111" y="-141" width="225" height="292" rx="25" fill="#944167"/>
      <rect x="-111" y="-150" width="225" height="292" rx="25" fill="url(#kkgold)" stroke="#ffedac" stroke-width="3"/>
      <rect x="-98" y="-137" width="199" height="266" rx="15" stroke="#fff9e6" stroke-width="2.5"/>
      <g transform="translate(-22 -2)"><path d="M0-60l56 32L0 4l-56-32Z" fill="#fffdf3"/>
        <path d="M-56-28L0 4v66l-56-33Z" fill="#6f3886"/><path d="M0 4l56-32v65L0 70Z" fill="#ed637d"/></g>
      <use href="#kkstar" transform="translate(-73 -110) scale(.47)" fill="#932e70"/>
    </g>
    <g transform="translate(446 263) rotate(24)">
      <rect x="-111" y="-141" width="222" height="292" rx="25" fill="#26668f"/>
      <rect x="-111" y="-150" width="222" height="292" rx="25" fill="url(#kkmint)" stroke="#cdfff2" stroke-width="3"/>
      <rect x="-98" y="-137" width="196" height="266" rx="15" stroke="#fff" stroke-width="2.5"/>
      <g stroke="#263062" stroke-width="16" transform="translate(31 -4)">
        <path d="M-30-28C-25-77 48-56 26-15C18 1 4-6 4 19M4 47v2"/>
      </g>
      <use href="#kkstar" transform="translate(71 -108) scale(.47)" fill="#107b8a"/>
    </g>
    <g transform="translate(312 243) rotate(-6)">
      <rect x="-135" y="-176" width="279" height="382" rx="32" fill="#1c1655" opacity=".5"/>
      <rect x="-138" y="-183" width="276" height="378" rx="28" fill="#382083" stroke="#18133e" stroke-width="3"/>
      <rect x="-138" y="-192" width="276" height="378" rx="28" fill="url(#kkpurple)" stroke="#dfcaff" stroke-width="4"/>
      <rect x="-125" y="-179" width="250" height="352" rx="18" stroke="#ebe4ff" stroke-width="2.5"/>
      <g stroke="#e5d6ff" stroke-width="2">
        <circle r="112" opacity=".55" stroke-dasharray="1 9" stroke-width="4"/>
        <path d="M-45-88Q0-117 45-88M-45 88Q0 117 45 88"/>
      </g>
      <g fill="#ffe38b">
        <use href="#kkstar" transform="translate(-93 -145) scale(.79)"/>
        <use href="#kkstar" transform="translate(93 141) scale(.79)"/>
      </g>
      <path d="M-104 0Q0-145 104 0Q0 145-104 0Z" fill="#fffcf5" stroke="#21134f" stroke-width="8"/>
      <g class="klur-iris">
        <circle r="53" fill="url(#kkmint)" stroke="#271957" stroke-width="7"/>
        <circle r="35" fill="#1c1448"/><circle cx="16" cy="-19" r="12" fill="white"/>
        <circle cx="-16" cy="13" r="6" fill="#c6fffe"/>
      </g>
      <g stroke="#fff3c9" stroke-width="5"><path d="M0-122v-30M-22-119l-8-16M22-119l8-16M0 122v28m-22-31-8 16m52-16 8 16"/></g>
    </g>
    <use href="#kkstar" x="143" y="431" fill="#79ffdc"/>
    <use href="#kkstar" transform="translate(480 81) scale(1.05)" fill="#ffe38b"/>
    <use href="#kkstar" transform="translate(582 355) scale(.72)" fill="#ffe38b"/>
  </svg>`

  const summary=(separator=' · ')=>KlurGame.packs[settings.pack]+' · '+labels[settings.level-1]+separator+
    settings.count+' frågor · '+settings.seconds+' s'
  const groups=[
    ['pack','Frågetyp',Object.entries(KlurGame.packs)],
    ['level','Åldersnivå',labels.map((v,i)=>[i+1,v])],
    ['count','Antal frågor',[[5,'5'],[10,'10']]],
    ['seconds','Tid per fråga',[25,40,60].map(n=>[n,n+' s'])]
  ]
  function choices(){
    return `<section class="klur-config" aria-label="Inställningar för rundan">
      ${groups.map(([key,title,values])=>`<div role="group" aria-labelledby="klur-${key}">
        <h3 id="klur-${key}">${title}</h3>
        ${values.map(([id,text])=>btn('klur-'+key+'-'+id,text,'','aria-pressed="'+(settings[key]===id)+'"')).join('')}
      </div>`).join('')}
    </section>`
  }
  function bindChoices(refresh){
    style()
    for(const [key,,values] of groups){
      for(const [id] of values) on('klur-'+key+'-'+id,()=>{
        if(settings[key]===id) return
        const old=settings[key]
        settings[key]=id
        refresh(key,id,old)
      })
    }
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
        <details class="klur-preset">
          <summary class="klur-options"><span>${summary('\n')}</span><b>Ändra ${icon('arrow')}</b></summary>
          ${choices()}
        </details>
      </div>
      ${cover}
    </div>`)
    const preset=$('.klur-preset')
    preset.ontoggle=()=>{
      preset.querySelector('summary b').firstChild.data=preset.open?'Klar ':'Ändra '
      if(preset.open)preset.scrollIntoView({block:'nearest'})
    }
    bindChoices((key,id,old)=>{
      button('klur-'+key+'-'+old).setAttribute('aria-pressed','false')
      button('klur-'+key+'-'+id).setAttribute('aria-pressed','true')
      preset.querySelector('summary span').textContent=summary('\n')
    })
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
  // Figurerna ställer sig vid svaret de valde.
  function fans(s,j){
    const list=s.klur.picks?.flatMap((pick,i)=>pick===j?[i]:[])||[]
    return list.length?'<span class="klur-fans" role="img" aria-label="Valt av '+esc(list.map(i=>s.names[i]).join(', '))+'">'+
      list.map((i,k)=>'<i style="--k:'+k+'">'+avatar(s.avatars[i])+'</i>').join('')+'</span>':''
  }
  function options(q,s,host,drum){
    const t=s.klur
    if(q.interactive || t.phase==='study') return ''
    const solved=t.phase==='reveal'&&!drum
    let miss=0
    const content=t.choices.map((choice,j)=>{
      const label=`<b>${letters[j]}</b><span>${q.visual?KlurBank.symbol(choice,t.variant):esc(choice)}</span>`
      if(drum) return `<div class="klur-alt ${t.answer===j?'':'klur-miss'} ${!host&&j===t.pick?'klur-mine':''}" style="--n:${t.answer===j?0:miss++}">${label}${fans(s,j)}</div>`
      if(host || solved) return `<div class="klur-alt ${t.answer===j?'klur-correct':''}">${label}${fans(s,j)}${solved && t.answer===j?icon('tick'):''}</div>`
      return btn('pick'+j,label,'klur-alt','aria-pressed="'+(j===t.pick)+'"')
    }).join('')
    const long=!q.visual && t.choices.some(c=>c.length>12 || /[^ -]{10}/.test(c))
    return `<div class="klur-choices ${long?'klur-long':''}">${content}</div>`
  }
  function next(t){
    return btn('klurNext',forward(t.index+1===t.total?'Se resultat':'Nästa fråga'),'primary')
  }
  // Andraplatsen till vänster, vinnaren i mitten och trean till höger.
  function podium(list){
    const places=list.filter(p=>p.rank<=3), row=[]
    places.forEach((p,k)=>k%2?row.unshift(p):row.push(p))
    return `<ol class="klur-podium" style="--count:${places.length}">${row.map(({name,rank,score,face})=>
      `<li data-rank="${rank}">${avatar(face)}<b>${esc(name)}</b><div><strong>${rank}</strong><span>${score} p</span></div></li>`).join('')}</ol>`
  }
  function scoreboard(s,final){
    const t=s.klur
    const list=s.names.map((name,i)=>({name,i,score:t.scores[i]}))
    for(const p of list){ p.rank=1+list.filter(x=>x.score>p.score).length; p.face=s.avatars[p.i] }
    if(final) list.sort((a,b)=>b.score-a.score)
    const stage=final&&s.i<0?podium(list):''
    const rest=stage?list.filter(p=>p.rank>3):list
    if(!rest.length) return stage
    return stage+`<div class="klur-people">${rest.map(({name,i,score,rank},row)=>{
      const status=final?rank===1?'winner':'':t.correct?.[i]?'right':''
      return `<div class="${status}" style="--row:${row}">${final?'<b>'+rank+'.</b>':''}${avatar(s.avatars[i])}
        <span>${esc(name)}</span>${!final&&status?'<em aria-label="Rätt, ett poäng">+1</em>':''}<b>${score} p</b></div>`
    }).join('')}</div>`
  }
  function result(s,solo){
    const {scores,total}=s.klur, top=Math.max(...scores)
    const winners=s.names.filter((_,i)=>scores[i]===top)
    const title=solo?top+' av '+total+' rätt':winners.length>1?'Delad seger!':esc(winners[0])+' vann!'
    return `<section class="klur-final ${solo?'':s.i<0?'klur-show':'klur-wait'}" style="--ago:-${Math.round(s.klur.elapsed)}ms">
      <div class="eyebrow">${mark}Klurklubben · ${total} frågor</div>
      ${solo?'':'<p class="klur-look" aria-hidden="true">'+(s.i<0?'Vem blev klurigast?':'Titta på TV:n!')+'</p>'}<h2>${title}</h2>${scoreboard(s,true)}
      ${solo?btn('more',forward('Spela igen'),'primary'):s.i<0?btn('lobby',forward('Till lobbyn'),'primary'):'<p>Värden tar er till lobbyn.</p>'}
    </section>`
  }
  // Visa vilka som är klara utan att avslöja vad de svarat.
  function waiting(s){
    return `<p class="klur-count" role="status"></p>
      <ul class="klur-trail">${s.names.map((name,i)=>
        `<li>${avatar(s.avatars[i])}<b>${esc(name)}</b><span></span></li>`).join('')}</ul>`
  }
  function drumroll(s,q){
    const t=s.klur, host=s.i<0
    const art=q.interactive?(host?Workshop.board(q):Workshop.board(q,t.pick??q.example,'solution')):picture(q,{...t,phase:'question'},!host)
    const mine=q.interactive&&!host&&t.pick===null?'':art
    return `<section class="klur-round klur-drum ${host?'klur-tv':'klur-player'}">
      <div class="klur-bar"><span>${mark} ${t.index+1} / ${t.total}</span><strong>${host?'Så här svarade ni':'Titta på TV:n!'}</strong><span>Facit</span></div>
      <div class="klur-body">
        <div class="klur-question"><h2 class="${q.q.length>110?'wordy':''}">${esc(q.q)}</h2>${mine?'<div class="klur-art">'+mine+'</div>':''}</div>
        <div class="klur-input">${options(q,s,host,true)}
          <p class="klur-tease" role="status">${host?'Och rätt svar är':t.pick===null?'Du hann inte svara':'Höll ditt svar?'}<i></i><i></i><i></i></p>
          ${host?'<div class="klur-nav">'+btn('klurShow','Visa direkt')+'</div>':''}
        </div>
      </div>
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
          ${options(q,s,host)}
          ${host && !study && !reveal?waiting(s):''}
          ${controls}
        </div>
      </div>
      ${host && reveal?scoreboard(s,false):''}
    </section>`
  }
  function sync(s) {
    const t=s.klur
    if(t.phase!=='question') return
    const {q,solo,host}=round
    if(host){
      const count=t.ready.filter(Boolean).length
      $('.klur-count').textContent=count+' av '+t.ready.length+' har svarat'
      main.querySelectorAll('.klur-trail li').forEach((item,i)=>{
        const state=t.ready[i]?'done':!s.online[i]?'away':'waiting'
        if(item.dataset.state===state) return
        item.dataset.state=state
        item.setAttribute('aria-label',s.names[i]+' · '+{done:'Klar',away:'Pausad',waiting:'Väntar'}[state])
        item.querySelector('span').innerHTML=icon({done:'tick',away:'wifi',waiting:'wait'}[state])
      })
      // Den som är borta ska inte hålla kvar resten av soffan.
      button('reveal').disabled=t.ready.some((ready,i)=>!ready&&s.online[i])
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
  function crown(s,r,live){
    const t=s.klur, top=Math.max(...t.scores)
    if(r.solo||!live||Scene.calm()||t.elapsed>=crownAt) return
    if(r.host) SoffSound.effect('klurFinal')
    r.cues=[setTimeout(()=>{
      if(r===round&&top>0&&(r.host||t.scores[s.i]===top)) Scene.confetti(r.host?150:36,party,r.host?'rain':'burst')
    },crownAt-t.elapsed)]
  }
  function render(s,practiceSend){
    const t=s.klur, host=s.i<0, solo=!!practiceSend, send=practiceSend||request
    const key=[s.version,t.phase,t.id,t.index,t.variant].join('/')
    const deadline=performance.now()+t.remaining
    if(!host && !solo) $('#roomcode').textContent=s.names[s.i]
    if(round?.key===key) {
      round.deadline=deadline
      sync(s)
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
      crown(s,r,!!before)
      on('more',practice)
      on('lobby',()=>request('reset'))
      if(before&&solo) SoffSound.effect('ready')
      return
    }
    if(q.interactive && !host) r.editor=Workshop.editor(q,t.pick)
    if(t.phase==='reveal'){
      const truth=live=>{
        if(r!==round||r.done) return
        r.done=true
        r.cues?.forEach(clearTimeout)
        SoffSound.stop('byran')
        main.innerHTML=content(s,q,solo)
        on('klurNext',()=>send('next'))
        if(!live) return
        $('.klur-round').classList.add('klur-fresh')
        const hits=host?t.correct.filter(Boolean).length:Number(t.right)
        const all=host?s.names.length:1
        SoffSound.effect(host?'klurTruth':t.right?'ready':'error',hits/all)
        // En ensam träff får en liten puff. Klarar hela soffan frågan blir det fest.
        if(hits) Scene.confetti(host?(hits===all&&all>1?110:14+hits*9):18,party,host&&hits===all&&all>1?'rain':'burst')
      }
      if(solo||Scene.calm()||t.elapsed>=truthAt) return truth(!!before)
      main.innerHTML=drumroll(s,q)
      const opened=performance.now()
      // Dubbeltryck på Visa facit ska inte råka hoppa över spänningen.
      on('klurShow',()=>{ if(performance.now()-opened>450) truth(true) })
      if(host&&before) SoffSound.effect('klurDrum')
      r.cues=[setTimeout(()=>truth(true),truthAt-t.elapsed)]
      return
    }
    main.innerHTML=content(s,q,solo)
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
    sync(s)
    if(before && (host||solo)) SoffSound.effect('card')
    interval=setInterval(countdown,100)
    countdown()
  }
  return {home,help,icon:mark,choices,bindChoices,selection,render,stop,style,summary,cover,
    configure:value=>Object.assign(settings,value)}
})()
