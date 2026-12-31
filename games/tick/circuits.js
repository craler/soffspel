// Spelaren skickar bara brädets läge vid låsning. Målet finns på en annan mobil.
const TickCircuits = shuffle=>{
  const cells=[0,1,2,3,4,5], dials=[0,1,2]
  const labels='ABCDEFGHIJ'
  const directions=['upp','höger','ner','vänster']
  const vector=(n,max)=>row=>Array.isArray(row)&&row.length===n&&
    cells.slice(0,n).every(i=>Number.isInteger(row[i])&&row[i]>=0&&row[i]<=max)
  const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>a[i]===v)
  const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1
  const blank=[0,0,0,0,0,0],north=[0,0,0],ordered=[1,2,3,4,5,0]
  const toggle=(row,i)=>row.map((v,j)=>i===j||adjacent(i,j)?1-v:v)
  const turn=(row,i)=>row.map((v,j)=>(v+4+(i===j?1:Math.abs(i-j)===1?-1:0))%4)
  function slide(row,tile){
    const from=row.indexOf(tile),to=row.indexOf(0)
    if(!adjacent(from,to)) return null
    const next=row.slice()
    next[to]=tile
    next[from]=0
    return next
  }

  // Bredden först ger det kortaste avståndet till varje mål, även om flera
  // olika följder av knapptryckningar kommer fram till samma bild.
  const opening=new WeakMap()
  function targets(initial,buttons,move,min,max){
    const seen=new Set([initial.join('')]),deck=[]
    let layer=[initial]
    for(let depth=1;depth<=max;depth++){
      const next=[]
      for(const row of layer)for(const button of buttons){
        const result=move(row,button)
        if(!result||seen.has(result.join(''))) continue
        seen.add(result.join(''))
        opening.set(result,{depth,keys:[...(opening.get(row)?.keys||[]),button].slice(0,2)})
        next.push(result)
      }
      if(depth>=min) deck.push(...next)
      layer=next
    }
    return deck
  }

  // Rörens lägen räknas medurs från norr. Läge 0 kopplar upp och höger,
  // läge 1 höger och ner osv. Talet 4 i ett svar betyder att röret inte används.
  const pipes=[1,1,1,0,0,3]
  const ports=[[0,0],[1,0],[2,0],[2,1],[5,1],[5,2],[4,2],[3,2],[3,3],[0,3]]
  const port=(i,side)=>ports.findIndex(([cell,d])=>cell===i&&d===side)
  const neighbor=(i,side)=>i+[-3,1,3,-1][side]
  const flip=side=>(side+2)%4
  const pipeMove=(row,i)=>row.map((v,j)=>i===j?(v+1)%4:v)
  function pathways(){
    const routes=[]
    function walk(start,i,entry,path){
      if(path[i]!==4) return
      for(const exit of [(entry+1)%4,(entry+3)%4]){
        const next=path.slice()
        next[i]=exit===(entry+1)%4?entry:exit
        const end=port(i,exit)
        if(end===-1) walk(start,neighbor(i,exit),flip(exit),next)
        else if(end>=3) routes.push({clue:[start,end],choice:next})
      }
    }
    for(const start of dials) walk(start,start,0,Array(6).fill(4))
    return routes.filter(r=>r.choice.filter(v=>v!==4).length>=3&&
      routes.filter(other=>same(other.clue,r.clue)).length===1)
  }
  const routes=pathways()
  function flow(start,row){
    const path=Array(6).fill(4),backwards=[]
    let i=start,entry=0
    while(path[i]===4){
      const a=row[i],b=(a+1)%4
      if(entry!==a&&entry!==b) break
      const exit=entry===a?b:a
      path[i]=a
      backwards[i]=entry===b
      const end=port(i,exit)
      if(end!==-1) return {path,end,backwards}
      i=neighbor(i,exit)
      entry=flip(exit)
    }
    return {path,end:-1,backwards}
  }

  // Blanda först och prioritera sedan mål med fler nödvändiga drag.
  // På små kortlekar kan även åtta spelare få olika bilder.
  function puzzle(id,{priority,flips=[],...info},deck,question,valid,draw,mount){
    function target(clue,q){
      const card=deck.find(row=>same(clue,row))
      if(!card||q===undefined||q===question(card))return card
      const flip=flips.find(f=>f.ask===q)
      if(flip)return deck.find(row=>same(flip.turn(card),row))
    }
    return {
      ...info,valid,mount,activate,
      tip(clue,q){
        const card=target(clue,q)
        if(id==='trace'){
          const route=routes.find(item=>item.clue===card).choice
          return 'Börja under '+labels[card[0]]+'. Första böjen ska gå åt '+(route[card[0]]===0?'höger':'vänster')+'.'
        }
        const {keys}=opening.get(card)
        const display=k=>id==='rotor'?labels[k]:id==='cascade'?k+1:k
        return 'Från startläget, tryck först på '+display(keys[0])+' och sedan på '+display(keys[1])+'.'
      },
      deal(n,grade=0){
        const flip=grade===2&&flips.length?shuffle(flips)[0]:null
        const cards=shuffle(deck)
        if(grade)cards.sort((a,b)=>priority(b,grade,flip)-priority(a,grade,flip))
        return cards.slice(0,n).map(card=>({clue:card.slice(),question:flip?.ask||question(card)}))
      },
      solve(q,clue){
        if(typeof q!=='string')return -1
        const card=target(clue,q)
        if(!card) return -1
        return id==='trace'?routes.find(r=>r.clue===card).choice.slice():card.slice()
      },
      picture(clue){
        const {art,description}=draw(clue.map(Number))
        return `<div class="tick-picture ${id}"><button type="button" class="tc-face"
          aria-pressed="false" aria-label="${description}. Växla mellan bild och text">
          <span class="tc-target" aria-hidden="true">${art}</span>
          <span class="tc-words">${description}</span>
          <svg class="tc-speech" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" d="M3 4H21V17H11L6 21V17H3ZM7 9h10M7 13h7"/>
          </svg></button></div>`
      }
    }
  }

  // Vändningar av brädet bevarar grannskapet och därmed lösbarheten.
  const swapRows=row=>[...row.slice(3),...row.slice(0,3)]
  const flips=[
    {ask:'Byt plats på de två raderna.',turn:swapRows},
    {ask:'Byt plats på vänster och höger kolumn.',turn:row=>swapRows(row).reverse()},
    {ask:'Vrid lampbilden ett halvt varv.',turn:row=>row.slice().reverse()}
  ]
  const cascade=puzzle('cascade',{
    flips,priority:(card,_,flip)=>!same(card,flip?flip.turn(card):swapRows(card)),
    guide:q=>flips.some(f=>f.ask===q)?{
      lead:'Vänd målbilden som frågan säger.',
      help:'Ändra målbilden enligt frågan innan du börjar. Ett tryck växlar lampan och dess grannar utom diagonalerna.',
      hint:'Tryck växlar lampan och dess grannar'
    }:undefined,
    title:'Kedjereaktion',lead:'Återskapa lampbilden med kedjereaktioner',
    help:'Ett tryck växlar lampan och grannarna över, under och på sidorna, men aldrig diagonalt.',
    hint:'Tryck växlar lampan och dess grannar'
  },targets(blank,cells,toggle,2,5),()=>'Vilka lampor ska lysa?',vector(6,1),lampCard,lampPanel)

  const rotor=puzzle('rotor',{
    priority:(card,grade)=>opening.get(card).depth>=3+grade,
    title:'Motrotation',lead:'Vrid visarna till samma lägen som på bilden',
    help:'Varje tryck vrider visaren ett kvarts varv medurs och de närmaste visarna åt motsatt håll.',
    hint:'Tryck vrider medurs, grannar moturs'
  },targets(north,dials,turn,3,6),()=>'Hur ska visarna peka?',vector(3,3),dialCard,dialPanel)

  const slider=puzzle('slider',{
    priority:(card,grade)=>opening.get(card).depth>=4+grade,
    title:'Skjutpussel',lead:'Skjut brickorna på plats med hjälp av hålet',
    help:'Tryck eller dra en bricka intill hålet för att byta plats tills alla brickor och hålet stämmer.',
    hint:'Flytta en granne till tomrutan'
  },targets(ordered,ordered.slice(0,5),slide,3,7),()=>'Hur ligger brickorna?',
    v=>vector(6,5)(v)&&new Set(v).size===6,tileCard,tilePanel)

  const trace=puzzle('trace',{
    priority:(card,grade)=>{
      const {choice}=routes.find(r=>r.clue===card)
      if(grade===1)return choice.filter(v=>v!==4).length>=4
      return choice.reduce((turns,v,i)=>turns+(v===4?0:(v+4-pipes[i])%4),0)>=6
    },
    title:'Strömvägen',lead:'Vrid rörbitarna tills strömmen når rätt uttag',
    help:'Starten lyser på din panel, be om målets bokstav och vrid rören ett kvarts varv i taget.',
    hint:'Tryck för att vrida ett rör'
  },routes.map(r=>r.clue),([start])=>'Vart ska strömmen från '+labels[start]+'?',
    v=>vector(6,4)(v)&&v.some(x=>x!==4),pathCard,pipePanel)

  // Hjälparen kan visa en uppläsningsvänlig text utan att påverka svaret.
  function activate(root){
    const button=root?.querySelector('.tc-face')
    if(button) button.onclick=()=>button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true')
  }
  const lamp=i=>`<i class="tc-bulb">${i+1}</i>`
  function lampCard(clue){
    const on=cells.filter(i=>clue[i]).map(i=>i+1)
    return {
      art:clue.map((v,i)=>`<span data-goal="${v}">${lamp(i)}</span>`).join(''),
      description:'Tända lampor '+on.join(', ')
    }
  }
  // Skalan sitter fast i huset. Endast visaren och motvikten rör sig.
  const scale=Array.from({length:32},(_,i)=>
    `<path transform="rotate(${i*11.25})" d="M0 -40v${i%8===0?10:i%4===0?7:4}"
       stroke-width="${i%8===0?4:1.75}"/>`).join('')
  const dial=a=>`<svg class="tc-dial" viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r="49" fill="#060809" stroke="#80878c"/>
    <circle r="46" fill="#161a1c" stroke="#485055" stroke-width="4"/>
    <path d="M-46 0A46 46 0 0 1 43-16" fill="none" stroke="#bcc1c3" stroke-width="2.4"/>
    <g stroke="#f8fafb">${scale}</g>
    <circle r="28" fill="none" stroke="#637078" stroke-dasharray="2 4"/>
    <g class="tc-hand">
      <path d="M-4 0H4V24H-4Z" fill="#737e86" stroke="#101214" stroke-width="2"/>
      <path d="M0-39 10-15 4-18 4 4H-4V-18L-10-15Z" fill="#ff8b40" stroke="#201713" stroke-width="1.5"/>
      <path d="M0-30V-6" stroke="#fff1df" stroke-width="1.8"/>
    </g>
    <circle r="8" fill="#191c1e" stroke="#ced5d8" stroke-width="2.5"/>
    <circle r="3" fill="#97a4ab"/>
  </svg><b>${a}</b>`
  function dialCard(clue){
    return {
      art:clue.map((v,i)=>`<span data-goal="${v}" style="--spin:${v*90}deg">${dial(labels[i])}</span>`).join(''),
      description:clue.map((v,i)=>labels[i]+' '+directions[v]).join(' · ')
    }
  }
  function tileCard(clue){
    return {
      art:clue.map(v=>`<span data-goal="${v}">${v||''}</span>`).join(''),
      description:['Uppe','Nere'].map((name,i)=>name+' '+clue.slice(i*3,i*3+3).map(v=>v||'tom').join(' ')).join(' · ')
    }
  }
  function pathCard([start,end]){
    const a=labels[start],b=labels[end]
    return {
      art:`<span data-goal="${start}">${a}</span>
        <svg viewBox="0 0 80 36" aria-hidden="true" fill="none">
          <path d="M0 9H17L26 18M0 27H17L26 18M62 18 71 9H80M62 18 71 27H80" stroke="#6e787f" stroke-width="1.5"/>
          <path d="M0 18H76M61 6L76 18 61 30" stroke="currentColor" stroke-width="3"/>
          <path d="M30 4h23M30 32h23" stroke="#a9b5b9" stroke-dasharray="2 3" stroke-width="5"/>
        </svg>
        <span data-goal="${end}">${b}</span>`,
      description:'Från '+a+' till '+b
    }
  }

  const control=(i,body)=>`<button type="button" data-cell="${i}">${body}</button>`
  const sound=()=>globalThis.SoffSound?.effect('dial')
  // Alla fyra bräden har lokal ångra- och omstartshistorik. Värden får
  // endast ett helt svar när spelaren låser sitt läge.
  function board(box,t,answer,id,initial,art,move,update){
    const history=[]
    let row=t.lastWrong?.map((v,i)=>id==='trace'&&v===4?initial[i]:v)||initial
    box.innerHTML=`<div class="tc-console tc-${id}">
      <div class="tc-grid">${art}</div>
      <div class="tc-actions">
        <button type="button" data-id="tcUndo">Ångra</button>
        <button type="button" data-id="tcReset">Börja om</button>
        <button type="button" data-id="lock" class="primary">Lås</button>
      </div></div>`
    const keys=Array.from(box.querySelectorAll('[data-cell]'))
    const [undo,reset,lock]=box.querySelectorAll('.tc-actions button')
    let choice
    function paint(){
      const result=update(keys,row)
      choice=result?result.choice:row
      lock.disabled=!choice||same(row,initial)
      lock.textContent=result?.label||'Lås'
      reset.disabled=same(row,initial)
      undo.disabled=history.length===0
    }
    function play(next){
      if(!next) return
      history.push(row)
      row=next
      sound()
      paint()
    }
    for(const key of keys) key.onclick=()=>play(move(row,Number(key.dataset.cell)))
    undo.onclick=()=>{ row=history.pop(); sound(); paint() }
    reset.onclick=()=>play(initial)
    lock.onclick=()=>answer(choice.slice())
    paint()
    return keys
  }

  function lampPanel(box,t,answer){
    board(box,t,answer,'cascade',blank,cells.map(i=>control(i,lamp(i))).join(''),toggle,
      (keys,row)=>keys.forEach((key,i)=>{
        key.setAttribute('aria-label','Lampa '+(i+1))
        key.setAttribute('aria-pressed',!!row[i])
      }))
  }

  // Gå alltid den korta vägen över skarven mellan vänster och upp.
  function spin(button,direction){
    const before=Number(button.dataset.angle??direction)
    const diff=(direction-before%4+4)%4
    const angle=before+(diff===3?-1:diff)
    button.dataset.angle=angle
    button.dataset.direction=direction
    button.style.setProperty('--spin',angle*90+'deg')
  }
  function dialPanel(box,t,answer){
    board(box,t,answer,'rotor',north,dials.map(i=>control(i,dial(labels[i]))).join(''),turn,
      (keys,row)=>keys.forEach((key,i)=>{
        key.setAttribute('aria-label','Vrid '+labels[i]+', pekar '+directions[row[i]])
        spin(key,row[i])
      }))
  }

  // En och samma knapp följer brickan genom alla flyttar. Tangentbord och
  // vanliga tryck fungerar även när man inte vill dra med fingret.
  function tilePanel(box,t,answer){
    const keys=board(box,t,answer,'slider',ordered,ordered.slice(0,5).map(v=>control(v,v)).join(''),slide,
      (buttons,row)=>buttons.forEach(key=>{
        const tile=Number(key.dataset.cell),i=row.indexOf(tile),empty=row.indexOf(0)
        const movable=adjacent(i,empty)
        key.dataset.position=i
        key.dataset.delta=movable?empty-i:0
        key.style.setProperty('--x',i%3)
        key.style.setProperty('--y',Math.floor(i/3))
        key.setAttribute('aria-label','Bricka '+tile+', rad '+(i<3?1:2)+', plats '+(1+i%3))
        key.setAttribute('aria-disabled',!movable)
      }))
    for(const key of keys){
      const press=key.onclick
      let drag,dragged=false
      key.onclick=e=>{
        // En del webbläsare skickar även click efter ett avslutat drag.
        if(!dragged||e.detail===0) press()
      }
      key.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0) return
        dragged=false
        const step=Number(key.dataset.delta)
        if(!step) return
        const rect=key.getBoundingClientRect()
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:Math.abs(step)===1,sign:Math.sign(step),
          limit:Math.abs(step)===1?rect.width:rect.height}
        key.setPointerCapture(e.pointerId)
      }
      key.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId) return
        const {x,y,horizontal,sign,limit}=drag
        const d=horizontal?e.clientX-x:e.clientY-y
        if(!drag.moved&&Math.abs(d)<6) return
        drag.moved=true
        drag.distance=Math.min(limit,Math.max(0,d*sign))
        const px=drag.distance*sign+'px'
        key.style.setProperty('--dx',horizontal?px:'0px')
        key.style.setProperty('--dy',horizontal?'0px':px)
        key.classList.add('tc-drag')
      }
      key.onpointercancel=key.onlostpointercapture=key.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId) return
        key.classList.remove('tc-drag')
        key.style.removeProperty('--dx')
        key.style.removeProperty('--dy')
        dragged=!!drag.moved
        if(dragged&&drag.distance>=drag.limit*.33&&e.type==='pointerup') press()
        drag=null
      }
    }
  }

  const elbow='M24 0V8Q24 24 40 24H48'
  const pipe=`<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="${elbow}" stroke="#06090a" stroke-width="20"/>
    <path d="${elbow}" stroke="#687278" stroke-width="17"/>
    <path d="${elbow}" stroke="#c3c8ca" stroke-width="13"/>
    <path d="M12 3H36M12 8H36M40 12V36M45 12V36" stroke="#0f1215" stroke-width="4"/>
    <path d="M13 3H35M13 8H35M40 13V35M45 13V35" stroke="#b1bac1" stroke-width="2"/>
    <path d="${elbow}" stroke="#171e22" stroke-width="9"/>
    <path class="tc-current" d="${elbow}" stroke="#848f94" stroke-width="4"/>
    <path d="M6 38v4h4M10 32a6 6 0 0 0 6 6" fill="none" stroke="#939da4" stroke-width="1.2"/>
  </svg>`
  function pipePanel(box,t,answer){
    const start=labels.indexOf(t.question.at(-2))
    const portLabels=ports.map(([i,side],j)=>{
      const x=2+i%3+([0,1,0,-1][side]),y=2+Math.floor(i/3)+([-1,0,1,0][side])
      return `<span style="grid-area:${y}/${x}" class="tc-post">${labels[j]}</span>`
    }).join('')
    const art=portLabels+cells.map(i=>control(i,pipe)).join('')
    board(box,t,answer,'trace',pipes,art,pipeMove,(keys,row)=>{
      const {path,end,backwards}=flow(start,row)
      box.querySelectorAll('.tc-post').forEach((post,j)=>{
        post.classList.toggle('tc-source',j===start)
        post.classList.toggle('tc-arrival',j===end)
      })
      keys.forEach((key,i)=>{
        const d=row[i]
        key.classList.toggle('tc-live',path[i]!==4)
        key.classList.toggle('tc-reverse',!!backwards[i])
        key.setAttribute('aria-label','Rör '+(i+1)+', '+directions[d]+' och '+directions[(d+1)%4]+
          (path[i]===4?'':', ström'))
        spin(key,d)
      })
      return end>=3?{choice:path,label:'Lås '+labels[end]}:{choice:null}
    })
  }
  return {cascade,rotor,slider,trace}
}
if(typeof module!=='undefined') module.exports=TickCircuits
