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
  const text = (x,y,label,size=19,fill='#fff5db')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-weight="850" font-size="${size}">${label}</text>`
  const icon = path=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
  const undo = icon('M9 5 3 11l6 6M4 11h10q7 0 7 9')
  const reset = icon('M4 3v6h6M5 8a8 8 0 1 1-1 7')
  const arrows = ['M4 12l8-8 8 8M12 4v16','M12 4l8 8-8 8M4 12h16','M4 12l8 8 8-8M12 4v16','M12 4l-8 8 8 8M4 12h16'].map(icon)
  const words = ['upp','höger','ner','vänster']
  const steer = (id,d)=>key(id,arrows[d],words[d])

  function kit(id,{deck,questions,result,draw,guide,...spec}) {
    const known=new Set(deck.map(c=>c.join()))
    return {
      ...spec,
      deal(n) {
        // Två olika lastbilder med motsatta frågor kan annars få samma mållast.
        const asks=shuffle(questions), cards=shuffle(deck), used=new Set()
        return range(Math.min(n,cards.length)).map(i=>{
          const question=asks[i%asks.length], q=questions.indexOf(question)
          const index=cards.findIndex(c=>!used.has(result(c,q).join()))
          const [card]=cards.splice(Math.max(0,index),1)
          used.add(result(card,q).join())
          return {clue:card.slice(),question}
        })
      },
      solve(question,clue) {
        const q=questions.indexOf(question)
        if (q<0 || !list(clue,deck[0].length,23) || !known.has(clue.join())) return -1
        return result(clue,q)
      },
      picture(clue) {
        const card=clue.map(Number)
        return `<div class="tick-picture ${id} nav-card" data-nav-clue="${card.join()}">${draw(card)}</div>`
      },
      activate(area) {
        const card=area.dataset.navClue.split(',').map(Number)
        guide(area,card)
      }
    }
  }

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
  const lines=path=>`<polyline points="${path.map(i=>x(i)+','+y(i)).join(' ')}" fill="none"
    stroke="#69f8d7" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`
  const target=(cell,label)=>`<circle cx="${x(cell)}" cy="${y(cell)}" r="13" fill="#ffbf5b"/>${text(x(cell),y(cell)+6,label,18,'#21180b')}`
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
    return svg('A nere till vänster. B uppe till höger. '+description,`
      <path d="M40 0V120M80 0V120M120 0V120M0 40H160M0 80H160" stroke="#528181" stroke-width="2" stroke-dasharray="3 4"/>
      <path fill="none" stroke="#ffdc9b" stroke-width="5" stroke-linecap="square" d="M2 2H158V118H2Z
        ${map?map.map((v,i)=>
          (i%4!==3 && !(v&2)?'M'+(x(i)+20)+' '+(y(i)-20)+'v40':'')+
          (i<8 && !(v&4)?'M'+(x(i)-20)+' '+(y(i)+20)+'h40':'')).join(''):''}"/>
      ${lines(path)}${target(8,'A')}${target(3,'B')}
      ${path.length?`<circle class="nav-dot" cx="${x(path.at(-1))}" cy="${y(path.at(-1))}" r="16" stroke="#a7fff5" stroke-width="4" fill="none"/>`:''}`)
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
  // Alla mål kräver mellan tre och fem förflyttningar, även spegelvända.
  const cargo=['403021','003124','003241','003142','413020','403120','410023'].flatMap(s=>{
    const row=s.split('').map(Number)
    return [row,reflect(row)]
  })
  const letter=n=>'–ABCD'[n]
  const bayName=(row,i)=>row[2*i+1]?letter(row[2*i+1])+' på '+letter(row[2*i]):row[2*i]?letter(row[2*i]):'Tomt'
  function warehouse(row,column,held) {
    const active=held!==undefined, center=30+50*column
    const crate=(n,x,y)=>n?`<g data-crate="${n}" transform="translate(${x} ${y})">
      <rect x="-20" width="40" height="27" rx="3" fill="${['','#f0af58','#91e7cf','#efa288','#b0c2ff'][n]}" stroke="#141414" stroke-width="2"/>
      <path d="M-16 4h32M-16 23h32M-16 5v17M16 5v17" stroke="#342000" opacity=".45" stroke-width="2"/>
      ${text(0,21,letter(n),20,'#181811')}</g>`:''
    return svg(range(3).map(i=>'Spår '+(i+1)+' '+bayName(row,i)).join('. '),`
      <rect x="${center-23}" y="4" width="46" height="110" rx="5" fill="#58d8cb30" stroke="#84e7cf" stroke-width="2"/>
      <path d="M4 8H156M4 96H156" stroke="#bca178" stroke-width="5"/>
      ${repeat(3,i=>text(30+i*50,115,i+1,17,i===column?'#88ffe4':'#c8d1c5'))}
      ${row.map((n,i)=>crate(n,30+50*(i>>1),68-27*(i%2))).join('')}
      ${active?`<g class="nav-trolley" transform="translate(${center} 0)">
        <rect x="-15" y="2" width="30" height="12" rx="3" fill="#ffd780" stroke="#21180b" stroke-width="2"/>
        <path d="M0 13v6q-8 6 0 9 6 1 6-5" fill="none" stroke="#ddeae9" stroke-width="4"/>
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
    result:(row,q)=>q?reflect(row):row.slice(),
    valid:a=>list(a,6,4) && a.slice().sort().join()==='0,0,1,2,3,4' && [0,2,4].every(i=>a[i] || !a[i+1]),
    ...inspect((row,i)=>`Spår ${i+1} ▸<b>${bayName(row,i)}</b>`,warehouse),mount:lift
  })

  // Följ fyra absoluta steg med en arm som bara förstår relativa vridningar.
  const robotQuestions=['Start uppåt. Följ spåret.','Start åt höger. Följ spåret.']
  const actionIcons=[icon('M4 13a8 8 0 1 1 12 6M4 6v7h7'),arrows[0],icon('M20 13a8 8 0 1 0-12 6M20 6v7h-7')]
  const actionNames=['Vrid vänster','Ett steg framåt','Vrid höger']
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
  const bolts=repeat(12,i=>`<circle cx="${x(i)}" cy="${y(i)}" r="7" stroke="#719c9c" stroke-width="2.5" fill="#192b30"/>`)
  function pattern(path,step) {
    const a=path[step],b=path[step+1]
    return svg('Följ spåret från A till B. '+moves(path).map(d=>words[d]).join(', '),
      bolts+lines(path)+target(8,'A')+target(path[4],'B')+
      `<path d="M-5-9 5 0-5 9" fill="none" stroke="#fffacc" stroke-width="5"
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
      <g class="nav-rod" fill="none" stroke-linejoin="round">
        <path d="${rod}" stroke="#060909" stroke-width="16"/>
        <path d="${rod}" stroke="#ac7941" stroke-width="12"/>
        <path d="${rod}" stroke="#f6c575" stroke-width="5"/>
      </g>
      <circle class="nav-elbow" cx="${elbowX}" cy="${elbowY}" r="8" fill="#191a1c" stroke="#d7bb8d" stroke-width="4"/>
      <circle cx="80" cy="114" r="11" fill="#584539" stroke="#ffe0a2" stroke-width="4"/>
      ${lines(path)}
      <g class="nav-head" transform="translate(${tipX} ${tipY}) rotate(${heading*90})">
        <circle r="17" stroke="${blocked?'#ff876c':'#d7e3da'}" stroke-width="3" fill="#101819"/>
        <path d="M0-14 12 7 0 3-12 7Z" fill="${blocked?'#ff876c':'#79ffe0'}"/>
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
  function programArm(box,t,answer) {
    const ui=station(box,'rover',repeat(3,i=>key('rover'+i,actionIcons[i],actionNames[i]))+key('roverRun','Kör'),answer)
    const heading=robotQuestions.indexOf(t.question)
    const commands=t.lastWrong?.slice()||[]
    let timer
    function show(count=0,playing=false) {
      const current=simulate(commands.slice(0,count),heading)
      const done=count>0 && count===commands.length
      const moving=playing && !done && !current.blocked
      const steps=commands.filter(v=>v===1).length
      const valid=done && !current.blocked && programValid(commands)
      const tape=`<div class="nav-program" aria-label="${commands.map(v=>actionNames[v]).join(', ')}">
        ${repeat(7,i=>`<span class="${i===count-1?'active':''}">${actionIcons[commands[i]]||''}</span>`)}</div>`
      const caption=current.blocked?'Stopp vid '+count:valid?'Lås rutten':moving?'Kör…':steps===4?'Kör först':steps+' av 4 steg'
      ui.update(arm(current)+tape,caption,valid?commands:null,commands.length>0)
      for (let i=0;i<3;i++) ui.button('rover'+i).disabled=moving || steps===4 ||
        (i!==1 && (commands.length-steps===3 || (commands.length && commands.at(-1)!==1)))
      ui.button('roverRun').disabled=moving || !commands.length
      if (playing && !current.blocked) moveArm(ui.screen,current,commands[count-1])
      if (moving) {
        timer=setTimeout(()=>{if (box.isConnected) show(count+1,true)},185)
      }
    }
    for (let i=0;i<3;i++) ui.on('rover'+i,()=>{commands.push(i);show()})
    ui.on('navUndo',()=>{clearTimeout(timer);commands.pop();show()})
    ui.on('navReset',()=>{clearTimeout(timer);commands.length=0;show()})
    ui.on('roverRun',()=>reducedMotion()?show(commands.length):show(1,true),'lever')
    show(commands.length)
  }
  const rover=kit('rover',{
    title:'Robotarmen',lead:'Programmera fyra steg med vridningar.',
    help:'Vrid armen ett kvarts varv med sidopilarna, gå fram med mittpilen och provkör programmet från A till B.',
    hint:'Mittpilen går framåt. Ta fyra steg.',
    questions:robotQuestions,deck:routes(4).filter(p=>turns(moves(p))===2),
    result:compile,valid:programValid,
    ...inspect((path,i)=>`Steg ${i+1} ▸<b>${words[moves(path)[i]]}</b>`,pattern,4),mount:programArm
  })

  // Ekolodet har åtta bäringar och tre avstånd. Innersta ringen är ett.
  const bearings=cell=>Math.floor(cell/3)
  const distance=cell=>cell%3
  const echoNames=['Triangel','Kvadrat','Kors']
  const echoes=['M0-9 9 7H-9Z','M-7-7H7V7H-7Z','M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z']
  const band=cell=>17+distance(cell)*16
  function coordinate(sector,r) {
    const a=sector*Math.PI/4
    return [76+Math.sin(a)*r,76-Math.cos(a)*r]
  }
  const radar=repeat(3,i=>`<circle cx="76" cy="76" r="${band(i)}" fill="none" stroke="#488578" stroke-width="1.75"/>`)+
    repeat(8,i=>{
    const [u,v]=coordinate(i,53),[a,b]=coordinate(i,68)
      return `<path d="M76 76L${u} ${v}" stroke="#438578" stroke-width="1.5"/>${text(a,b+5,i+1,15,'#cbfbe7')}`
    })
  function sweep(card,cursor,marks=false) {
    const cell=marks?card[cursor]:cursor, angle=bearings(cell)*45
    const label='Riktning '+(bearings(cell)+1)+', ring '+(distance(cell)+1)
    return svg(label,`${radar}
      <g class="nav-beam" style="transform:rotate(${angle}deg)">
        <path d="M76 76L52 28Q63 22 76 22Z" fill="#71ffd32b"/>
        <path d="M76 76V20" stroke="#92ffde" stroke-width="2.5"/>
      </g>
      <circle cx="76" cy="76" r="${band(cell)}" fill="none" stroke="#72ffbc" stroke-width="2.2"/>
      ${card.map((c,i)=>{
        const [u,v]=coordinate(bearings(c),band(c))
        return marks?`<path transform="translate(${u} ${v})" d="${echoes[i]}" fill="${['#ffbf57','#a5d7ff','#f2a6f9'][i]}"
          stroke="#091614" stroke-width="2.5" paint-order="stroke"/>`:
          `<circle cx="${u}" cy="${v}" r="9" fill="#fcb851"/>${text(u,v+5,i+1,14,'#21190a')}`
      }).join('')}
      <circle class="nav-reticle" cx="${coordinate(bearings(cell),band(cell))[0]}" cy="${coordinate(bearings(cell),band(cell))[1]}"
        r="11" fill="none" stroke="#fffddb" stroke-width="3"/>`,'152 152')
  }
  function search(box,t,answer) {
    const ui=station(box,'sonar',steer('sonarLeft',3)+steer('sonarRight',1)+key('sonarRing','Ring')+key('sonarPing','Pinga'),answer)
    const hits=t.lastWrong?.slice()||[]
    let cursor=0
    function show() {
      const ready=hits.length===3
      ui.update(sweep(hits,cursor),ready?'Lås ekona':hits.length+' av 3 ekon',ready?hits:null,hits.length>0 || cursor!==0)
      ui.button('sonarRing').textContent='Ring '+(distance(cursor)+1)+' ↻'
      ui.button('sonarPing').textContent='Pinga '+(bearings(cursor)+1)
      ui.button('sonarPing').disabled=ready || hits.includes(cursor)
      ui.button('navUndo').disabled=!hits.length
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
      const rect=ui.screen.querySelector('svg').getBoundingClientRect()
      const dx=e.clientX-rect.x-rect.width/2, dy=e.clientY-rect.y-rect.height/2
      const sector=(8+Math.round(Math.atan2(dx,-dy)*4/Math.PI))%8
      const ring=Math.min(2,Math.max(0,Math.round((Math.hypot(dx,dy)*152/rect.width-17)/16)))
      if (cursor!==sector*3+ring) {cursor=sector*3+ring;show()}
    }
    ui.screen.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return
      ui.screen.setPointerCapture(e.pointerId)
      point(e)
    }
    ui.screen.onpointermove=ui.screen.onpointerup=e=>{if (ui.screen.hasPointerCapture(e.pointerId)) point(e)}
    show()
  }
  const sonar=kit('sonar',{
    title:'Djupsökning',lead:'Vrid ekolodet. Pinga tre ekon.',
    help:'Vrid strålen till rätt nummer, byt ring med ringknappen och pinga varje form i ordning, innerst är ring 1.',
    hint:'Dra eller vrid. Ring 1 är innerst.',
    questions:['Triangel, kvadrat, kors.','Kors, kvadrat, triangel.'],
    deck:range(8).flatMap(a=>[[0,2,5],[0,6,3],[0,3,1]].map((set,k)=>set.map((d,i)=>((a+d)%8)*3+(i+k+a)%3))),
    result:(card,q)=>q?card.slice().reverse():card.slice(),
    valid:a=>list(a,3,23) && unique(a),
    ...inspect((card,i)=>`${echoNames[i]} ▸<b>Nr ${bearings(card[i])+1} · Ring ${distance(card[i])+1}</b>`,(card,i)=>sweep(card,i,true)),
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
