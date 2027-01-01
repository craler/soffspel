// Händelser för TV, varje privat kontroll och den lokala övningen.
// En vy lever hela momentet. Avläsningarna byter inte ut ett pågående drag.
const TickLive = (() => {
  const title={blackout:'Strömavbrott',broadcast:'Radiosignal',signal:'På min signal'}
  const effect=name=>SoffSound.effect(name)
  const label=(s,i)=>esc(s.names[i]??'Lo')
  const labels=(s,ids)=>ids.map(i=>label(s,i)).join(', ')
  let current
  function stop(){
    if(!current) return
    current.abort.abort()
    current=null
    delete main.dataset.event
    delete main.dataset.lighting
    for(const node of main.querySelectorAll('.live-room,.live-search,.live-auction,.live-fault,.live-prompt,.live-tabs')) node.remove()
    if(modal.open&&modal.querySelector('.live-help')) modal.close()
  }
  function lighting(t){
    if(t.status==='won') return 'clear'
    if(!t.live||t.status!=='playing')return 'normal'
    if(t.live.fault)return 'reserve'
    if(t.live.phase==='blackout')return t.live.help?'flood':'dark'
    return t.remainingMs<=30000?'danger':t.live.phase==='signal'?'alert':'normal'
  }
  function help(){
    const a=current?.state.tick.live
    if(!a||a.phase==='puzzle')return false
    const text=a.phase==='broadcast'?TickReceiver.help:a.phase==='blackout'?
      '<p><b>Samtal.</b> Svara med ljud eller läs tyst. Läs upp de tre märkena i ordning.</p><p><b>UV-lampa.</b> Svep över väggen, bordet och luckan. Läs upp två siffror per märke.</p><p><b>Kod.</b> Fyll i dina markerade siffror. Det första märket ger det första sifferparet.</p>':
      '<p><b>Balans.</b> Håll kulan i ringen och stanna där. Om du också läser av mätaren låser sig kulan automatiskt.</p><p><b>Signal.</b> När visaren når fältet, ropa NU! Du kan också trycka för att ge tecken på mobilerna.</p><p><b>Klipp.</b> Tryck när du får signalen. En miss kostar två sekunder. Nästa varv ger en ny chans.</p>'
    dialog(title[a.phase],'<div class="live-help">'+text+'</div>')
    return true
  }
  function clock(ms){
    const sec=Math.max(0,Math.ceil(ms/1000))
    return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
  }

  const dial=`<svg class="live-dial" viewBox="0 0 200 200" role="img" aria-label="Mätare med markerat fält">
    <g fill="none" stroke="#413c31">
      <circle r="88" cx="100" cy="100" stroke-width="12" opacity=".3"/>
      <circle r="88" cx="100" cy="100" stroke-width="13" stroke="#13805e" transform="rotate(90 100 100)" pathLength="${TickEvents.period}" class="live-green"/>
      ${Array.from({length:60},(_,j)=>`<path stroke-width="${j%5?1:2.5}" transform="rotate(${6*j} 100 100)" d="M100 6v${j%5?7:14}"/>`).join('')}
    </g>
    <g fill="#343029" font-family="Soff Siffror,monospace" font-size="12" font-weight="800" text-anchor="middle">
      <text x="100" y="34">II</text><text x="33" y="104">I</text>
      <text x="167" y="104">III</text><text x="100" y="175">IV</text>
    </g>
    <text class="live-static-dial" font-family="Soff Siffror,monospace" font-size="29" font-weight="800" text-anchor="middle" fill="#332b21" x="100" y="110"></text>
    <g class="live-hand">
      <path d="M96 68H104L102 186L100 193L98 186Z" stroke="#752626" fill="#b6291d"/>
      <path d="M97 70H103V84H97Z" fill="#272522"/>
      <circle cx="100" cy="100" r="10" stroke="#726b55" fill="#292923"/>
      <circle cx="99" cy="99" r="5" fill="#bbaf9a"/>
    </g>
  </svg>`

  function signalPanel(box,s,send,signal){
    const {tick:t,i}=s,a=t.live
    const holder=a.holders.includes(i),reader=a.reader===i,cutter=a.cutters.includes(i)
    const wire=a.wire,color=t.colors[wire],name=TickControls.colorNames[TickGame.palette.indexOf(color)]
    const action=cutter?'Klipp '+name.toLowerCase()+' · '+(wire+1):''
    const tool=`<i></i><i></i>${TickControls.snips}`
    box.innerHTML=`<div class="live-role live-holder" hidden></div>
      ${reader?`<div class="live-role live-reader" hidden>
        <h2>${a.solo?'Klipp på signal':'Ge signalen'}</h2>
        <p class="live-guide">${a.solo?'Tryck på Klipp när mätaren visar NU!':'Ropa NU när mätaren ger signal. Du kan också ge tecken med knappen.'}</p>
        ${dial}
        <b class="live-reading" role="status">Vänta …</b>
        ${a.solo?'':btn('cue','Ge tecken','primary','disabled')}</div>`:''}
      ${cutter?`<div class="live-role live-cutter" hidden>
        ${a.solo?'':`<h2>Din sladd · ${wire+1}</h2><p class="live-guide">Klipp när <strong>${label(s,a.reader)}</strong> ger signal.</p>`}
        ${a.solo?'':`<label class="live-wire" data-id="wire${wire}" for="live-clip" style="--wire:${color}" aria-hidden="true">
          ${tool}<b>${wire+1}</b></label>`}
        <b class="live-reading" role="status"></b>
        ${btn('cutNow',(a.solo?`<span class="live-wire mini" data-id="wire${wire}" style="--wire:${color}" aria-hidden="true">${tool}</span>`:'')+action,
          'primary',`id="live-clip" aria-label="${action}" disabled`)}
        <small>En miss kostar 2 sekunder.</small>
      </div>`:''}
      <p class="live-crew"></p>`
    const holderBox=box.querySelector('.live-holder')
    const readerBox=box.querySelector('.live-reader')
    const clipBox=box.querySelector('.live-cutter')
    const crew=box.querySelector('.live-crew')
    const clip=button('cutNow'),cue=button('cue')
    const pointer=box.querySelector('.live-hand')
    const staticDial=box.querySelector('.live-static-dial')
    const reduced=matchMedia('(prefers-reduced-motion:reduce)')
    const face=readerBox?.querySelector('.live-reading'),note=clipBox?.querySelector('.live-reading')
    let balance,anchor,ready=false,callUntil=0,waiting=0,done=false,attempt=0,wide=false,frame,clockEnd=0
    on('cutNow',()=>{if(!clip.disabled)send({event:'cut',attempt})})
    on('cue',()=>{if(!cue.disabled)send({event:'cue'})})
    const write=(node,text)=>{if(node.textContent!==text) node.textContent=text}
    function paint(now){
      if(signal.aborted)return
      const active=ready&&now<clockEnd
      if(reader&&!readerBox.hidden){
        const {open,pos,from}=TickEvents.dial(active?now-anchor:0,wide)
        if(reduced.matches){
          const wait=Math.ceil(((from-pos+TickEvents.period)%TickEvents.period)/1000)
          write(staticDial,!active?'–':open?'NU!':wait+' s')
        }else pointer.style.transform='rotate('+pos*360/TickEvents.period+'deg)'
        readerBox.classList.toggle('give',active&&open)
        write(face,!active?'Väntar på balans':open?'NU!':'Vänta …')
        const canCue=active&&open
        if(cue&&cue.disabled===canCue) cue.disabled=!canCue
      }
      if(cutter&&!clipBox.hidden){
        const nowCalled=callUntil>now
        const canCut=!done&&active&&now>=waiting
        if(clip.disabled===canCut) clip.disabled=!canCut
        clipBox.classList.toggle('give',nowCalled&&!done)
        clipBox.classList.toggle('snipped',done)
        write(note,done?'Klippt!':now<waiting?'Miss · −2 s':!active?'Väntar på balans':
          nowCalled?'NU!':a.solo?'':'Vänta på signal')
      }
    }
    function run(now){
      if(signal.aborted)return
      paint(now)
      frame=requestAnimationFrame(run)
    }
    if(reader||cutter)frame=requestAnimationFrame(run)
    signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
    return next=>{
      const t=next.tick,v=t.live,now=performance.now()
      const stable=v.steady.includes(i)
      const showBalance=holder&&(!reader||!stable)
      ready=v.steady.length===v.holders.length
      clockEnd=now+t.remainingMs
      holderBox.hidden=!showBalance
      if(showBalance){
        if(!balance)balance=TickBalance.mount(holderBox,send,t.seed+i*59,signal,!reader)
        balance.update(v.holdMs)
      }else if(balance){
        balance.update(v.holdMs)
        balance.stop()
        balance=null
      }
      if(reader){
        readerBox.hidden=showBalance
        wide=v.help
        const [from,to]=TickEvents.windowMs(wide)
        const zone=box.querySelector('.live-green')
        zone.setAttribute('stroke-dasharray',(to-from)+' '+TickEvents.period)
        zone.setAttribute('stroke-dashoffset',-from)
        if(ready&&Number.isFinite(v.dialMs)){
          const sample=now-v.dialMs
          anchor=anchor===undefined||Math.abs(sample-anchor)>160?sample:Math.min(sample,anchor+3)
        }else anchor=undefined
      }
      if(cutter){
        clipBox.hidden=showBalance
        if(v.cueMs&&callUntil<now)effect('ready')
        callUntil=now+(v.cueMs||0)
        waiting=now+t.retryMs
        attempt=t.attempt
        done=t.ready.includes(i)
      }
      const left=v.cutters.filter(j=>!t.ready.includes(j))
      crew.textContent=a.solo?'Övning · Du sköter alla roller':
        ready?'Kvar att klippa · '+left.map(j=>s.names[j]).join(', '):
          'Balanserar · '+v.steady.length+' av '+v.holders.length+' stabila'
      paint(now)
    }
  }

  function describe(a){
    if(a.phase==='broadcast')return 'Den som har radion får den exakta frekvensen.'
    if(a.phase==='blackout')return 'Nödljuset visar alla sex sifferpar på en gång.'
    if(a.phase==='signal')return 'Laget får tre sekunder att klippa på varje varv.'
    return 'Alla får en ledtråd och bilden till sin fråga.'
  }
  function showTip(t){
    const id=t.modules[t.stage],a=t.live
    dialog('Din ledtråd',`<div class="live-help">
      <p>${esc(id==='safe'?TickLocks.guide(t.lock,t.question).prompt:TickGame.kits[id]?.ask?.(true)||t.question)}</p>
      <div class="live-example">${TickPanels.picture(id,a.partner)}</div>
      <p><b>${esc(a.tip||TickGame.kits[id]?.help||'Jämför din fråga med bilden.')}</b></p>
      </div>`)
    TickGame.kits[id]?.activate?.(modal.querySelector('.tick-picture'))
  }
  const skipPrice=TickEvents.skipCost
  function skipButton(s,send){
    const t=s.tick,skip=t.skip
    const box=$('.live-auction')
    const sendSkip=action=>send({event:'skip',stage:t.stage,bid:skip.bid,action})
    const amount='−'+skipPrice+' s'
    if(skip.proposal){
      const own=skip.proposal.by===s.i
      const text=own?'Du vill hoppa över':label(s,skip.proposal.by)+' vill hoppa över'
      box.innerHTML=`<div class="live-skip-vote" role="status"><b>
        <span>${text} · ${own?'Väntar':'Svara inom'}</span>
        <span>${own?'Ditt förslag':'Hoppa över?'} ·</span>
        <span class="live-bid-time"></span></b></div>
        <div class="live-offer-actions">${btn('declineSkip',own?'Ångra':'Nej')}
        ${own?'':btn('acceptSkip','Godkänn · '+amount,'primary')}</div>`
      on('declineSkip',()=>sendSkip('decline'))
      on('acceptSkip',()=>sendSkip('buy'))
      return
    }
    const both=!!t.live
    box.classList.toggle('two-offers',both)
    box.insertAdjacentHTML('beforeend',btn('skip','Hoppa över · '+amount,'live-pass',
      t.remainingMs<=skipPrice*1000?'disabled title="För lite tid kvar"':''))
    on('skip',()=>dialog('Hoppa över gåtan?',
      `<div class="live-help"><p>${skip.solo?'Du går':'Hela laget går'} vidare direkt och klockan tappar ${skipPrice} sekunder. Det går bara en gång per runda.</p>
       ${skip.solo?'':'<p>'+(t.duos?'Din medspelare':'En lagkamrat')+' behöver godkänna på sin mobil.</p>'}</div>`,
      skip.solo?'Hoppa över · '+amount:'Föreslå för laget',()=>sendSkip(skip.solo?'buy':'propose')))
  }
  function auction(s,send){
    const t=s.tick,a=t.live
    const box=$('.live-auction')
    box.hidden=a?.phase==='broadcast'&&a.tuned
    if(box.hidden)return
    const id=[a?.bid,a?.help,!!a?.proposal,t.remainingMs<=15000,t.skip?.bid,!!t.skip?.proposal,t.remainingMs<=skipPrice*1000].join('/')
    if(box.dataset.key===id)return
    if(box.dataset.key&&modal.open&&modal.querySelector('.live-help')&&$('#confirm'))modal.close()
    box.dataset.key=id
    box.classList.remove('two-offers')
    if(t.skip?.proposal||!a){
      box.innerHTML=''
      skipButton(s,send)
      return
    }
    if(a.help){
      box.innerHTML=a.phase==='puzzle'?btn('showTip',t.skip?'Visa ledtråd':'Visa min ledtråd','live-bought'):
        '<b>'+(a.phase==='broadcast'?'Frekvensen visas på radion':a.phase==='blackout'?'Nödljus på':'Större fält · 3 s')+'</b>'
      on('showTip',()=>showTip(t))
      if(t.skip)skipButton(s,send)
      return
    }
    const bid=a.bid
    if(t.remainingMs<=15000){
      box.textContent='För lite tid för en ledtråd'
    }else if(a.proposal){
      const own=a.proposal.by===s.i
      const short={puzzle:'Bild + tips',broadcast:'Frekvens',blackout:'Nödljus',signal:'3 s att klippa'}[a.phase]
      box.innerHTML=`<div><b>
        <span class="live-long">${own?'Väntar på laget':label(s,a.proposal.by)+' vill köpa hjälp'}</span>
        <span class="live-short">${own?'Ditt förslag':label(s,a.proposal.by)} · ${short}</span>
        · <span class="live-bid-time"></span></b>
        <span class="live-long">${describe(a)}</span></div>
        <div class="live-offer-actions">${btn('decline',own?'Ångra':'Nej')}
        ${own?'':btn('accept','Godkänn · −15 s','primary')}</div>`
      on('decline',()=>send({event:'decline',bid}))
      on('accept',()=>send({event:'buy',bid}))
    }else{
      const text=a.phase==='broadcast'?'Visa frekvens':a.phase==='blackout'?'Tänd nödljus':a.phase==='signal'?'Förläng signalen':t.skip?'Ledtråd':'Köp en ledtråd'
      box.innerHTML=btn('propose',text+' · −15 s','live-sell')
      on('propose',()=>dialog('Byt 15 sekunder mot hjälp?',`<div class="live-help"><p>${describe(a)}</p>
        ${a.solo?'':'<p>En lagkamrat behöver godkänna köpet på sin mobil.</p>'}</div>`,
        a.solo?'Köp · −15 s':'Föreslå för laget',()=>send({event:a.solo?'buy':'propose',bid})))
      if(t.skip)skipButton(s,send)
    }
  }

  function fault(s,send){
    const f=s.tick.live.fault
    const note=$('.live-fault')
    if(!f){
      const miss=note?.querySelector('.miss')
      if(miss) $('.tick-own').append(miss)
      note?.remove()
      return
    }
    const mine=f.operator===s.i
    if(!note){
      const anchor=mine?$('.tick-own'):$('.tick-top')
      anchor.insertAdjacentHTML(mine?'beforebegin':'afterend',`<div class="live-fault${mine?' repair':''}">
        <b>${mine?'Återställ strömmen':label(s,f.operator)+' återställer strömmen'} · <span></span></b>
        ${mine?`<small>${f.sequence?'Tryck '+f.sequence.join(' · '):'Följ siffrorna på TV:n'}</small>
          <div class="live-breakers">${[1,2,3].map(k=>btn('reset'+k,k)).join('')}</div>
          <div class="live-lamps" role="status"><i></i><i></i><i></i></div>
          ${btn('powerPanel','Visa min gåta','','aria-expanded="true"')}`:''}
      </div>`)
      // Vid ensamspel får samma person både tidsavdrag och brytare.
      const miss=s.tick.live.solo&&$('.tick-own .miss')
      if(miss) $('.live-fault').prepend(miss)
      // Gåtan ligger kvar med spelarens egna val medan brytarna visas.
      if(mine)on('powerPanel',()=>{
        const toggle=button('powerPanel')
        const folded=toggle.closest('.live-fault').classList.toggle('folded')
        toggle.textContent=folded?'Till brytarna':'Visa min gåta'
        toggle.setAttribute('aria-expanded',!folded)
      })
    }
    if(!mine)return
    $('.live-lamps').setAttribute('aria-label',f.step+' av tre rätt')
    for(let k=1;k<=3;k++){
      $('.live-lamps').children[k-1].classList.toggle('on',k<=f.step)
      on('reset'+k,()=>{effect('lever');send({event:'restore',key:k,serial:f.serial})})
    }
  }
  function roomMount(a,view){
    const bench=$('.tick-bench')
    if(!bench)return
    // Glödlampan, skenet på bordet och fönsterljuset har egna lager så att
    // de följer fotot även när det beskärs för olika skärmar.
    bench.insertAdjacentHTML('beforeend',`<div class="live-room"><i class="live-bulb"></i>
      <i class="live-glow"></i><i class="live-blinds"></i><i class="live-beacon"></i>
      <div class="live-dust">${Array.from({length:28},(_,i)=>
        `<i style="left:${11+(i*37)%28}%;top:${19+(i*47)%39}%;animation-delay:-${(i*.83).toFixed(2)}s"></i>`).join('')}</div></div>`)
    if(a.phase==='broadcast')bench.querySelector('.live-room').insertAdjacentHTML('beforeend',TickReceiver.gauge)
    if(a.phase==='blackout'){
      bench.parentElement.insertAdjacentHTML('beforeend',
        '<div class="live-search">'+TickBlackout.screen(a.tiles)+'</div>')
      view.aim=TickUV.mount($('.live-search .live-shadow'),view.abort.signal,{
        model:$('.tick-bomb'),center:TickBomb.drawerPoint(view.state.tick)
      })
    }
    if(!a.solo)$('.tick-stage').insertAdjacentHTML('beforeend','<div class="live-prompt" role="status"></div>')
  }
  function room(s){
    const t=s.tick,a=t.live
    const offer=t.skip?.proposal
    const skipVote=offer?`<span class="live-vote">${label(s,offer.by)} vill hoppa över · −${skipPrice} s · Svara på mobilen</span>`:''
    if(!a){
      const notice=$('.live-prompt')
      if(notice.innerHTML!==skipVote)notice.innerHTML=skipVote
      return
    }
    if(a.phase==='blackout') TickBlackout.shine($('.live-search .live-torch'),a,current.aim)
    if(a.phase==='broadcast')TickReceiver.indicate(a.level)
    if(a.solo)return
    const notice=$('.live-prompt')
    const f=a.fault
    const drawer=a.beam&&(a.help||TickEvents.spot(...a.beam)===TickEvents.drawer)
    const key=[a.phase,a.help,a.wave,a.steady,a.picked,a.tuned,a.level,a.proposal?.by,offer?.by,f?.step,t.ready,drawer].join('/')
    if(notice.dataset.key===key) return
    notice.dataset.key=key
    let content=''
    if(f){
      content=`<div class="live-alarm"><b>Reservkraft · ${label(s,f.operator)}</b>
        <div>${f.sequence.map((key,i)=>`<span class="${f.step>i?'on':''}">${key}</span>`).join('')}</div>
        <small>Brytare i ordning · <span class="live-auto"></span></small></div>`
    }else if(a.phase==='blackout'){
      const solved=a.slots.filter(i=>t.ready.includes(i)).length
      const tag=a.tiles[TickEvents.drawer]
      const text=drawer?'I luckan · '+tag.mark+' '+tag.pair:
        a.help?'Nödljus på':solved===6?'Lys på alla tre märkena':'Sök på väggen, bordet och i luckan'
      content=`<div class="live-search-title"><b>Strömavbrott${t.bonusSeconds?' +'+t.bonusSeconds+' s':''}</b>
        <span>${a.picked?'Samtal besvarat':'Svara · '+label(s,a.caller)} &nbsp; / &nbsp; UV-lampa · ${label(s,a.lamp)}</span></div>
        <div class="live-search-count"><b>${solved} av 6 rätt</b>
        <span>${esc(text)}</span><strong role="timer">${clock(t.remainingMs)}</strong></div>`
    }else if(a.phase==='broadcast'){
      content=TickReceiver.notice(s)
    }else if(a.phase==='signal'){
      const ready=a.holders.length===a.steady.length
      const left=a.cutters.filter(i=>!t.ready.includes(i))
      content=`<div class="live-order">
        <b>På min signal <small>${a.wave+1}/2</small></b>
        <span>${ready?'Signal · '+label(s,a.reader):'Balans · '+labels(s,a.holders.filter(i=>!a.steady.includes(i)))}</span>
        <strong>Klipp · ${labels(s,left)}</strong>
      </div>`
    }
    if(a.proposal) content+=`<span class="live-vote">${label(s,a.proposal.by)} vill köpa hjälp · −15 s · Svara på mobilen</span>`
    content+=skipVote
    if(notice.innerHTML!==content)notice.innerHTML=content
  }

  function mount(view){
    const {state:s,send}=view,t=s.tick,a=t.live
    if(!a){
      if(s.i===-1)$('.tick-stage').insertAdjacentHTML('beforeend','<div class="live-prompt" role="status"></div>')
      return
    }
    if(s.i===-1||a.solo)roomMount(a,view)
    if(s.i===-1||a.phase==='puzzle')return
    const part=t.bonusSeconds?' +'+t.bonusSeconds+' s':a.solo||a.phase!=='signal'?'':' · '+(a.wave+1)+'/2'
    $('.tick-panel').innerHTML=`<div class="tick-top"><b>${title[a.phase]}${part}</b>
      <span role="timer">${clock(t.remainingMs)}</span></div>
      <div class="live-game"></div>`
    const panel=a.phase==='signal'?signalPanel:a.phase==='broadcast'?TickReceiver.panel:TickBlackout.panel
    view.refresh=panel($('.live-game'),s,send,view.abort.signal)
    window.scrollTo(0,0)
  }
  function step(){
    if(!current||document.hidden)return
    const {state:s,stamp}=current,t=s.tick,a=t.live
    const now=performance.now(),elapsed=now-stamp
    if(a?.fault){
      const left=Math.max(0,Math.ceil((a.fault.leftMs-elapsed)/1000))+' s'
      for(const node of main.querySelectorAll('.live-auto,.live-fault>b>span'))node.textContent=left
    }
    const bid=t.skip?.proposal||a?.proposal
    const offer=bid&&main.querySelector('.live-bid-time')
    if(offer){
      const seconds=Math.max(0,Math.ceil((bid.leftMs-elapsed)/1000))+' s'
      if(offer.textContent!==seconds)offer.textContent=seconds
    }
    if(t.skip&&t.remainingMs-elapsed<=skipPrice*1000){
      const skip=button('skip')||button('acceptSkip')
      if(skip)skip.disabled=true
    }
    if(a&&!a.solo&&t.remainingMs>elapsed){
      const delay=a.phase==='signal'?(a.cutters.includes(s.i)?145:260):
        a.phase==='blackout'?(s.i===-1?90:380):a.phase==='broadcast'&&!a.tuned?(s.i===-1?190:390):a.fault?220:0
      if(delay&&now-current.lastPoll>=delay){
        current.lastPoll=now
        request('poll')
      }
    }
  }
  function update(s,send){
    const t=s.tick,a=t.live
    if((!a&&!t.skip)||a?.waiting||t.status!=='playing')return stop()
    const id=[s.version,a?.phase,t.seed,t.stage,a?.wave,s.i].join('/')
    const changed=id!==current?.id
    const dark=lighting(t)
    if(changed){
      stop()
      current={id,abort:new AbortController(),send,lastPoll:performance.now()}
    }
    if(a){
      main.dataset.event=a.phase
      main.dataset.lighting=dark
    }
    Object.assign(current,{state:s,stamp:performance.now()})
    if(changed)mount(current)
    if(s.i===-1||a?.solo)room(s)
    if(s.i!==-1){
      current.refresh?.(s)
      if(a)fault(s,send)
      if(!$('.live-auction'))$('.tick-panel').insertAdjacentHTML('beforeend','<div class="live-auction"></div>')
      auction(s,send)
    }
    step()
  }
  return {update,step,help,lighting,stop}
})()
