'use strict'
const BluffUI=(()=>{
  // En egen sats blytyper för affischen. Samma titel ska få plats på en
  // liten telefon och på TV:n utan att hämta typsnitt över nätet.
  const glyphs={
    B:'M1 0H43Q73 0 73 25Q73 42 57 47Q76 51 76 72Q76 100 44 100H1ZM29 20V39H34Q45 39 45 29T34 20ZM29 59V80H36Q47 80 47 69T36 59Z',
    L:'M2 0H32V74H68V100H2Z',
    U:'M0 0H29V65Q29 78 39 78T49 65V0H78V65Q78 102 39 102T0 65Z',
    F:'M2 0H69V24H32V41H64V64H32V100H2Z',
    Y:'M-2 0H29L41 36L53 0H83L55 61V100H26V61Z',
    R:'M1 0H44Q76 0 76 31Q76 51 60 58L81 100H49L34 65H30V100H1ZM30 22V45H36Q47 45 47 33T36 22Z',
    Å:'M-1 100L23 10H61L85 100H55L52 86H31L28 100ZM34 67H49L42 34ZM42 6A16 16 0 1 1 42-26A16 16 0 1 1 42 6ZM42-3A7 7 0 1 0 42-17A7 7 0 1 0 42-3Z',
    N:'M1 0H28L52 47L50 0H77V100H50L26 53L28 100H1Z'
  }
  const line=(word,x)=>[...word].map((c,i)=>'<path transform="translate('+x[i]+' 0)" d="'+glyphs[c]+'"/>').join('')
  const logo=`<svg class="bb-logo" aria-hidden="true" viewBox="0 0 455 259" fill="currentColor" fill-rule="evenodd">
    <g transform="translate(21 10) skewX(-5)">
      <g transform="scale(1.11 1.12)">${line('BLUFF',[0,80,152,234,307])}</g>
      <path d="M2 152L437 133L442 239L5 249Z" fill="#ca351b"/>
      <path d="M-3 136L431 119L433 231L-1 240Z"/>
      <g transform="translate(11 151) rotate(-1.6) scale(.978 .82)" fill="#fff7df">${line('BYRÅN',[0,77,162,243,330])}</g>
    </g>
  </svg>`
  const mark=`<svg class="icon" aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
    <path d="M6 11C6-1 26-1 26 11H6M1 13H31V16H1Z"/>
    <g stroke="currentColor" stroke-width="2.6" fill="none"><circle cx="9.5" cy="21" r="4.3"/><circle cx="22.5" cy="21" r="4.3"/><path d="M14 20Q16 18 18 20"/></g>
    <path d="M4 28Q8 31 12 27Q16 24 20 27Q24 31 28 28C26 33 19 33 16 30C13 33 6 33 4 28"/>
  </svg>`
  const cover='<img class="bb-cover" width="1254" height="1254" alt="En herre med mustasch kikar över sitt uppslagsverk" src="'+'games/bluffbyran/byrachefen.webp?v=6b1788e666'+'">'
  const art=j=>'<span class="bb-art" aria-hidden="true" style="background-position:'+j%3*50+'% '+Math.floor(j/3)*50+'%"></span>'
  const poster=()=>'<section class="game-poster bb-poster"><h1 aria-label="Bluffbyrån">'+logo+'</h1>'+cover+'</section>'
  const letters='ABCDEFGHI'
  const settings={...BluffGame.defaults}
  const selection=()=>({...settings})
  const summary=()=>settings.count+' frågor · '+(settings.seconds?settings.seconds+' s att bluffa · '+BluffGame.voteTime(settings.seconds)+' s att rösta':'Fri tid')
  let round,goHome,history=[]
  const draft=()=>'soffspel:bluffbyran:utkast:'+code
  function forgetDraft(){
    if(code&&RoomClient.read(draft())) RoomClient.save(draft(),null)
  }
  function stop(){
    if(round){
      clearInterval(round.clock)
      clearTimeout(round.cue)
      round.unbind?.()
      round.lights?.stop()
      SoffSound.stop('byran')
      round=null
    }
    delete document.body.dataset.bluff
  }
  function style(){
    document.body.dataset.bluff=''
    $('meta[name="theme-color"]').content='#ffcd48'
  }
  function help(){
    dialog('Så spelar ni Bluffbyrån',`<ol class="guide">
      <li><b>Hitta på ett svar.</b> Försök låta så trovärdig du kan. Värden väljer i lobbyn vilka som får tre färdiga bluffar. Övriga skriver själva.</li>
      <li><b>Hitta sanningen.</b> Alla bluffar blandas med ett sant svar. Rösta i hemlighet. Du kan inte rösta på dig själv.</li>
      <li><b>Räkna poäng.</b> Du får 2 poäng för rätt svar och 1 poäng per person som går på din bluff. Delar ni en bluff får båda poäng.</li>
      <li><b>Sista löpet.</b> På sista frågan får du 2 extra poäng om du både hittar sanningen och lurar någon.</li>
      <li><b>Skrattpriset.</b> Vid varje facit kan du ge en annan spelares bluff en skrattstämpel. Flest stämplar vinner ett eget pris utan poäng.</li>
    </ol><p>Råkar du skriva facit får du 2 poäng och står över röstningen. Byrån fyller på med bluffar om det blir för få.</p>`)
  }

  function home(remote,refresh){
    goHome=refresh
    exit('')
    page('bluff-home',`<div class="welcome bb-home">
      <div class="intro">
        <div class="meta">${icon('group')}3–8 spelare<i></i>${icon('phone')}En mobil var</div>
        <h1 aria-label="Bluffbyrån">${logo}</h1>
        <p>Hitta på ett svar som alla går på. Kan du själv lista ut vad som är sant?</p>
        ${remote?'<form id="enter"><label for="digits">Rumskod från TV:n</label><input id="digits" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required><button class="primary">Gå till rummet'+icon('arrow')+'</button></form>':btn('host',icon('tv')+forward('Skapa TV-rum'),'primary big')}
        <div class="alternatives">${btn('solo',mark+'Prova själv')}</div>
      </div>
      ${cover}
    </div>`)
    style()
    on('solo',practiceMenu)
  }
  const groups=[
    ['count','Frågor',[[3,'3'],[5,'5'],[8,'8']]],
    ['seconds','Tid att bluffa',[[0,'Fri'],[60,'60 s'],[90,'90 s']]]
  ]
  function choices(){
    return `<section class="bb-settings" aria-label="Spelinställningar">
      ${groups.map(([key,title,values])=>`<div role="group" aria-labelledby="bb-${key}"><b id="bb-${key}">${title}</b>
        ${values.map(([id,text])=>btn('bb-'+key+id,text,'','aria-pressed="'+(settings[key]===id)+'"')).join('')}</div>`).join('')}
    </section>`
  }
  function bindChoices(save,modes){
    style()
    modes.forEach((current,player)=>on('bb-mode'+player,()=>{
      request('bluffMode',{player,mode:current==='cards'?'write':'cards'})
    }))
    for(const [key,,values] of groups){
      for(const [id] of values) on('bb-'+key+id,()=>{
        if(id===settings[key]) return
        settings[key]=id
        save()
      })
    }
  }
  function seat(s,j,status){
    const cards=s.bluffModes[j]==='cards',name=esc(s.names[j])
    const label=cards?'Tre förslag':'Skriv själv'
    const content=avatar(s.avatars[j])+'<span><b>'+name+'</b><small>'+icon(cards?'cards':'pencil')+label+'</small></span>'
    return `<li class="person bb-seat">
      ${btn('bb-mode'+j,content,'bb-toggle','aria-pressed="'+cards+'" aria-label="Tre förslag till '+name+'"')}
      ${status?'<span class="bb-offline">'+icon('wifi')+' Pausad</span>':''}
      ${btn('drop'+j,icon('x'),'quiet','aria-label="Ta bort '+name+'"')}
    </li>`
  }
  function mode(current){
    const cards=current==='cards'
    return `<section class="bb-mode">
      <h3>${cards?icon('cards')+'Du får tre förslag':icon('pencil')+'Du skriver själv'}</h3>
      <p>${cards?'Välj en av tre bluffar till varje fråga. Bara du ser förslagen.':'Hitta på egna svar som låter sanna.'} Värden kan ändra ditt val före start.</p>
    </section>`
  }
  function practiceMenu(){
    dialog('Provrunda','<p>Tre frågor mot Maj, Bosse och Doris. Välj hur du vill spela hela rundan.</p>'+
      '<div class="bb-training">'+btn('bb-practice-write',icon('pencil')+'Skriv själv','primary')+
      btn('bb-practice-cards',icon('cards')+'Tre förslag')+'</div>')
    $('#cancel').classList.remove('primary')
    $('#cancel').textContent='Avbryt'
    for(const mode of ['write','cards']){
      modal.querySelector('[data-id=bb-practice-'+mode+']').onclick=()=>{modal.close();practice(mode)}
    }
  }

  // Provrundan går mot tre fiktiva motspelare. Samma frågor, röstspärrar
  // och poäng som med mobiler. Motspelarna ser aldrig vilket kort som är sant.
  function practice(mode){
    const names=['Du','Maj','Bosse','Doris']
    const game=BluffGame.start(names.length,Date.now(),{...BluffGame.defaults,count:3},history,[mode,'cards','cards','cards'])
    let version=0
    function move(i,op,value){
      if(BluffGame.act(game,i,op,value,Date.now())) version++
    }
    function send(op,value){
      try{
        if(op!=='poll') move(['bluffNext','bluffShow','bluffSkip'].includes(op)?-1:0,op,value)
        for(let i=1;i<names.length;i++){
          if(game.phase==='write'&&game.written[i]===null) move(i,'bluffWrite',Math.floor(Math.random()*3))
          if(game.phase==='vote'&&game.votes[i]===null){
            const options=game.ballot.map((_,j)=>j).filter(j=>!game.ballot[j].authors.includes(i))
            move(i,'bluffVote',options[Math.floor(Math.random()*options.length)])
          }
        }
        history=game.history
        render({i:0,names,avatars:[0,1,2,3],bluff:BluffGame.view(game,0,Date.now()),version},send)
      }catch(e){error(e.message)}
    }
    send('poll')
  }

  function bar(s,t,solo){
    const progress=Array.from({length:t.count},(_,i)=>'<i class="'+(i===t.index?'current':i<t.index?'past':'')+'"></i>').join('')
    const sealed=t.phase==='reveal'&&t.index===t.count-1
    const right=t.remaining===undefined?(s.i<0||sealed?'':t.scores[s.i]+' p'):'<span role="timer"></span>'
    return `<div class="bb-bar"><span>${mark}${t.index===t.count-1?'Sista löpet':solo?'Provrunda':'Bluffbyrån'}</span>
      <span class="bb-progress"><span aria-hidden="true">${progress}</span> Fråga ${t.index+1} av ${t.count}</span>
      <span class="bb-current">${right}</span></div>`
  }
  const withGap=q=>esc(q).replace('___','<span class="bb-gap" aria-label="lucka"></span>')
  function preview(value){
    const gap=$('.bb-question .bb-gap')
    if(!gap) return
    const word=value.trim()
    // Behåll egennamn och förkortningar. Alla spelkort börjar med versal.
    const proper=gap.closest('.bb-question').hasAttribute('data-capital')
    gap.textContent=proper?word:word.replace(/^[A-ZÅÄÖ](?=[a-zåäö])/u,s=>s.toLocaleLowerCase('sv-SE'))
    if(word) gap.removeAttribute('aria-label')
    else gap.setAttribute('aria-label','lucka')
  }
  function question(t){
    return `<div class="bb-question"${t.capital?' data-capital':''}>
      ${art(t.group)}
      <div><div class="bb-topic">${BluffFacts.groups[t.group]}${t.question.includes('___')?' · Luckan':''}</div>
      <h2 class="${t.question.length>89?'bb-long':''}">${withGap(t.question)}</h2></div>
    </div>`
  }
  function write(t){
    if(t.written!==null) return received('Bluff inskickad',t.written,'Håll masken tills alla är klara.')
    if(t.choices){
      return `<div class="bb-task">
        <h3>Vilken bluff lurar flest?</h3>
        <p>Alla tre är påhittade. Välj en.</p>
        <div class="bb-choices">${t.choices.map((text,j)=>choice(text,j,true)).join('')}</div>
        ${btn('bb-send',forward('Skicka bluff'),'primary','disabled')}
      </div>`
    }
    return `<form class="bb-compose">
      <label for="bb-input">${esc(t.hint)}</label>
      <div class="bb-field">
        <textarea id="bb-input" rows="2" placeholder="Din bluff …" maxlength="${BluffGame.limit}" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" required></textarea>
        <output for="bb-input" aria-live="off"></output>
      </div>
      <button class="primary" data-id="bb-send" disabled>${forward('Skicka bluff')}</button>
    </form>`
  }
  function choice(text,j,idea=false,own=false){
    return btn('bb-pick'+j,
      '<span class="bb-letter">'+(idea?j+1:letters[j])+'</span><span class="bb-answer">'+esc(text)+'</span>'+
      (own?'<small>Din bluff</small>':'<span class="bb-check">'+icon('tick')+'</span>'),
      'bb-choice',own?'disabled':'aria-pressed="false"')
  }
  function received(title,value,note){
    return `<div class="bb-receipt" role="status"><div class="bb-stamp">${icon('tick')}${title}</div>
      <strong>${esc(value)}</strong><p>${note}</p></div>`
  }
  function ballot(t,host){
    if(host) return `<ol class="bb-grid" data-size="${t.answers.length}">
      ${t.answers.map((text,j)=>'<li><span class="bb-letter">'+letters[j]+'</span><b>'+esc(text)+'</b></li>').join('')}
    </ol>`
    if(t.hit) return received('Fullträff!',t.answers[t.pick],'Du skrev facit. Du får 2 poäng och behöver inte rösta. Säg inget!')
    if(t.pick!==null) return received('Röst mottagen',letters[t.pick]+' · '+t.answers[t.pick],'Snart avslöjas vem som lurade vem.')
    return `<div class="bb-task">
      <h3>${t.question.includes('___')?'Vad ska stå i luckan?':'Vilket svar är sant?'}</h3>
      <div class="bb-choices${t.answers.length>=6?' bb-many':''}">
        ${t.answers.map((text,j)=>choice(text,j,false,t.own===j)).join('')}
        <div class="bb-send-vote">${btn('bb-send','Rösta','primary','disabled')}</div>
      </div>
    </div>`
  }

  function progress(s,solo){
    const t=s.bluff,writing=t.phase==='write',host=s.i<0
    if(solo) return '<p class="bb-solo-note">Du möter tre påhittade spelare.</p>'
    const counter='<p class="bb-counter" role="status"></p>'
    if(!host) return counter
    return `<footer class="bb-wait">
      <div class="bb-trail">${s.names.map((name,i)=>`<div>
        ${avatar(s.avatars[i])}<b>${esc(name)}</b><span></span></div>`).join('')}</div>
      <div class="bb-controls">${counter}
        ${btn('bb-close',writing?'Börja rösta nu':'Visa facit nu','bb-skip')}</div>
    </footer>`
  }
  function board(s,solo){
    const t=s.bluff,host=s.i<0,writing=t.phase==='write'
    const gap=t.question.includes('___')
    const prompt=writing?(gap?'Fyll luckan med en bluff på mobilen.':'Hitta på ett svar på mobilen.'):'Vilket svar är sant? Rösta på mobilen.'
    const last=t.index===t.count-1 && (host||(writing&&t.written===null))
    return `<section class="bb-play bb-${t.phase} ${host?'bb-tv':'bb-phone'}">
      ${bar(s,t,solo)}
      ${question(t)}
      ${last?'<p class="bb-double">+2 extra om du hittar rätt och lurar någon.</p>':
        host?'<h3 class="bb-ask">'+prompt+'</h3>':''}
      ${writing?host?'':write(t):ballot(t,host)}
      ${progress(s,solo)}
    </section>`
  }
  function choose(r,t){
    let selected
    const voting=t.phase==='vote'
    const count=(voting?t.answers:t.choices).length
    const submit=button('bb-send')
    for(let j=0;j<count;j++){
      if(voting && j===t.own) continue
      on('bb-pick'+j,()=>{
        if(r!==round) return
        if(selected!==undefined) button('bb-pick'+selected).setAttribute('aria-pressed','false')
        selected=j
        preview(voting?t.answers[j]:t.choices[j])
        button('bb-pick'+j).setAttribute('aria-pressed','true')
        submit.disabled=false
        if(voting) submit.innerHTML=forward('Rösta på '+letters[j])
        SoffSound.effect('pick')
      })
    }
    on('bb-send',()=>{
      if(r===round&&selected!==undefined) r.send(voting?'bluffVote':'bluffWrite',selected)
    })
  }
  // På iPhone kan tangentbordet både krympa och flytta den synliga delen
  // av sidan. Behåll samma textfält, markör och utkast genom hela förloppet.
  function editor(input,r){
    const viewport=window.visualViewport
    const panel=input.closest('.bb-write')
    const form=input.form
    const submit=button('bb-send')
    function fit(){
      input.style.height='auto'
      input.style.height=input.scrollHeight+(input.offsetHeight-input.clientHeight)+'px'
    }
    function layout(){
      if(round!==r) return
      const active=document.activeElement===input
      const small=viewport&&viewport.scale===1&&(
        viewport.height<document.documentElement.clientHeight-85 ||
        (viewport.height<490&&matchMedia('(pointer:coarse)').matches))
      const compact=!!small&&(active||panel.classList.contains('bb-editing')&&viewport.height<document.documentElement.clientHeight-85)
      panel.classList.toggle('bb-editing',compact)
      if(compact){
        panel.style.setProperty('--bb-top',viewport.offsetTop+'px')
        panel.style.setProperty('--bb-room',viewport.height+'px')
        panel.classList.toggle('bb-tight',viewport.height<360)
      }
      fit()
    }
    let frame
    const update=()=>{
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(layout)
    }
    const events=[[window,'resize'],[viewport,'resize'],[viewport,'scroll'],[input,'focus'],[input,'blur']]
    events.forEach(([el,name])=>el?.addEventListener(name,update))
    r.unbind=()=>{
      cancelAnimationFrame(frame)
      events.forEach(([el,name])=>el?.removeEventListener(name,update))
    }
    // Låt touch skapa sitt klick i WebKit. Behåll fokus när musknappen
    // går ned så att tangentbordet inte hinner flytta formuläret.
    submit.onmousedown=e=>{if(document.activeElement===input) e.preventDefault()}
    input.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
        e.preventDefault()
        if(!submit.disabled&&!e.repeat) form.requestSubmit()
      }
    }
    return fit
  }
  function inputs(s,r){
    const t=s.bluff
    if(s.i<0){
      on('bb-close',()=>{
        const writing=t.phase==='write'
        dialog(writing?'Börja rösta nu?':'Visa facit nu?',
          writing?'<p>De som inte hunnit skriva får fortfarande rösta.</p>':'<p>De som inte röstat står över. Redan inskickade bluffar kan fortfarande ge poäng.</p>',
          writing?'Börja rösta':'Visa facit',()=>{if(round===r) r.send('bluffClose')})
      })
    }else if(t.phase==='write'&&t.written===null&&!t.choices){
      const input=$('#bb-input')
      const fit=editor(input,r)
      const saved=!r.solo&&RoomClient.read(draft())
      if(saved?.version===s.version&&typeof saved.text==='string') input.value=saved.text
      function count(){
        preview(input.value)
        fit()
        button('bb-send').disabled=!BluffGame.key(input.value)
        $('.bb-field output').textContent=input.value.length+'/'+BluffGame.limit
      }
      count()
      input.oninput=()=>{
        if(input.value.includes('\n')) input.value=input.value.replace(/\n/g,' ')
        count()
        if(!r.solo) RoomClient.save(draft(),{version:s.version,text:input.value})
      }
      $('.bb-compose').onsubmit=e=>{
        e.preventDefault()
        if(r===round&&BluffGame.key(input.value)) r.send('bluffWrite',input.value)
      }
    }else if(t.choices||t.pick===null) choose(r,t)
  }

  const joinNames=(s,list)=>list.map(i=>esc(s.names[i])).join(', ')
  const voters=(t,j)=>t.votes.flatMap((vote,i)=>vote===j?[i]:[])
  // Ett helt gäng med långa namn tar annars upp mer plats än själva svaret.
  // På TV:n syns samma figurer som vid poängen. På mobilen står alltid namnen.
  function players(s,indices){
    const names=joinNames(s,indices)
    if(s.i>=0 || indices.length<2 || indices.map(i=>s.names[i]).join(', ').length<=32) return names
    return '<span class="bb-faces" role="img" aria-label="'+names+'" title="'+names+'">'+
      indices.map(i=>avatar(s.avatars[i])).join('')+'</span>'
  }
  function standings(s,final){
    const t=s.bluff,order=s.names.map((_,i)=>i).sort((a,b)=>t.scores[b]-t.scores[a])
    return `<ol aria-label="Poäng" class="bb-scores ${final?'bb-ranking':''}">${order.map((i,j)=>{
      const rank=order.findIndex(other=>t.scores[other]===t.scores[i])+1
      return `<li class="${rank===1?'bb-leader':''}" style="--row:${j}">
        ${final?'<span class="bb-place">'+rank+'</span>':''}
        ${avatar(s.avatars[i])}<b>${esc(s.names[i])}</b>
        ${!final&&t.bonus[i]?'<em>+'+t.bonus[i]+'</em>':''}<strong>${t.scores[i]} p</strong></li>`
    }).join('')}</ol>`
  }
  function verdict(s){
    const t=s.bluff,i=s.i
    const landed=voters(t,t.authors.findIndex(a=>a.includes(i)))
    const what=t.hits[i]?'Du skrev facit!':t.votes[i]===t.answer?'Du hittade sanningen!':t.votes[i]===null?
      'Du hann inte rösta.':'Du gick på en bluff!'
    const points=t.index===t.count-1?'':`<b>+${t.bonus[i]} p</b>`
    return `<div class="bb-earned">${points}
      <div>${t.extra[i]?'<strong>Sista löpet! +2 extra.</strong> ':''}${what}${landed.length?'<p>Du lurade '+joinNames(s,landed)+'.</p>':''}</div></div>`
  }
  const smile='<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="16" r="14"/><path d="m8 13 3-3 3 3m4 0 3-3 3 3"/><path d="M8 17Q16 20 24 17C22 28 10 28 8 17Z" fill="currentColor"/></svg>'
  function reveals(s){
    const t=s.bluff
    const wrong=t.answers.map((_,j)=>j).filter(j=>j!==t.answer)
    const canStamp=j=>s.i>=0&&t.authors[j].length&&!t.authors[j].includes(s.i)
    // Visa först bluffarna som fick röster. Värden behöver inte vänta på stämplar.
    wrong.sort((a,b)=>voters(t,b).length-voters(t,a).length)
    const note=wrong.some(canStamp)?'<p class="bb-invite">Ge en skrattstämpel! Tryck på den roligaste bluffen.</p>':''
    return note+`<div class="bb-lies" data-size="${wrong.length}">
      ${wrong.map((j,k)=>{
        const list=voters(t,j)
        const button=canStamp(j)
        const tag=button?'button':'div'
        const attrs=button?'type="button" aria-pressed="false" aria-label="Ge skrattstämpel till '+esc(t.answers[j])+'"':''
        return `<${tag} ${attrs} class="bb-lie ${list.length?'bb-fooled':t.authors[j].length?'bb-missed':''}" style="--row:${k}" data-card="${j}">
          <span class="bb-letter">${letters[j]}</span>
          <span><b>${esc(t.answers[j])}</b>
          <span class="bb-by"><strong>${players(s,t.authors[j])||'Byrån'}</strong> ${list.length?'lurade '+players(s,list):'· Ingen nappade'}</span></span>
          ${t.authors[j].length?'<span class="bb-laugh">'+smile+'<span></span></span>':''}
        </${tag}>`
      }).join('')}
    </div>`
  }
  function syncLaugh(s){
    const t=s.bluff
    main.querySelectorAll('.bb-lie[data-card]').forEach(row=>{
      const j=Number(row.dataset.card)
      const badge=row.querySelector('.bb-laugh')
      if(!badge) return
      const count=t.laughs[j]
      badge.hidden=!count&&!row.matches('button')
      const label=count?String(count):''
      if(badge.lastChild.textContent!==label){
        badge.lastChild.textContent=label
        if(count&&!matchMedia('(prefers-reduced-motion: reduce)').matches) badge.animate?.([{transform:'scale(1.35) rotate(-8deg)'},{transform:'none'}],{duration:280})
      }
      if(row.matches('button')){
        const pressed=String(t.laugh===j)
        if(row.getAttribute('aria-pressed')!==pressed) row.setAttribute('aria-pressed',pressed)
      }
    })
  }
  // Spridning, flyghöjd och fördröjning varierar mellan pappersbitarna.
  function confetti(n,kind='sides'){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return ''
    let out=''
    for(let i=0;i<n;i++){
      const side=i%2?1:-1
      const rain=kind==='rain'||kind==='gold'&&i%5<2
      const puff=kind==='puff'
      const x=rain?i*37%100:puff?50:side>0?1:99
      const dx=side*(rain?i%17:puff?8+i*17%27:7+i*31%63)
      const dy=puff?12+i*11%21:15+i*23%52
      const delay=(i*53+i*i*13)%(rain?540:puff?80:n>40?430:235)
      out+='<i class="'+(rain?'bb-rain':'')+'" style="left:'+x+'%;--dx:'+dx+'vw;--dy:-'+dy+'svh;--delay:'+delay+'ms;--spin:'+(side*(170+i*83%580))+'deg"></i>'
    }
    return '<div class="bb-confetti bb-'+kind+'" aria-hidden="true">'+out+'</div>'
  }
  function cast(s,list){
    return list.map((i,k)=>'<span class="bb-player" style="--pop:'+k*78+'ms">'+
      avatar(s.avatars[i])+'<b>'+esc(s.names[i])+'</b></span>').join('')
  }
  const gleam='<svg class="bb-gleam" viewBox="0 0 72 77" aria-hidden="true" fill="currentColor"><path d="M22 0Q20 24 0 26Q20 27 22 51Q24 29 44 26Q24 23 22 0ZM49 24Q47 46 27 50Q47 52 49 77Q51 52 72 50Q51 47 49 24ZM54 2L58 10L66 13L58 16L54 24L51 16L43 13L51 10Z"/></svg>'

  function story(s,r,shot,k,n){
    const t=s.bluff,j=shot.j,list=voters(t,j)
    const header=r.host||r.solo?btn('bb-all','Visa allt '+icon('arrow'),'bb-all'):''
    return `<section class="bb-stage" aria-label="Avslöjande">
      <div class="bb-press-bar">
        <b>${mark}Bluffbyrån</b>
        <span class="bb-film">${Array.from({length:n},(_,i)=>'<i class="'+(k===i?'current':k>i?'done':'')+'"></i>').join('')}</span>
        ${header}
      </div>
      <div class="bb-front">
        <div class="bb-news">
          <div class="bb-mast"><i></i> Svar ${letters[j]} <i></i></div>
          <h2 class="${t.answers[j].length>23?'bb-wide':''}">${esc(t.answers[j])}</h2>
          <div class="bb-ticket">
            <p>${list.length?'Röstade på svaret':'Ingen röstade på svaret'}</p>
            ${list.length?'<div class="bb-audience" data-count="'+list.length+'">'+cast(s,list)+'</div>':''}
          </div>
        </div>
        <div class="bb-strip">
          <span class="bb-mystery">${mark} Vem ligger bakom<span class="bb-dots"><i></i><i></i><i></i></span></span>
        </div>
      </div>
    </section>`
  }
  function unmask(s,j){
    const t=s.bluff,truth=j===t.answer,authors=t.authors[j]
    const n=voters(t,j).length
    const stage=$('.bb-stage')
    stage.dataset.verdict=truth?'true':'lie'
    const line=truth?(n===s.names.length?'Alla hittade rätt!':n?n+' av '+s.names.length+' hittade rätt!':'Ingen hittade rätt!'):
      n===s.names.length-authors.length?'lurade alla!':'lurade '+n+(n===1?' person!':' personer!')
    const who=truth?'':authors.length?cast(s,authors):'<span class="bb-player">'+mark+' Byrån</span>'
    $('.bb-news').insertAdjacentHTML('beforeend','<strong class="bb-print">'+(truth?'Sant!':'Bluff!')+'</strong>')
    $('.bb-strip').innerHTML=gleam+
      '<div class="bb-signed" data-count="'+authors.length+'">'+who+'<span>'+line+'</span></div>'+gleam
    if(truth){
      if(n) stage.insertAdjacentHTML('beforeend',confetti(6,'puff'))
      return
    }
    const {sweep,pieces}=BluffGame.celebration(n,s.names.length,authors.length)
    if(sweep){
      stage.classList.add('bb-sweep')
      $('.bb-mast').innerHTML='Århundradets bluff!'
    }
    stage.insertAdjacentHTML('beforeend',confetti(pieces,sweep?'gold':n===1?'puff':n>=4?'rain':'sides'))
  }

  function show(s,r){
    if(r!==round) return
    const t=s.bluff
    if(r.summary) return syncLaugh(s)
    const now=performance.now()
    // En ny avläsning får flytta fram filmen, aldrig spela om en stämpel.
    r.start=Math.min(r.start,now-t.elapsed)
    const at=now-r.start
    const frames=BluffGame.headlines(t)
    const k=frames.findIndex(f=>at<f.end)
    clearTimeout(r.cue)
    if(k<0){
      r.summary=true
      SoffSound.stop('byran')
      // Även vid ”Visa allt” hörs facit en gång. En återanslutning
      // direkt till sammanställningen ska vara tyst.
      if(t.showAll&&r.frame!==undefined&&!r.truthShown&&(r.host||r.solo)){
        SoffSound.effect('bluffSeal',voters(t,t.answer).length)
      }
      main.innerHTML=reveal(s,r.solo)
      window.scrollTo(0,0)
      syncLaugh(s)
      main.querySelectorAll('button.bb-lie').forEach(row=>{
        row.onclick=()=>{
          if(round!==r) return
          const clear=row.getAttribute('aria-pressed')==='true'
          r.send('bluffLaugh',clear?null:Number(row.dataset.card))
        }
      })
      on('bb-next',()=>{if(round===r) r.send('bluffNext')})
      return
    }
    const shot=frames[k]
    if(r.frame!==k){
      r.frame=k
      r.open=false
      const focused=!!document.activeElement&&document.activeElement===button('bb-all')
      main.innerHTML=story(s,r,shot,k,frames.length)
      if(focused) button('bb-all')?.focus({preventScroll:true})
      on('bb-all',()=>{if(round===r) r.send('bluffShow')})
      if((r.host||r.solo)&&at-shot.start<400) SoffSound.effect('bluffPress',voters(t,shot.j).length)
    }
    if(!r.open&&at>=shot.unveil){
      r.open=true
      r.truthShown=shot.j===t.answer
      unmask(s,shot.j)
      if((r.host||r.solo)&&at-shot.unveil<500){
        const full=$('.bb-stage').classList.contains('bb-sweep')
        SoffSound.effect(r.truthShown?'bluffSeal':full?'bluffGold':'bluffFound',voters(t,shot.j).length)
      }
    }
    const next=r.open?shot.end:shot.unveil
    r.cue=setTimeout(()=>show(s,r),Math.max(1,Math.ceil(next-at)))
  }

  function reveal(s,solo){
    const t=s.bluff,host=s.i<0,last=t.index===t.count-1
    const right=voters(t,t.answer)
    const extra=right.filter(i=>t.extra[i])
    const source=host?esc(t.source):'<a target="_blank" rel="noopener noreferrer" href="'+esc(t.link)+'">'+esc(t.source)+'</a>'
    return `<section class="bb-play bb-reveal ${host?'bb-tv':'bb-phone'}" >
      ${bar(s,t,solo)}<h2 class="bb-recap">${withGap(t.question)}</h2>
      <div class="bb-result">
        <article class="bb-true">
          <div class="bb-proof">${art(t.group)}<div class="bb-stamp">${icon('tick')}Sant!</div></div>
          <h3>${letters[t.answer]} · ${esc(t.answers[t.answer])}</h3>
          <p>${esc(t.more)}</p><small>Källa · ${source}</small>
          ${host?'<div class="bb-right">'+(right.length?'<b>+2 p</b> '+players(s,right):'Ingen hittade sanningen!')+'</div>':verdict(s)}
          ${host&&extra.length?'<div class="bb-extra"><b>+2 extra</b> '+players(s,extra)+'</div>':''}
        </article>
        ${reveals(s)}
      </div>
      <footer class="bb-after">
        ${last?'<strong class="bb-closed-score">'+mark+' Poängen avslöjas i finalen</strong>':standings(s,false)}
        ${host||solo?btn('bb-next',forward(last?'Starta finalen':'Nästa fråga'),'primary'):'<p>Värden går vidare på TV:n.</p>'}
      </footer>
    </section>`
  }
  const crown=`<svg class="bb-crown" aria-hidden="true" viewBox="0 0 94 63">
    <g fill="#ffc738" stroke="#102326" stroke-width="4" stroke-linejoin="round">
      <path d="M7 16 31 33 47 7 63 33 87 16 78 55H16Z"/>
      <path d="M15 49H79V60H15Z" fill="#ffe998"/><circle cx="7" cy="13" r="5"/><circle cx="47" cy="7" r="5"/><circle cx="87" cy="13" r="5"/>
      <path d="m47 23 7 9-7 9-7-9Z" fill="#c6371d" stroke-width="2"/>
    </g></svg>`
  function portraits(s,group,gold=false){
    return `<div class="bb-portraits" data-size="${group.length}">`+group.map(i=>
      `<div class="bb-star${s.names[i].length>10?' bb-long-name':''}">
        <div>${avatar(s.avatars[i])}${gold?crown:''}</div>
        <b>${esc(s.names[i])}</b>
      </div>`).join('')+'</div>'
  }
  function prizePage(s,plan){
    const t=s.bluff,n=plan.laughs,ids=n?plan.comic:t.best.authors
    // Vid delat skrattpris kan olika ord ha fått stämplar.
    const shared=n&&t.quotes?.[ids[0]]
    const quote=n?ids.every(i=>t.quotes?.[i]===shared)&&shared:t.best.text
    return `<article class="bb-special bb-humour">
      <div class="bb-mast"><i></i>${n?'Läsarnas val':'Kvällens fullträff'}<i></i></div>
      <h2>${n?'Skrattpriset':'Kvällens bluff'}</h2>
      ${portraits(s,ids)}
      ${quote?'<blockquote>”'+esc(quote)+'”</blockquote>':''}
      <p>${n?n+(n===1?' skrattstämpel':' skrattstämplar')+(ids.length>1?' var':''):'Lurade '+t.best.count+(t.best.count===1?' person':' personer')}</p>
    </article>`
  }
  function racePage(s){
    return `<article class="bb-race">
      <div class="bb-mast"><i></i>Sista löpet<i></i></div>
      <h2>Poängen räknas</h2>
      <ol style="--lanes:${s.names.length}">${s.names.map((name,i)=>
        `<li data-runner="${i}"><b>${esc(name)}</b><div class="bb-track"><span>${avatar(s.avatars[i])}</span></div><strong></strong></li>`
      ).join('')}</ol>
    </article>`
  }
  function countUp(t,r,ms){
    // Bygg upp från ställningen före sista frågan. Lås de främsta
    // platserna innan sista poängen trillar in.
    const progress=Math.max(0,Math.min(1,(ms-140)/3220))
    const {finalists,high}=r.plan
    const values=t.scores.map((n,i)=>{
      const start=t.before[i]
      if(progress<.38) return Math.round(start*progress/.38)
      const part=(progress-.38)/.62
      return start+Math.floor((n-start)*part)
    })
    const sealed=progress>=.76
    const sorted=values.map((_,i)=>i).sort((a,b)=>values[b]-values[a])
    const order=sealed?[...finalists,...sorted.filter(i=>!finalists.includes(i))]:sorted
    for(const [i,row] of r.rows.entries()){
      const hidden=sealed&&finalists.includes(i)
      const pos=order.indexOf(i)
      const label=hidden?'?':values[i]
      row.classList.toggle('bb-locked',hidden)
      row.style.setProperty('--pos',pos)
      row.querySelector('span').style.width=(hidden?100:100*values[i]/Math.max(1,high))+'%'
      row.lastElementChild.textContent=label
    }
  }
  function edition(s,r,id){
    const {winners,finalists,high}=r.plan
    if(id==='press') return `<div class="bb-hold">
      ${cover}<strong>Extra! Extra!</strong><h2>Stoppa pressarna!</h2><p>Redaktionen räknar poängen …</p></div>`
    if(id==='prize') return prizePage(s,r.plan)
    if(id==='race') return racePage(s)
    if(id==='drum') return `<div class="bb-wait">
      <div class="bb-mast"><i></i>Slutstriden<i></i></div>
      ${portraits(s,finalists)}
      <h2>Vem blir byråchef?</h2>
      <div class="bb-dots" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>`
    const mine=winners.includes(s.i),tie=winners.length>1
    const title=mine?(tie?'Du delar segern!':'Du vann!'):tie?'Delad seger!':'Ny byråchef!'
    return `<article class="bb-special bb-winners">
      <div class="bb-mast"><i></i>Bluffbyrån<i></i></div>
      <h2>${title}</h2>${portraits(s,winners,true)}
      <p>${gleam}${high} poäng${tie?' var':''}${gleam}</p>
    </article>${confetti(132,'gold')}`
  }
  // Rikta ljusen mot figurerna även när mobilen roteras. Den yttersta
  // ljuskäglan på varje sida breddas om fler än två delar en plats.
  function rig(stage){
    const backdrop=stage.querySelector('.bb-stage-lights')
    const lamps=Array.from({length:2},(_,side)=>{
      const lamp=document.createElement('div')
      lamp.className='bb-lamp'
      const dust=Array.from({length:33},(_,i)=>{
        const h=12+(i*37+side*7)%62
        const x=50+((i*53+i*i*7+side*45)%101-50)*h/180
        return '<i style="left:'+x+'%;top:'+h+'%;animation-delay:-'+((side*17+i*31)%47)/10+'s"></i>'
      })
      lamp.innerHTML='<div class="bb-beam">'+dust.join('')+'</div>'
      backdrop.append(lamp)
      return lamp
    })
    function focus(){
      const w=backdrop.clientWidth,h=backdrop.clientHeight
      const targets=[...stage.querySelectorAll('.bb-wait .bb-star>div')].map(e=>e.getBoundingClientRect())
      const win=stage.dataset.scene==='winner'
      for(const [i,lamp] of lamps.entries()){
        const from=(i ? .755 : .245)*w
        const target=targets.length===2?targets[i]:null
        const x=target?target.left+target.width/2:w*(win ? .5 : i ? .69 : .31)
        const y=target?target.bottom:h*(win ? .6 : .67)
        const width=target?Math.max(target.width*2.7,w*.19):w*.48
        const d=Math.hypot(x-from,y+h*.048)
        lamp.style.left=from+'px'
        lamp.style.width=width+'px'
        lamp.style.setProperty('--a',Math.atan2(width*.45,d)+'rad')
        lamp.style.height=d+'px'
        lamp.style.transform='translateX(-50%) rotate('+Math.atan2(from-x,y+h*.048)+'rad)'
      }
    }
    const observer=new ResizeObserver(focus)
    observer.observe(backdrop)
    observer.observe(stage.querySelector('.bb-scene'))
    return {focus,stop:()=>observer.disconnect()}
  }
  function present(s,r){
    if(round!==r||r.summary) return
    const t=s.bluff,now=performance.now()
    r.start=Math.min(r.start,now-t.elapsed)
    const at=now-r.start
    const frame=!t.skipped&&r.plan.frames.find(f=>at<f.end)
    clearTimeout(r.cue)
    if(!frame){
      r.summary=true
      SoffSound.stop('byran')
      r.lights?.stop()
      main.innerHTML=final(s,r.solo)
      window.scrollTo(0,0)
      on('bb-again',practiceMenu)
      on('bb-lobby',()=>request('reset'))
      return
    }
    const {id,start,end}=frame
    if(!r.frame){
      main.innerHTML=`<section class="bb-finale" aria-label="Prisutdelning">
        <div class="bb-stage-lights" aria-hidden="true"></div>
        <div class="bb-final-bar"><b>${mark} Final</b>
          ${r.host||r.solo?btn('bb-skip',forward('Visa resultat'),'bb-all'):''}
        </div>
        <div class="bb-scene" aria-live="polite"></div>
      </section>`
      r.lights=rig($('.bb-finale'))
      on('bb-skip',()=>{if(round===r) r.send('bluffSkip')})
      window.scrollTo(0,0)
    }
    if(r.frame!==id){
      r.frame=id
      const stage=$('.bb-finale')
      stage.dataset.scene=id
      $('.bb-scene').innerHTML=edition(s,r,id)
      r.lights.focus()
      if(id==='race') r.rows=Array.from(stage.querySelectorAll('[data-runner]'))
      else r.rows=null
      SoffSound.stop('byran')
      if((r.host||r.solo)&&at-start<430) SoffSound.effect('byran-'+id)
    }
    const racing=id==='race'
    if(racing) countUp(t,r,at-start)
    const wait=racing&&at-start<3460?Math.min(95,end-at):end-at
    r.cue=setTimeout(()=>present(s,r),Math.max(1,Math.ceil(wait)))
  }

  function final(s,solo){
    const t=s.bluff,high=Math.max(...t.scores),winners=t.scores.flatMap((n,i)=>n===high?[i]:[])
    const headline=winners.length===1?'Byråchef':winners.length===s.names.length?'Helt lika!':'Delad seger!'
    const title=winners.length===s.names.length?'Alla fick '+high+' p':
      winners.length>2?winners.length+' vinnare med '+high+' p var':joinNames(s,winners)
    const most=Math.max(...t.applause)
    const comic=t.applause.flatMap((n,i)=>n===most?[i]:[])
    const prize=most?`<aside class="bb-prize">${smile}<div><b>Skrattpriset · ${most} ${most===1?'stämpel':'stämplar'}</b><br>${players(s,comic)}</div></aside>`:''
    const favorite=t.best?`<aside class="bb-best">
      <b>Kvällens bluff</b><p>${withGap(t.best.question)}</p>
      <strong>”${esc(t.best.text)}”</strong>
      <p>${players(s,t.best.authors)} lurade ${t.best.count} ${t.best.count===1?'person':'personer'}.</p>
    </aside>`:''
    return `<section class="bb-final">
      <div class="bb-champ"><div class="bb-cup">${art(8)}</div><h2>${headline}</h2><strong>${title}</strong>${favorite}</div>
      <div class="bb-list">
        ${prize}
        ${standings(s,true)}
        ${s.i<0?btn('bb-lobby',forward('Till lobbyn'),'primary'):
          solo?btn('bb-again',forward('Prova igen'),'primary'):'<p>Värden väljer nästa spel i lobbyn.</p>'}
      </div>
    </section>`
  }

  function clock(r){
    if(round!==r||!r.deadline) return
    const seconds=Math.max(0,Math.ceil((r.deadline-performance.now())/1000))
    if(seconds===r.left) return
    const timer=$('.bb-bar [role=timer]')
    timer.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    timer.classList.toggle('bb-last',seconds<=10)
    if(r.host&&seconds>0&&seconds<=5&&r.left>seconds) SoffSound.effect('tap')
    r.left=seconds
    if(!seconds) r.send('poll')
  }
  function sync(s,r){
    const t=s.bluff
    if(t.phase==='final') return present(s,r)
    if(t.phase==='reveal') return show(s,r)
    if(t.phase!=='write'&&t.phase!=='vote') return
    if(!r.solo){
      const ready=t.sent+' av '+s.names.length+(t.phase==='write'?' har bluffat':' har röstat')
      if($('.bb-counter').textContent!==ready) $('.bb-counter').textContent=ready
      if(r.host) main.querySelectorAll('.bb-trail>div').forEach((item,i)=>{
        const state=t.ready[i]?'done':!s.online[i]?'away':'waiting'
        if(item.dataset.state===state) return
        item.dataset.state=state
        const title=state==='done'?'Klar':state==='away'?'Pausad':'Väntar'
        item.setAttribute('aria-label',s.names[i]+' · '+title)
        item.querySelector('span').innerHTML=icon(state==='done'?'tick':state==='away'?'wifi':'wait')
      })
    }
    if(t.remaining!==undefined){
      r.deadline=performance.now()+t.remaining
      clock(r)
    }
  }
  function render(s,practiceSend){
    const t=s.bluff,solo=!!practiceSend,host=s.i<0,send=practiceSend||request
    const key=[s.version,t.phase,t.index,!!t.choices,typeof t.written==='string',t.pick].join('/')
    if(!host&&!solo) $('#roomcode').textContent=s.names[s.i]
    if(round?.key===key) return sync(s,round)
    if(!solo&&(t.phase!=='write'||t.choices||t.written!==null)) forgetDraft()
    const before=round
    if(modal.open) modal.close()
    page(host?'bluff-tv':solo?'bluff-demo':'bluff-phone','')
    style()
    if(solo) exit('Till start',goHome)
    else if(host&&t.phase!=='final') exit('Till lobbyn',()=>dialog('Avbryt spelet?',
      '<p>Svaren och poängen raderas. Alla behåller sina platser.</p>','Till lobbyn',()=>request('reset')))
    else exit('')
    const r=round={key,host,solo,send,phase:t.phase}
    if(t.phase==='final'){
      r.plan=BluffGame.ceremony(t)
      r.start=performance.now()-t.elapsed
      present(s,r)
      return
    }
    if(t.phase==='reveal'){
      r.start=performance.now()-t.elapsed
      show(s,r)
      return
    }
    main.innerHTML=board(s,solo)
    inputs(s,r)
    if((host||solo)&&before?.phase!==t.phase) SoffSound.effect(t.phase==='write'?'bluffType':'card')
    else if((t.written!=null||t.pick!=null)&&before) SoffSound.effect('stamp')
    if(t.remaining!==undefined) r.clock=setInterval(()=>clock(r),180)
    sync(s,r)
  }
  return {icon:mark,home,poster,choices,bindChoices,mode,seat,help,selection,summary,
    style,stop,forgetDraft,render,configure:value=>Object.assign(settings,value)}
})()
