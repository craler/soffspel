// Rörelse och vägval. Värden delar ut en karta till hjälparen, aldrig till föraren.
const TickNavigation = shuffle => {
  const range = n=>Array.from({length:n},(_,i)=>i)
  const repeat = (n,draw)=>range(n).map(draw).join('')
  const list = (a,n,max)=>Array.isArray(a) && a.length===n &&
    range(n).every(i=>Number.isInteger(a[i]) && a[i]>=0 && a[i]<=max)
  const unique = a=>new Set(a).size===a.length
  const sound = (name='tap')=>globalThis.SoffSound?.effect(name)
  const key = (id,content,label='')=>`<button type="button" data-id="${id}" ${label?'aria-label="'+label+'"':''}>${content}</button>`
  const svg = (label,content,size='160 120')=>`<svg role="img" aria-label="${label}" viewBox="0 0 ${size}">${content}</svg>`
  const text = (x,y,label,size=19,fill='#f4f6f7')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-weight="850" font-size="${size}">${label}</text>`
  const icon = path=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="${path}"/></svg>`
  const undo = icon('M9 5 3 11l6 6M4 11h10q7 0 7 9')
  const reset = icon('M4 3v6h6M5 8a8 8 0 1 1-1 7')
  const arrows = ['M4 12l8-8 8 8M12 4v16','M12 4l8 8-8 8M4 12h16','M4 12l8 8 8-8M12 4v16','M12 4l-8 8 8 8M4 12h16'].map(icon)
  const words = ['upp','höger','ner','vänster']
  const steer = (id,d)=>key(id,arrows[d],words[d])

  function kit(id,{deck,questions,result,draw,guide,extra=[],newQuestions=[],prefer,...spec}) {
    const known=new Set([...deck,...extra].map(c=>c.join()))
    const allQuestions=[...questions,...newQuestions]
    return {
      ...spec,
      deal(n,grade=0) {
        // Två olika lastbilder med motsatta frågor kan annars få samma mållast.
        const asks=shuffle(grade&&newQuestions.length?newQuestions:questions)
        const cards=shuffle(grade===2?[...deck,...extra]:deck.slice()), used=new Set()
        return range(Math.min(n,cards.length)).map(i=>{
          const question=asks[i%asks.length], q=allQuestions.indexOf(question)
          const playable=c=>{
            const value=result(c,q)
            return value!==-1&&!used.has(value.join())
          }
          const best=grade?cards.findIndex(c=>playable(c)&&prefer(c,q,grade)):-1
          const index=best<0?cards.findIndex(playable):best
          const [card]=cards.splice(index,1)
          used.add(result(card,q).join())
          return {clue:card.slice(),question}
        })
      },
      solve(question,clue) {
        const q=allQuestions.indexOf(question)
        if (q<0 || !list(clue,deck[0].length,23) || !known.has(clue.join())) return -1
        return result(clue,q)
      },
      picture(clue) {
        const card=clue.map(Number)
        return `<div class="tick-picture ${id} nav-card" data-nav-clue="${card.join()}">${draw(card)}</div>`
      },
      activate(area) {
        const card=mapValues(area)
        guide(area,card)
      }
    }
  }

  // Bara övningen låter samma spelare se både karta och kontroll.
  const practiceMap=box=>box.closest('.tick-practice')?.querySelector('.nav-card')
  const mapValues=area=>area.dataset.navClue.split(',').map(Number)
  // Vit markering följer det som hjälparen läser upp, även efter eget svar.
  function inspect(labels,picture,count=3) {
    return {
      draw:card=>`<div class="nav-plan">${picture(card,0)}</div>${key('navGuide',labels(card,0))}`,
      guide(area,card) {
        let i=0
        const button=area.querySelector('button')
        button.onclick=()=>{
          i=(i+1)%count
          area.querySelector('.nav-plan').innerHTML=picture(card,i)
          button.innerHTML=labels(card,i)
          sound('dial')
        }
      }
    }
  }
  function station(box,id,keys,answer) {
    box.innerHTML=`<div class="nav-station nav-${id}">
      <div class="nav-screen"></div><div class="nav-keys">${keys}</div>
      <div class="nav-footer">${key('navUndo',undo,'Ångra')}${key('navReset',reset,'Börja om')}
      <button type="button" class="primary" data-id="lock"></button></div></div>`
    const button=name=>box.querySelector('[data-id="'+name+'"]')
    const screen=box.querySelector('.nav-screen'), lock=button('lock')
    let value
    lock.onclick=()=>{if (value) answer(value.slice())}
    function update(content,caption,choice,dirty) {
      screen.innerHTML=content
      value=choice
      lock.disabled=!value
      lock.textContent=caption
      button('navUndo').disabled=button('navReset').disabled=!dirty
    }
    function on(name,fn,effect='tap') {
      button(name).onclick=()=>{sound(effect);fn()}
    }
    return {screen,button,on,update}
  }

  // Både labyrinten och robotarmen rör sig i ett koordinatsystem med 4 × 3 lägen.
  const cells=range(12)
  const x=i=>20+40*(i%4), y=i=>20+40*Math.floor(i/4)
  const direction=(a,b)=>[-4,1,4,-1].indexOf(b-a)
  const moves=path=>path.slice(1).map((cell,i)=>direction(path[i],cell))
  function next(cell,d) {
    const n=cell+[-4,1,4,-1][d]
    return n>=0 && n<12 && Math.abs(x(cell)-x(n))<=40 ? n : -1
  }
  function routes(length,end) {
    const paths=[]
    function walk(path) {
      if (path.length===length+1) {
        if (end===undefined || path.at(-1)===end) paths.push(path)
        return
      }
      for (let d=0;d<4;d++) {
        const n=next(path.at(-1),d)
        if (n>=0 && !path.includes(n)) walk([...path,n])
      }
    }
    walk([8])
    return paths
  }
  const grid=`<path d="${repeat(15,i=>'M'+(i+1)*10+' 0v120')+repeat(11,i=>'M0 '+(i+1)*10+'h160')}" stroke="#2b3237" stroke-width=".8"/>`
  const lines=path=>{
    const points=path.map(i=>x(i)+','+y(i)).join(' ')
    return `<g fill="none"><polyline points="${points}" stroke="#0a2220" stroke-width="10"/>
      <polyline points="${points}" stroke="#5bd9aa" stroke-width="6"/>
      <polyline points="${points}" stroke="#e9fff7" stroke-width="1"/></g>`
  }
  const target=(cell,label)=>`<g transform="translate(${x(cell)} ${y(cell)})">
    <path d="M-12-12H8L12-8V12H-12Z" fill="#ff944d" stroke="#191e21" stroke-width="2"/>
    ${text(0,7,label,20,'#141619')}</g>`
  const turns=dirs=>dirs.slice(1).filter((d,i)=>d!==dirs[i]).length

  // Börja med den enda lösningsvägen. Anslut sedan varje återstående ruta
  // till exakt en tidigare ruta. Det ger återvändsgränder utan genvägar.
  function passages(path) {
    const map=cells.map(()=>0)
    function join(a,b) {
      map[a]|=1<<direction(a,b)
      map[b]|=1<<direction(b,a)
    }
    path.slice(1).forEach((b,i)=>join(path[i],b))
    const queue=path.slice()
    for (const cell of queue) for (let d=0;d<4;d++) {
      const n=next(cell,d)
      if (n>=0 && !map[n]) {join(cell,n);queue.push(n)}
    }
    return map
  }
  const mazeRoutes=[...routes(5,3),...routes(7,3)].filter(p=>turns(moves(p))>=2)
  const plans=mazeRoutes.map(passages)
  const mazeQuestions=['Kör från A till B.','Kör från B till A.']
  const mapHint='Dra i kartan<br>från A eller B'
  function mazeBoard(map,path=[]) {
    const description=map ? cells.map(i=>(i+1)+' '+words.filter((_,d)=>map[i]&(1<<d)).join(' ')).join('. ') : ''
    const walls='M2 2H158V118H2Z'+(map?map.map((v,i)=>
      (i%4!==3 && !(v&2)?'M'+(x(i)+20)+' '+(y(i)-20)+'v40':'')+
      (i<8 && !(v&4)?'M'+(x(i)-20)+' '+(y(i)+20)+'h40':'')).join(''):'')
    return svg('A nere till vänster. B uppe till höger. '+description,`${grid}
      <path d="M40 0V120M80 0V120M120 0V120M0 40H160M0 80H160" stroke="#89969c" stroke-width="1.5" stroke-dasharray="3 4"/>
      <path d="${repeat(12,i=>'M'+(x(i)-4)+' '+y(i)+'h8m-4-4v8')}" stroke="#89969c" stroke-width="1.5"/>
      <g fill="none" stroke-linecap="square">
        <path d="${walls}" stroke="#06080a" stroke-width="8"/>
        <path d="${walls}" stroke="#cfd5d8" stroke-width="5"/>
        <path d="${walls}" stroke="#fff" stroke-width="1.2" transform="translate(-1 -1)"/>
      </g>
      ${lines(path)}${target(8,'A')}${target(3,'B')}
      ${path.length?`<circle class="nav-dot" cx="${x(path.at(-1))}" cy="${y(path.at(-1))}" r="16" stroke="#80efbf" stroke-width="4" fill="none"/>`:''}`)
  }
  function mapGuide(area,map) {
    const chart=area.querySelector('.nav-plan'), label=area.querySelector('button')
    let path=[]
    const paint=()=>{
      chart.innerHTML=mazeBoard(map,path)
      label.innerHTML=path.length>1 ? '<b>'+moves(path).map(d=>'↑→↓←'[d]).join(' ')+'</b>Rensa' :
        path.length ? 'Byt start till '+(path[0]===8?'B':'A') : mapHint
    }
    function trace(e) {
      const rect=chart.getBoundingClientRect()
      const col=Math.floor(4*(e.clientX-rect.x)/rect.width), row=Math.floor(3*(e.clientY-rect.y)/rect.height)
      if (col<0 || col>=4 || row<0 || row>=3) return
      const cell=col+4*row, last=path.at(-1)
      if (last===cell) return
      if (!path.length || e.type==='pointerdown' && (cell===8 || cell===3) && path.length===1) {
        if (cell!==8 && cell!==3) return
        path=[cell]
      } else {
        // Ett snabbt svep kan passera två rutor mellan pekhändelser.
        if (x(last)!==x(cell) && y(last)!==y(cell)) return
        const d=x(last)===x(cell) ? (cell>last?2:0) : (cell>last?1:3)
        while (path.at(-1)!==cell) {
          if (!(map[path.at(-1)] & (1<<d))) break
          const n=next(path.at(-1),d)
          if (n===path.at(-2)) path.pop()
          else path.push(n)
        }
      }
      paint()
    }
    chart.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return
      chart.setPointerCapture(e.pointerId)
      trace(e)
    }
    chart.onpointermove=chart.onpointerup=e=>{if (chart.hasPointerCapture(e.pointerId)) trace(e)}
    label.onclick=()=>{path=path.length>1 ? [] : [path[0]===8?3:8];paint()}
  }
  function navigate(box,t,answer) {
    const reverse=t.question===mazeQuestions[1], start=reverse?3:8, finish=reverse?8:3
    const ui=station(box,'maze',repeat(4,d=>steer('maze'+d,d)),answer)
    let path=[start]
    function allowed(d) {
      const cell=next(path.at(-1),d)
      return cell>=0 && !path.includes(cell) && path.length<=7 && path.at(-1)!==finish
    }
    function show() {
      const win=path.at(-1)===finish
      const caption=win?'Pröva vägen':range(4).some(allowed)?(path.length-1)+' / 7 steg':'Ångra ett steg'
      ui.update(mazeBoard(null,path),caption,win?moves(path):null,path.length>1)
      for (let d=0;d<4;d++) ui.button('maze'+d).disabled=!allowed(d)
    }
    for (let d=0;d<4;d++) ui.on('maze'+d,()=>{
      const last=path.at(-1), cell=next(last,d)
      path.push(cell)
      show()
      glide(ui.screen.querySelector('.nav-dot'),`translate(${x(last)-x(cell)}px,${y(last)-y(cell)}px)`,'none')
    })
    ui.on('navUndo',()=>{path.pop();show()})
    ui.on('navReset',()=>{path=[start];show()})
    for (const d of t.lastWrong||[]) if (allowed(d)) path.push(next(path.at(-1),d))
    show()
  }
  const maze=kit('maze',{
    title:'Labyrinten',lead:'Hjälparen ser väggarna. Föraren styr.',
    help:'Följ vägen på kartan med fingret och säg varje steg till föraren, som bara ser ett tomt rutnät.',
    hint:'Väggarna syns bara på kartan',
    questions:mazeQuestions,deck:plans,
    prefer:(card,_,grade)=>{
      const path=mazeRoutes[plans.indexOf(card)]
      return path.length===8 && (grade===1||turns(moves(path))>=5)
    },
    result:(card,q)=>{
      const path=mazeRoutes[plans.findIndex(p=>p.join()===card.join())]
      return moves(q ? path.slice().reverse() : path)
    },
    valid:a=>Array.isArray(a) && [5,7].includes(a.length) && list(a,a.length,3),
    draw:card=>`<div class="nav-plan">${mazeBoard(card)}</div>${key('navGuide',mapHint)}`,
    guide:mapGuide,mount:navigate
  })

  // Tre spår med två platser vardera. Nedre lådan står först i varje par.
  const initial=[1,2,3,4,0,0]
  const reflect=a=>[...a.slice(4),...a.slice(2,4),...a.slice(0,2)]
  // Minsta antal lyft till varje mål och dess spegelbild.
  const lifts=new Map()
  const cargo=[
    ['403021',3,5],['003124',3,5],['003241',3,5],['003142',3,5],
    ['413020',4,4],['403120',4,4],['410023',5,5]
  ].flatMap(([s,direct,mirror])=>{
    const row=s.split('').map(Number),flipped=reflect(row)
    lifts.set(row.join(),direct)
    lifts.set(flipped.join(),mirror)
    return [row,flipped]
  })
  const letter=n=>'–ABCD'[n]
  const bayName=(row,i)=>row[2*i+1]?letter(row[2*i+1])+' på '+letter(row[2*i]):row[2*i]?letter(row[2*i]):'Tomt'
  function warehouse(row,column,held) {
    const active=held!==undefined, center=30+50*column
    const crate=(n,x,y)=>n?`<g data-crate="${n}" transform="translate(${x} ${y})">
      <rect x="-20" width="40" height="27" rx="1" fill="${['','#da8133','#478d7c','#b95943','#527597'][n]}" stroke="#080a0b" stroke-width="2"/>
      <path d="M-17 4v19M-13 4v19M13 4v19M17 4v19" stroke="#080c10" opacity=".6" stroke-width="2"/>
      <path d="M-18 3h36M-16 5v17M-12 5v17M14 5v17M18 5v17" stroke="#fff" opacity=".45"/>
      <path d="M-18 24h36" stroke="#0008" stroke-width="2"/>
      <rect x="-10" y="3" width="20" height="20" fill="#121619"/>
      ${text(0,20,letter(n),19)}</g>`:''
    return svg(range(3).map(i=>'Spår '+(i+1)+' '+bayName(row,i)).join('. '),`
      <path d="M5 10V96H155V10M55 10V96M105 10V96" fill="none" stroke="#68747c" stroke-dasharray="4 4"/>
      <rect x="${center-23}" y="8" width="46" height="109" fill="#4fc49c21" stroke="#72dbb4" stroke-width="2"/>
      <path d="M4 8H156M4 96H156" stroke="#41494f" stroke-width="9"/>
      <path d="M4 4H156M4 12H156M4 96H156" stroke="#b1bbc1" stroke-width="2"/>
      <path d="M6 8H154" stroke="#0b1012" stroke-width="3" stroke-dasharray="4 5"/>
      <path d="M6 96H154" stroke="#2b3136" stroke-width="5" stroke-dasharray="4 6" transform="translate(48) skewX(-26.565)"/>
      ${repeat(3,i=>text(30+i*50,115,i+1,18,i===column?'#80ecbe':'#e5e9ec'))}
      ${row.map((n,i)=>crate(n,30+50*(i>>1),68-27*(i%2))).join('')}
      ${active?`<g class="nav-trolley" transform="translate(${center} 0)">
        <rect x="-15" y="2" width="30" height="12" rx="1" fill="#d16929" stroke="#0c0f10" stroke-width="2"/>
        <path d="M-12 5H12" stroke="#ffa464" stroke-width="2"/>
        <path d="M-9 5v6M9 5v6" stroke="#16191a" stroke-width="4"/>
        <path d="M0 13v7q-8 6 0 10 6 1 6-5" fill="none" stroke="#cbd2d6" stroke-width="4"/>
        ${crate(held,0,14)}</g>`:''}`)
  }
  function lift(box,t,answer) {
    const ui=station(box,'crane',steer('craneLeft',3)+steer('craneRight',1)+key('craneLift','Lyft'),answer)
    const begin=()=>({row:(t.lastWrong||initial).slice(),column:0,held:0})
    let state=begin(), history=[]
    function show() {
      const {column,row,held}=state
      const original=row.join()===initial.join()
      const full=!!row[2*column+1]
      const caption=held ? (full?'Spår '+(column+1)+' fullt':'Sätt ner '+letter(held)) : 'Lås lasten'
      ui.update(warehouse(row,column,held),caption,held || original?null:row,history.length>0)
      ui.button('navReset').disabled=!history.length && original
      ui.button('craneLeft').disabled=column===0
      ui.button('craneRight').disabled=column===2
      const hook=ui.button('craneLift')
      hook.disabled=held ? full : !row[2*column]
      hook.textContent=held ? 'Sänk '+letter(held) : 'Lyft'
    }
    function move(delta) {
      history.push(state)
      const row=state.row.slice(), column=state.column+delta
      let held=state.held
      if (!delta) {
        const slot=2*column+Number(held ? !!row[2*column] : !!row[2*column+1])
        const old=row[slot]
        row[slot]=held
        held=old
      }
      const previous=state
      state={column,row,held}
      show()
      if (delta) {
        glide(ui.screen.querySelector('.nav-trolley'),'translateX('+(30+50*previous.column)+'px)','translateX('+(30+50*column)+'px)')
      } else {
        const n=held||previous.held
        const level=(held?previous.row:row).indexOf(n)%2
        const low=68-27*level, left=held?0:30+50*column
        glide(ui.screen.querySelector('[data-crate="'+n+'"]'),`translate(${left}px,${held?low:14}px)`,`translate(${left}px,${held?14:low}px)`)
      }
    }
    ui.on('craneLeft',()=>move(-1))
    ui.on('craneRight',()=>move(1))
    ui.on('craneLift',()=>move(0),'lever')
    ui.on('navUndo',()=>{state=history.pop();show()})
    ui.on('navReset',()=>{state={row:initial.slice(),column:0,held:0};history=[];show()})
    show()
  }
  const crane=kit('crane',{
    title:'Traversen',lead:'Flytta lådorna med kranen.',
    help:'Flytta översta lådan i taget och använd det tredje spåret som mellanlager, högst två lådor ryms på varje spår.',
    hint:'Flytta kranen. Högst två i höjd.',
    questions:['Bygg som på bilden.','Bygg bilden spegelvänt.'],deck:cargo,
    prefer:(row,q,grade)=>lifts.get((q?reflect(row):row).join())>=3+grade,
    result:(row,q)=>q?reflect(row):row.slice(),
    valid:a=>list(a,6,4) && a.slice().sort().join()==='0,0,1,2,3,4' && [0,2,4].every(i=>a[i] || !a[i+1]),
    ...inspect((row,i)=>`Spår ${i+1} ▸<b>${bayName(row,i)}</b>`,warehouse),mount:lift
  })

  // Följ fyra absoluta steg med en arm som bara förstår relativa vridningar.
  const robotQuestions=['Start uppåt. Följ spåret.','Start åt höger. Följ spåret.']
  const actionIcons=[icon('M4 13a8 8 0 1 1 12 6M4 6v7h7'),arrows[0],icon('M20 13a8 8 0 1 0-12 6M20 6v7h-7')]
  function compile(path,heading) {
    const commands=[]
    for (const d of moves(path)) {
      if (heading!==d) commands.push((heading+1)%4===d ? 2 : 0)
      commands.push(1)
      heading=d
    }
    return commands
  }
  function simulate(program,heading) {
    const path=[8]
    for (const cmd of program) {
      if (cmd===1) {
        const cell=next(path.at(-1),heading)
        if (cell<0 || path.includes(cell)) return {path,heading,blocked:true}
        path.push(cell)
      } else heading=(heading+cmd+3)%4
    }
    return {path,heading,blocked:false}
  }
  const bolts=grid+repeat(12,i=>`<g transform="translate(${x(i)} ${y(i)})">
    <path d="M-12 0H12M0-12V12" stroke="#9ba5ab" stroke-width="1.5"/>
    <circle r="7" stroke="#76838b" stroke-width="2" fill="#0c1012"/>
    <circle r="2" fill="#acb6bd"/></g>`)
  function pattern(path,step) {
    const a=path[step],b=path[step+1]
    return svg('Följ spåret från A till B. '+moves(path).map(d=>words[d]).join(', '),
      bolts+lines(path)+target(8,'A')+target(path[4],'B')+
      `<path d="M-5-9 5 0-5 9" fill="none" stroke="#fff" stroke-width="5"
        transform="translate(${(x(a)+x(b))/2} ${(y(a)+y(b))/2}) rotate(${90*(direction(a,b)-1)})"/>`)
  }
  function linkage(tipX,tipY) {
    const elbowX=(80+tipX)/2+(115-tipY)*.27, elbowY=(115+tipY)/2+(tipX-80)*.27
    const rod='M80 114L'+elbowX+' '+elbowY+'L'+tipX+' '+tipY
    return {elbowX,elbowY,rod}
  }
  function arm({path,heading,blocked}) {
    const end=path.at(-1), tipX=x(end), tipY=y(end)
    const {elbowX,elbowY,rod}=linkage(tipX,tipY)
    return svg('Armen på ruta '+(end+1)+', riktad '+words[heading],bolts+`
      <defs><radialGradient id="nav-axle">
        <stop offset=".35" stop-color="#b6bec3"/><stop offset=".4" stop-color="#181c20"/>
        <stop offset=".7" stop-color="#383e46"/><stop offset=".75" stop-color="#c5cace"/>
        <stop offset="1" stop-color="#6e777c"/>
      </radialGradient></defs>
      <g class="nav-rod" fill="none" stroke-linejoin="round">
        <path d="${rod}" stroke="#07090a" stroke-width="18"/>
        <path d="${rod}" stroke="#919ca3" stroke-width="14"/>
        <path d="${rod}" stroke="#e1e4e6" stroke-width="10"/>
        <path d="${rod}" stroke="#353d44" stroke-width="7"/>
        <path d="${rod}" stroke="#a3aeb6" stroke-width="3" stroke-dasharray="9 3"/>
      </g>
      <circle class="nav-elbow" cx="${elbowX}" cy="${elbowY}" r="11" fill="url(#nav-axle)" stroke="#0a0c0d" stroke-width="2"/>
      <circle cx="80" cy="114" r="13" fill="url(#nav-axle)" stroke="#161b1f" stroke-width="3"/>
      <path d="M59 118H101" stroke="#77848d" stroke-width="5"/>
      ${lines(path)}
      <g class="nav-head" transform="translate(${tipX} ${tipY}) rotate(${heading*90})">
        <path d="M-10-17H10L17-10V10L10 17H-10L-17 10V-10Z" fill="#0a0c0e" stroke="${blocked?'#ff6549':'#cbd2d6'}" stroke-width="2.5"/>
        <path d="M-14 2V-5M14 2V-5M-5 14H5" stroke="#6b757d" stroke-width="2"/>
        <path d="M0-14 11 8 0 3-11 8Z" fill="${blocked?'#ff6549':'#7ef6bd'}"/>
      </g>`)
  }
  // Både armbågen och gripdonet följer rörelsen. En avbruten körning
  // tar bort skärmen och stoppar därmed också nästa bildruta.
  function moveArm(screen,{path,heading},cmd) {
    const tip=screen.querySelector('.nav-head')
    const end=path.at(-1), start=cmd===1?path.at(-2):end
    const rods=screen.querySelectorAll('.nav-rod path'), joint=screen.querySelector('.nav-elbow')
    const began=performance.now()
    function frame() {
      if (!tip.isConnected) return
      const f=Math.min(1,(performance.now()-began)/145)
      const X=x(start)+(x(end)-x(start))*f, Y=y(start)+(y(end)-y(start))*f
      const {elbowX,elbowY,rod}=linkage(X,Y)
      rods.forEach(line=>line.setAttribute('d',rod))
      joint.setAttribute('cx',elbowX)
      joint.setAttribute('cy',elbowY)
      tip.setAttribute('transform',`translate(${X} ${Y}) rotate(${90*(heading+(1-cmd)*(1-f))})`)
      if (f<1) requestAnimationFrame(frame)
    }
    frame()
  }
  const programValid=a=>Array.isArray(a) && a.length<=7 && list(a,a.length,2) &&
    a.filter(v=>v===1).length===4 && a.every((v,i)=>v===1 || a[i+1]===1)
  // Bilden visar hela rutten. Stegknapparna pekar ut en förflyttning i taget.
  function routeLabels(path,i){
    return `<span>Steg ${i+1} av 4</span><b>${words[moves(path)[i]]}</b>
      <span class="nav-directions" aria-hidden="true">${moves(path).map((d,j)=>`<i class="${i===j?'active':''}">${arrows[d]}</i>`).join('')}</span>
      <small>Nästa steg ›</small>`
  }
  function programArm(box,t,answer) {
    const keys=key('rover0',actionIcons[0]+'Vänster','Vrid vänster')+
      key('rover2',actionIcons[2]+'Höger','Vrid höger')+key('rover1','Gå')
    const ui=station(box,'rover',keys,answer)
    const heading=robotQuestions.indexOf(t.question)
    const commands=t.lastWrong?.slice()||[]
    const guide=practiceMap(box)
    function show(animate=false) {
      const current=simulate(commands,heading)
      const steps=current.path.length-1
      const valid=!current.blocked && programValid(commands)
      if(guide) {
        const path=mapValues(guide), nextStep=Math.min(3,steps)
        guide.innerHTML=`<div class="nav-plan">${pattern(path,nextStep)}</div>
          <div class="nav-compare"><span>${valid?'Jämför vägen':'Steg '+(steps+1)+' av 4'}</span>
          <b>${valid?'A → B':words[moves(path)[steps]]}</b>
          <span class="nav-directions">${moves(path).map((d,j)=>`<i class="${steps===j?'active':''}">${arrows[d]}</i>`).join('')}</span></div>`
      }
      const tape=`<div class="nav-directions" aria-label="Körd väg, ${moves(current.path).map(d=>words[d]).join(', ')}">
        ${repeat(4,i=>`<i class="${i===steps-1?'active':''}">${arrows[moves(current.path)[i]]||i+1}</i>`)}</div>`
      const caption=current.blocked?'Ångra steget':valid?'Lås vägen':steps+' av 4 steg'
      ui.update(arm(current)+tape,caption,valid?commands:null,commands.length>0)
      const d=current.heading
      const allowed=dir=>{
        const to=next(current.path.at(-1),dir)
        return to>=0&&!current.path.includes(to)
      }
      const turn=steps===4||commands.length-steps>=3||(commands.length>0&&commands.at(-1)!==1)
      ui.button('rover0').disabled=turn||!allowed((d+3)%4)
      ui.button('rover2').disabled=turn||!allowed((d+1)%4)
      const walk=ui.button('rover1')
      const blocked=!allowed(d)
      const stuck=blocked&&ui.button('rover0').disabled&&ui.button('rover2').disabled
      walk.innerHTML=arrows[d]+(steps===4?'Fyra steg':stuck?'Ångra först':blocked?'Vrid först':'Gå '+words[d])
      walk.disabled=steps===4||blocked
      if (animate && !reducedMotion()) moveArm(ui.screen,current,commands.at(-1))
    }
    for (let i=0;i<3;i++) ui.on('rover'+i,()=>{commands.push(i);show(true)},i===1?'lever':'dial')
    ui.on('navUndo',()=>{commands.pop();show()})
    ui.on('navReset',()=>{commands.length=0;show()})
    show()
  }
  const rover=kit('rover',{
    title:'Robotarmen',lead:'Beskriv din väg. Följ kompisens steg.',
    help:'Be om de fyra riktningarna från A till B. Vänster och Höger vrider den gröna pilen på stället. Gå flyttar armen en punkt dit pilen pekar. Bara förflyttningar räknas. Jämför de fyra pilarna innan du låser vägen.',
    ask:practice=>practice?'Följ vägen från A till B.':'Hur går din väg från A till B?',
    hint:'Vrid pilen. Tryck Gå för att ta ett steg.',
    questions:robotQuestions,deck:routes(4).filter(p=>turns(moves(p))===2),
    // Fortfarande fyra steg. På de nya korten svänger armen efter varje steg.
    extra:routes(4).filter(p=>turns(moves(p))===3),
    prefer:(path,q,grade)=>grade===1?moves(path)[0]!==q:turns(moves(path))===3,
    result:(path,q)=>{
      const program=compile(path,q)
      return programValid(program)?program:-1
    },valid:programValid,
    ...inspect(routeLabels,pattern,4),mount:programArm
  })

  // Ekolodet har åtta bäringar och tre avstånd. Innersta ringen är ett.
  const bearings=cell=>Math.floor(cell/3)
  const distance=cell=>cell%3
  const echoNames=['Triangel','Kvadrat','Kors']
  const pingOrders=[[0,1,2],[2,1,0],[1,0,2],[1,2,0],[0,2,1],[2,0,1]]
  const pingQuestions=pingOrders.map(order=>order.map((i,k)=>k?echoNames[i].toLowerCase():echoNames[i]).join(', ')+'.')
  const echoes=['M0-9 9 7H-9Z','M-7-7H7V7H-7Z','M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z']
  const band=cell=>17+distance(cell)*16
  function coordinate(sector,r) {
    const a=sector*Math.PI/4
    return [76+Math.sin(a)*r,76-Math.cos(a)*r]
  }
  const radar=`<circle cx="76" cy="76" r="59" stroke="#415456" stroke-width="1.5" fill="#0b1c19"/>
    <g transform="translate(76 76)" stroke="#a4b8b2">
      ${repeat(64,i=>`<path d="M0-58v${i%8===0?6:i%4===0?4:2}" stroke-width="${i%8===0?2.5:1}" transform="rotate(${i*5.625})"/>`)}
    </g>`+
    repeat(3,i=>`<circle cx="76" cy="76" r="${band(i)}" fill="none" stroke="#467969" stroke-width="1.75"/>`)+
    repeat(8,i=>{
      const [u,v]=coordinate(i,53),[a,b]=coordinate(i,68)
      return `<path d="M76 76L${u} ${v}" stroke="#497b69" stroke-width="1.5"/>${text(a,b+5,i+1,16)}`
    })
  function sweep(card,cursor,marks=false) {
    const cell=marks?card[cursor]:cursor, angle=bearings(cell)*45
    const label='Riktning '+(bearings(cell)+1)+', ring '+(distance(cell)+1)
    return svg(label,`${radar}
      <g class="nav-beam" style="transform:rotate(${angle}deg)">
        <path d="M76 76L44 33Q59 22 76 22Z" fill="#66faad16"/>
        <path d="M76 76L55 26Q65 22 76 22Z" fill="#66faad22"/>
        <path d="M76 76L68 23L76 22Z" fill="#66faad33"/>
        <path d="M76 76V20" stroke="#96efb5" stroke-width="2.5"/>
      </g>
      <circle cx="76" cy="76" r="${band(cell)}" fill="none" stroke="#78e6a3" stroke-width="2.2"/>
      ${card.map((c,i)=>{
        const [u,v]=coordinate(bearings(c),band(c))
        return marks?`<path transform="translate(${u} ${v})" d="${echoes[i]}" fill="${['#ff9944','#67b9fb','#da81ef'][i]}"
          stroke="#091614" stroke-width="2.5" paint-order="stroke"/>`:
          `<circle cx="${u}" cy="${v}" r="9" fill="#ff9944"/>${text(u,v+5,i+1,14,'#16191b')}`
      }).join('')}
      <circle class="nav-reticle" cx="${coordinate(bearings(cell),band(cell))[0]}" cy="${coordinate(bearings(cell),band(cell))[1]}"
        r="11" fill="none" stroke="#fff" stroke-width="3"/>`,'152 152')
  }
  function search(box,t,answer) {
    const order=pingOrders[pingQuestions.indexOf(t.question)]
    const ui=station(box,'sonar',key('sonarLeft',arrows[3],'Vrid ett nummer bakåt')+
      key('sonarRight',arrows[1],'Vrid ett nummer framåt')+key('sonarRing','Byt ring')+key('sonarPing','Pinga'),answer)
    const hits=t.lastWrong?.slice()||[]
    const guide=practiceMap(box)
    let cursor=0
    function show() {
      const ready=hits.length===3, step=order[hits.length]
      if(guide) {
        const card=mapValues(guide)
        guide.innerHTML=finder(card,step??order[2],true)
      }
      const pos='Nr '+(bearings(cursor)+1)+' · Ring '+(distance(cursor)+1)
      const marked=hits.includes(cursor)
      ui.update(sweep(hits,cursor)+'<b class="nav-pos" aria-live="polite">'+pos+'</b>',
        ready?'Lås ekona':hits.length+' av 3 ekon',ready?hits:null,hits.length>0 || cursor!==0)
      const ring=ui.button('sonarRing')
      ring.textContent='Byt till ring '+((distance(cursor)+1)%3+1)
      ui.button('sonarPing').innerHTML=ready?'Alla valda':shape(step)+(marked?'Flytta siktet':'Pinga '+echoNames[step].toLowerCase())
      ui.button('sonarPing').disabled=ready||marked
      for(const id of ['sonarLeft','sonarRight','sonarRing'])ui.button(id).disabled=ready
      ui.button('navUndo').disabled=!hits.length
      const title=box.closest('.tick-own')?.querySelector('.tick-question')
      if(title)title.innerHTML=order.map((i,k)=>`<span class="nav-shape ${k<hits.length?'sent':i===step?'now':''}">${shape(i)}${echoNames[i]}${k<hits.length?' ✓':''}</span>`).join('')
    }
    function turn(d) {
      cursor=(cursor+24+d*3)%24
      show()
      const a=bearings(cursor)*45
      glide(ui.screen.querySelector('.nav-beam'),'rotate('+(a-d*45)+'deg)','rotate('+a+'deg)')
    }
    ui.on('sonarLeft',()=>turn(-1),'dial')
    ui.on('sonarRight',()=>turn(1),'dial')
    ui.on('sonarRing',()=>{cursor=bearings(cursor)*3+(distance(cursor)+1)%3;show()})
    ui.on('sonarPing',()=>{hits.push(cursor);show()})
    ui.on('navUndo',()=>{cursor=hits.pop();show()})
    ui.on('navReset',()=>{cursor=0;hits.length=0;show()})
    function point(e) {
      if(hits.length===3)return
      const rect=ui.screen.querySelector('svg').getBoundingClientRect()
      const dx=e.clientX-rect.x-rect.width/2, dy=e.clientY-rect.y-rect.height/2
      const sector=(8+Math.round(Math.atan2(dx,-dy)*4/Math.PI))%8
      const ring=Math.min(2,Math.max(0,Math.round((Math.hypot(dx,dy)*152/rect.width-17)/16)))
      if (cursor!==sector*3+ring) {cursor=sector*3+ring;show()}
    }
    ui.screen.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0 || !e.target.closest('svg') || hits.length===3) return
      ui.screen.setPointerCapture(e.pointerId)
      point(e)
    }
    ui.screen.onpointermove=ui.screen.onpointerup=e=>{if (ui.screen.hasPointerCapture(e.pointerId)) point(e)}
    show()
  }
  const shape=i=>`<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${echoes[i]}" fill="${['#ff9944','#67b9fb','#da81ef'][i]}"/></svg>`
  function finder(card,i=0,practice=false){
    return `<div class="nav-plan">${sweep(card,i,true)}</div><div class="nav-echo-list">${card.map((c,k)=>{
      const label=shape(k)+`<span>${echoNames[k]}<b>Nr ${bearings(c)+1}<i> · </i>Ring ${distance(c)+1}</b></span>`
      return practice?`<div class="${i===k?'now':''}">${label}</div>`:key('echo'+k,label)
    }).join('')}</div>`
  }
  const sonar=kit('sonar',{
    title:'Djupsökning',lead:'Vrid ekolodet. Pinga tre ekon.',
    help:'Fråga efter nummer och ring för den markerade formen. Nummer 1 är rakt upp, ring 1 närmast mitten. Tryck på rätt plats på radarn eller använd pilarna och Byt ring. Pinga en form i taget från vänster till höger.',
    hint:'Tryck på radarn. Pinga rätt nummer och ring.',
    questions:pingQuestions.slice(0,2),newQuestions:pingQuestions.slice(2),
    deck:range(8).flatMap(a=>[[0,2,5],[0,6,3],[0,3,1]].map((set,k)=>set.map((d,i)=>((a+d)%8)*3+(i+k+a)%3))),
    // Två ekon på samma bäring. Låt innersta och yttersta ringen hålla isär dem.
    extra:range(8).flatMap(a=>pingOrders.map(order=>order.map(i=>[a*3,((a+3)%8)*3+1,a*3+2][i]))),
    prefer:(card,_,grade)=>grade===1||!unique(card.map(bearings)),
    result:(card,q)=>pingOrders[q].map(i=>card[i]),
    valid:a=>list(a,3,23) && unique(a),
    draw:finder,
    guide(area,card){
      const buttons=area.querySelectorAll('button')
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===0))
        b.onclick=()=>{
          area.querySelector('.nav-plan').innerHTML=sweep(card,i,true)
          buttons.forEach((node,j)=>node.setAttribute('aria-pressed',String(i===j)))
          sound('dial')
        }
      })
    },
    mount:search
  })

  function reducedMotion() {
    return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  }
  function glide(node,from,to) {
    if (!reducedMotion()) node.animate?.([{transform:from},{transform:to}],{duration:145,easing:'ease-out'})
  }
  return {maze,crane,rover,sonar}
}
if(typeof module!=='undefined') module.exports=TickNavigation
