// Mekaniska lås. Samma kortlek används vid utdelning och för att validera
// sparade bilder. Varken korten eller lösningarna är beroende av DOM.
const TickMechanics = shuffle => {
  const letters = 'ABCD'
  const indices = n=>Array.from({length:n},(_,i)=>i)
  const repeat = (n,draw)=>indices(n).map(draw).join('')
  const between = (x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
  const list = (xs,n,a,b)=>Array.isArray(xs)&&xs.length===n&&indices(n).every(i=>between(xs[i],a,b))
  const different = row=>new Set(row).size===row.length
  function rows(values,n) {
    if (!n) return [[]]
    return rows(values,n-1).flatMap(row=>values.map(v=>[...row,v]))
  }
  function puzzle(id,{deck,questions,result,advanced,draw,...spec}) {
    const known = new Set(deck.map(row=>row.join()))
    const rules=[{questions,result},...advanced]
    const ruleFor=question=>rules.find(r=>r.questions.includes(question))
    // Filtrera före blandning så att ingen får ett oavgjort eller omöjligt kort.
    for(const rule of rules) rule.cards=rule.accept?deck.filter(rule.accept):deck
    return {
      ...spec,
      deal(n,grade=0) {
        const rule=rules[grade]||rules[0]
        const prompts = shuffle(rule.questions)
        return shuffle(rule.cards).slice(0,n).map((row,i)=>({clue:row.slice(),question:prompts[i%prompts.length]}))
      },
      solve(question,clue) {
        const rule=ruleFor(question)
        if (!rule || !Array.isArray(clue) || !clue.every(Number.isInteger) || !known.has(clue.join())) return -1
        if (rule.accept&&!rule.accept(clue)) return -1
        return rule.result(clue,rule.questions.indexOf(question))
      },
      guide(question) {
        const rule=ruleFor(question)
        if(rule&&rule!==rules[0]) return {lead:spec.lead,help:rule.help,hint:rule.hint}
      },
      picture(clue) {
        const row = clue.map(Number)
        return `<div class="tick-picture ${id}" data-readings="${row.join()}">${draw(row)}</div>`
      }
    }
  }

  const button = (id,label,attrs='')=>`<button type="button" data-id="${id}" ${attrs}>${label}</button>`
  const lock = text=>button('lock',text,'class="primary"')
  const sound = name=>globalThis.SoffSound?.effect(name)
  function immediate(name,n,content) {
    return (box,t,answer)=>{
      box.innerHTML = `<div class="mech-keys mech-${name}">${repeat(n,i=>
        button(name+i,content(i),t.lastWrong===i?'class="wrong"':''))}</div>`
      box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>answer(i))
    }
  }
  function image(width,height,label,content) {
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${content}</svg>`
  }
  // Smala reflexer längs stålkanterna. Guld används bara för ringarna man räknar.
  const steel = ['#49535c','#dee1da','#a7b2b7','#626e77','#313b42','#99a7ae','#4b555c']
  function finish(id,colors=steel,slope=.16) {
    return `<defs><linearGradient id="mech-${id}" x2="1" y2="${slope}">
      ${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}
    </linearGradient></defs>`
  }
  const text = (x,y,value,size=22,color='#f2f1e7')=>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-weight="900" font-size="${size}">${value}</text>`
  const pivot=(x,y)=>`<g transform="translate(${x} ${y})">
    <circle r="5" fill="#141b22" stroke="#929fa7" stroke-width="1.5"/>
    <path d="M-3 2.5 3-2.5" stroke="#98a6ac" stroke-width="1.5"/></g>`

  // Vågen. Med ett lod av varje storlek kan man bygga varje vikt från 1 till 7.
  function weight(n,id) {
    return `<path d="M-5-7V-12H-8V-18H8V-12H5V-7M-10-10H10L16-5V11L18 13V17H-18V13L-16 11V-5Z"
        fill="url(#mech-${id})" stroke="#0a1116" stroke-width="1.2"/>
      <path d="M-8-17H8M-10-9H10M-16 14H16" stroke="#e1e2d9"/>
      <path d="M-8-14H8" stroke="#263034" stroke-width="3" stroke-dasharray="1 1"/>
      <path d="M-11-7H11V12H-11Z" fill="#151d22" stroke="#090b0d"/>
      ${text(0,10,n,20)}`
  }
  const weightGap=([a,b,c,d],keep)=>Math.abs(keep(a,b)-keep(c,d))
  const balance = puzzle('balance',{
    title:'Vågen', lead:'Kombinera vikterna 1, 2 och 4.',
    help:'Räkna ihop vikterna i varje skål och kombinera dina lod till summan eller skillnaden som efterfrågas.',
    hint:'Välj ett eller flera lod.',
    deck:rows([1,2,3,4],4).filter(([a,b,c,d])=>a+b!==c+d && a+b<=7 && c+d<=7),
    questions:['Hur mycket saknas för jämvikt?','Vad väger vänster sida?','Vad väger höger sida?'],
    result:([a,b,c,d],i)=>[Math.abs(a+b-c-d),a+b,c+d][i],
    advanced:[{
      questions:['Lägg 1 på tyngsta sidan. Vad saknas till jämvikt?','Lägg 2 på tyngsta sidan. Vad saknas till jämvikt?'],
      hint:'Öka först den större summan.',
      help:'Summera varje skål. Lägg på extravikten i den tyngre och välj lod som motsvarar den nya skillnaden.',
      result:([a,b,c,d],i)=>Math.abs(a+b-c-d)+i+1
    },{
      questions:['Ta bort lättaste lodet i varje skål. Vad saknas?','Ta bort tyngsta lodet i varje skål. Vad saknas?'],
      hint:'Välj lod för att få jämvikt igen.',
      help:'Lämna ett lod i varje skål enligt frågan. Ta skillnaden mellan vikterna som är kvar.',
      accept:row=>weightGap(row,Math.min)>0&&weightGap(row,Math.max)>0,
      result:(row,i)=>weightGap(row,i?Math.min:Math.max)
    }],
    valid:n=>between(n,1,7),
    draw([a,b,c,d]) {
      const tilt = a+b>c+d ? 10 : -10
      const pan = (x,y,u,v)=>`<g transform="translate(${x} ${y})">
        <path d="M-49 56-46 17 0 0 46 17 49 56" fill="none" stroke="#a9b5b8" stroke-width="2.5"/>
        <path d="M-46 17H46" stroke="#606a70" stroke-width="3"/>
        ${pivot(0,0)}
        <g transform="translate(-19 39)">${weight(u,'lod')}</g>
        <g transform="translate(19 39)">${weight(v,'lod')}</g>
        <path d="M-53 56H53L45 66H-45Z" fill="url(#mech-lod)" stroke="#111a24"/>
        <path d="M-53 56H53" stroke="#cfd2cd" stroke-width="2"/>
        <path d="M-45 61H45" stroke="#22292e" stroke-width="4"/>
        <path d="M-45 61H45" stroke="#faac26" stroke-width="4" stroke-dasharray="6 6"/></g>`
      return image(280,100,`Vänster ${a} och ${b}, höger ${c} och ${d}`,`
        ${finish('lod')}
        <path d="M133 16h14l4 67 12 3v9h-46v-9l12-3Z" fill="url(#mech-lod)" stroke="#0a1114"/>
        <path d="M119 88H161M140 26V80" stroke="#111a1e" stroke-width="4"/>
        <path d="M140 29V80" stroke="#c7d4da" stroke-width="9" stroke-dasharray="1 4"/>
        <path d="M125 54Q140 59 155 54L159 64Q140 70 121 64Z" fill="#0d1318" stroke="#828d92"/>
        <g transform="rotate(${-Math.atan(tilt/80)*180/Math.PI} 140 17)">
          <path d="M60 13H220V21H60Z" fill="url(#mech-lod)" stroke="#111619"/>
          <path d="M60 13H220" stroke="#c4d2d4"/>
          <path d="M65 17H215" stroke="#13191c" stroke-width="5" stroke-dasharray="2 5"/>
          <path d="M140 24V62" stroke="#ffad2e" stroke-width="3"/>
        </g>
        <circle cx="140" cy="17" r="10" stroke="#10161a" stroke-width="2" fill="url(#mech-lod)"/>
        ${pivot(140,17)}
        ${pan(60,17+tilt,a,b)}${pan(220,17-tilt,c,d)}`)
    },
    mount(box,t,answer) {
      let total = t.lastWrong ?? 0
      const weights = [1,2,4]
      box.innerHTML = `<div class="mech-keys mech-weight">${weights.map(n=>button('weight'+n,
        `<svg aria-hidden="true" viewBox="-20 -20 40 40">${finish('lod'+n)}${weight(n,'lod'+n)}</svg>`,`aria-label="Lod ${n}"`)).join('')}</div>${lock('')}`
      const buttons = box.querySelectorAll('.mech-weight button'), confirm = box.querySelector('[data-id=lock]')
      function show() {
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',!!(total&weights[i])))
        confirm.disabled = !total
        confirm.textContent = total ? 'Lås vikt · '+total : 'Välj vikt'
      }
      buttons.forEach((b,i)=>b.onclick=()=>{total ^= weights[i]; sound('lever'); show()})
      confirm.onclick = ()=>answer(total)
      show()
    }
  })

  // Spåren är försänkta i bultarna och upphöjda på verktygens spetsar.
  const tools = ['Spår','Kryss','Sexkant','Triangel']
  const shapes = [
    'M-14-4H14V4H-14Z',
    'M-4-14H4V-4H14V4H4V14H-4V4H-14V-4H-4Z',
    'M-8-13H8L15 0 8 13H-8L-15 0Z',
    'M0-15 16 12H-16Z'
  ]
  const bolts = puzzle('bolts',{
    title:'Bultarna', lead:'Matcha bultens spår med rätt verktyg.',
    help:'Beskriv formen i den efterfrågade bulten så att kompisen kan välja rätt verktyg.',
    hint:'',
    deck:rows(indices(4),4).filter(different),
    questions:[...letters].map(letter=>'Vilket verktyg passar bult '+letter+'?'),
    result:(row,i)=>row[i],
    advanced:[{
      questions:['Ta bulten efter krysset.','Ta bulten efter triangeln.','Ta bulten före sexkanten.','Ta bulten före spåret.'],
      hint:'Läs A till D. Efter D kommer A.',
      help:'Leta upp formen och gå en plats framåt eller bakåt i bokstavsordning. Före A kommer D. Tryck på verktyget för den nya bulten.',
      result:(row,i)=>row[(row.indexOf([1,3,2,0][i])+(i<2?1:3))%4]
    },{
      questions:['Är krysset före spåret? Ta B, annars C.','Är triangeln före sexkanten? Ta C, annars A.',
        'Är sexkanten före krysset? Ta D, annars B.','Är spåret före triangeln? Ta A, annars D.'],
      hint:'Läs från A till D. Välj rätt verktyg.',
      help:'Jämför de två formernas platser. Den som står längre till vänster är först. Välj sedan verktyget för bokstaven som gäller.',
      result:(row,i)=>{
        const [a,b,yes,no]=[[1,0,1,2],[3,2,2,0],[2,1,3,1],[0,3,0,3]][i]
        return row[row.indexOf(a)<row.indexOf(b)?yes:no]
      }
    }],
    valid:i=>between(i,0,3),
    draw:row=>image(256,84,row.map((n,i)=>letters[i]+' '+tools[n]).join(', '),finish('bolt',steel,.58)+repeat(4,i=>`
      <g transform="translate(${32+i*64} 29)">
        <circle r="28" fill="#0b1014" stroke="#68727b"/>
        <circle r="25" fill="url(#mech-bolt)" stroke="#293139" stroke-width="3" stroke-dasharray="2 2"/>
        <path d="M-13-19H13L22-8V8L13 19H-13L-22 8V-8Z" fill="#162028" stroke="#cbd3d9"/>
        <circle r="19.5" fill="url(#mech-bolt)" stroke="#0b1014"/>
        <circle r="17" fill="#eceee6" opacity=".4"/>
        <path d="${shapes[row[i]]}" fill="#e1e7ed" transform="translate(0 2)"/>
        <path d="${shapes[row[i]]}" fill="#070a0d" stroke="#1b2228" stroke-width="1.5"/>
        <path d="M-21-19l5 4" stroke="#ffae25" stroke-width="4"/>
        ${text(0,52,letters[i],22)}</g>`)),
    mount:immediate('bit',4,i=>`<svg viewBox="-20 -17 40 53" aria-hidden="true">
      ${finish('bit'+i)}
      <path d="M-6 7H6V30H-6Z" fill="url(#mech-bit${i})" stroke="#111"/>
      <path d="M-10 34V27L-7 23H7L10 27V34Z" fill="#1e2529" stroke="#090f10"/>
      <path d="M-8 30H8" stroke="#8a999b" stroke-dasharray="1 3" stroke-width="7"/>
      <path d="M-9 24H9" stroke="#ffac27" stroke-width="3"/>
      <path d="${shapes[i]}" fill="#10171c" stroke="#10171c" stroke-width="3" transform="translate(0 2)"/>
      <path d="${shapes[i]}" fill="url(#mech-bit${i})" stroke="#f9f8ef" stroke-width="1.8"/>
    </svg><small>${tools[i]}</small>`)
  })

  // Två oberoende ringar med taktila märken. Ett tryck är ett kvarts varv.
  const directions = ['upp','höger','ner','vänster']
  const ringLabel = ([a,b])=>'Yttre pil '+directions[a]+', inre prick '+directions[b]
  function dial([a,b],id='ring') {
    return image(116,116,ringLabel([a,b]),`
      ${finish(id,steel,.6)}
      <circle cx="58" cy="58" r="57" stroke="#070f14" stroke-width="2" fill="url(#mech-${id})"/>
      <circle cx="58" cy="58" r="54" stroke="#1b2328" stroke-width="4" stroke-dasharray="1.5 2.74" fill="#10171c"/>
      <circle cx="58" cy="58" r="48" stroke="#929da3" stroke-width="5" stroke-dasharray="1.2 3.51" fill="#1e272d"/>
      <circle cx="58" cy="58" r="34" stroke="url(#mech-${id})" stroke-width="5" fill="#070e12"/>
      <circle cx="58" cy="58" r="29" stroke="#4e626c" stroke-dasharray="1.5 4.19" stroke-width="5" fill="#1b242c"/>
      ${repeat(4,i=>`<path transform="rotate(${i*90} 58 58)" d="M58 7V19M58 26V43" stroke="#e1e6e5" stroke-width="3"/>`)}
      <g class="mech-marker" style="transform:rotate(${90*a}deg)">
        <path d="M58 1 77 23H39Z" fill="#ffb52e" stroke="#100f0e" stroke-width="2"/>
        <path d="M43 21 58 4 73 21" fill="none" stroke="#ffe59e" stroke-width="2"/>
      </g>
      <g class="mech-marker" style="transform:rotate(${90*b}deg)">
        <circle cx="58" cy="37" r="10" fill="#3ff5c4" stroke="#050b0f" stroke-width="2"/>
        <path d="M51 37Q54 28 62 31" fill="none" stroke="#effff6" stroke-width="2"/>
      </g>
      <circle cx="58" cy="58" r="10" fill="url(#mech-${id})" stroke="#060d11"/>${pivot(58,58)}`)
  }
  const rings = puzzle('rings',{
    title:'Ringarna', lead:'Flytta pilen och pricken från bildens lägen.',
    help:'Be om pilens och prickens riktning och byt plats på dem eller flytta båda ett halvt varv.',
    hint:'Ett tryck vrider ett kvarts varv.',
    deck:rows(indices(4),2).filter(different),
    questions:['Byt plats på pil och prick.','Vrid båda ett halvt varv.'],
    result:([a,b],i)=>i?[(a+2)%4,(b+2)%4]:[b,a],
    advanced:[{
      questions:['Pil medurs, prick moturs. Ett steg var.','Pil moturs, prick medurs. Ett steg var.'],
      hint:'Utgå från bilden. Ett steg är 90°.',
      help:'Be om de två riktningarna. Flytta pil och prick ett kvarts varv åt var sitt håll enligt frågan. Knapparna vrider alltid medurs.',
      accept:([a,b])=>!((a===1&&b===3)||(a===3&&b===1)),
      result:([a,b],i)=>[(a+(i?3:1))%4,(b+(i?1:3))%4]
    },{
      questions:['Byt plats. Vrid sedan båda ett steg medurs.','Byt plats. Vrid sedan båda ett steg moturs.'],
      hint:'Ett steg är ett kvarts varv.',
      help:'Börja med pilen där pricken är i bilden och tvärtom. Vrid båda 90 grader i den riktning som står i frågan.',
      result:([a,b],i)=>[b,a].map(n=>(n+(i?3:1))%4)
    }],
    valid:row=>list(row,2,0,3),
    draw:dial,
    mount(box,t,answer) {
      const angles = t.lastWrong?.slice() || [0,0]
      box.innerHTML = `<div class="mech-dial">${button('ring0','<b>▲</b>Pil ↻')}
        ${dial(angles,'control')}${button('ring1','<b>●</b>Prick ↻')}</div>${lock('Lås ringarna')}`
      const markers = box.querySelectorAll('.mech-marker')
      box.querySelectorAll('.mech-dial button').forEach((b,i)=>{
        function show() {
          markers[i].style.transform = 'rotate('+90*angles[i]+'deg)'
          b.dataset.value = angles[i]%4
          b.setAttribute('aria-label',(i?'Prick':'Pil')+' '+directions[angles[i]%4]+', vrid medurs')
          box.querySelector('svg').setAttribute('aria-label',ringLabel(angles.map(n=>n%4)))
        }
        b.onclick = ()=>{ angles[i]++; sound('dial'); show() }
        show()
      })
      box.querySelector('[data-id=lock]').onclick = ()=>answer(angles.map(n=>n%4))
    }
  })

  // De sex paren av 1, 2, 3 och 5 liter ger var sin unik summa, 3–8 liter.
  const products=[2,3,5,6,10,15]
  const differences=[-5,-3,-1,1,3,5]
  function findPair(row,test){
    for(let a=0;a<3;a++) for(let b=a+1;b<4;b++) if(test(row[a],row[b])) return [a,b]
  }
  const coolant = puzzle('coolant',{
    title:'Kylvätskan', lead:'Öppna två ventiler för rätt mängd kylvätska.',
    help:'Läs av litertalen och välj de två rör som tillsammans innehåller den efterfrågade mängden.',
    hint:'Välj två ventiler.',
    deck:rows([1,2,3,5],4).filter(different),
    questions:indices(6).map(i=>'Vilka två rör ger '+(3+i)+' liter ihop?'),
    result:(row,i)=>findPair(row,(a,b)=>a+b===i+3),
    advanced:[{
      questions:products.map(n=>'Vilka två litertal ger '+n+' när de multipliceras?'),
      hint:'Öppna de två rören.',
      help:'Be om litertalen och ta dem två och två. Välj rören vars tal gånger varandra ger det efterfrågade värdet.',
      result:(row,i)=>findPair(row,(a,b)=>a*b===products[i])
    },{
      questions:differences.map(n=>'Välj två rör med '+Math.abs(n)+' liter '+(n>0?'mer':'mindre')+' än de andra två.'),
      hint:'Jämför summorna för de båda paren.',
      help:'Summera två valda rör och jämför med summan av de två som är kvar. Kolla om det valda paret ska ha mer eller mindre.',
      // 1 + 2 + 3 + 5 = 11 liter i de fyra rören tillsammans.
      result:(row,i)=>findPair(row,(a,b)=>a+b-(11-a-b)===differences[i])
    }],
    valid:row=>list(row,2,0,3)&&row[0]<row[1],
    draw:row=>image(264,108,row.map((n,i)=>letters[i]+' '+n+' liter').join(', '),
      finish('tank')+finish('fluid',['#03677b','#0ec6c6','#0497a5','#07546e','#0095ad'],0)+repeat(4,i=>{
      const level = 72-12*row[i]
      return `<g transform="translate(${33+i*66} 0)">
        <rect x="-24" y="5" width="48" height="72" stroke="#050b0c" fill="#111f2a" stroke-width="3"/>
        <rect x="-22" y="${level}" width="44" height="${75-level}" fill="url(#mech-fluid)"/>
        <path d="M-22 ${level-1}q21 3 44 0" fill="none" stroke="#98ffff" stroke-width="2.6"/>
        <path d="M-21 7V73M21 7V73" stroke="#acbec6" stroke-width="1.5"/>
        <path d="M-16 9V72" stroke="#fff" opacity=".32" stroke-width="4"/>
        <path d="M-12 9V72" stroke="#e1fffd" opacity=".58"/>
        <path d="M-20 27L20 12V24L-20 39Z" fill="#d0fcfd" opacity=".09"/>
        <path d="M18 12V72" stroke="#d0fcfc" stroke-width="4" stroke-dasharray="1 2"/>
        ${repeat(5,k=>`<path d="M11 ${12+k*12}h9" stroke="#e0ffff" stroke-width="2"/>`)}
        ${[1,73].map(y=>`<g transform="translate(0 ${y})">
          <rect x="-27" width="54" height="8" rx="1" fill="url(#mech-tank)" stroke="#0d1318"/>
          <path d="M-25 1H25" stroke="#c5d1d2"/>
          <path d="M-24 4H24" stroke="#292f36" stroke-width="5" stroke-dasharray="1 2"/>
        </g>`).join('')}
        <g stroke="#0b1216" stroke-width="4" paint-order="stroke">${text(-1,53,row[i],30)}</g>
        ${text(0,104,letters[i])}</g>`
    })),
    mount(box,t,answer) {
      const open = []
      box.innerHTML = `<div class="mech-keys mech-valve">${repeat(4,i=>button('valve'+i,
        `<i aria-hidden="true"></i>${letters[i]}`,'aria-pressed="false"'))}</div>${lock('Välj två ventiler')}`
      const confirm = box.querySelector('[data-id=lock]')
      const valves = box.querySelectorAll('.mech-valve button')
      confirm.disabled = true
      valves.forEach((b,i)=>b.onclick=()=>{
        if (open.includes(i)) open.splice(open.indexOf(i),1)
        else {
          if (open.length===2) open.shift()
          open.push(i)
        }
        sound('lever')
        valves.forEach((v,j)=>v.setAttribute('aria-pressed',open.includes(j)))
        confirm.disabled = open.length!==2
        confirm.textContent = confirm.disabled ? 'Välj två ventiler' : 'Öppna '+open.map(x=>letters[x]).join(' och ')
      })
      confirm.onclick = ()=>answer(open.slice().sort())
    }
  })

  // Remmarna korsas i tre led. Varje led byter plats på ett eller två
  // grannpar. Exakt samma avbildning ritar korsningarna och följer en rem.
  function lane(row,pair) {
    if (pair===0) return row===1?2:row===2?1:row
    return pair&(row<2?1:2) ? row^1 : row
  }
  function path(stages,pos) {
    return stages.map(stage=>{
      const next = lane(pos,stage), delta = next-pos
      pos = next
      return delta
    })
  }
  const beltPairs=['AB','AC','AD','BC','BD','CD']
  const crossings=(stages,i)=>path(stages,i).filter(Boolean).length
  const belts = puzzle('belts',{
    title:'Drivremmar', lead:'Följ remmarna från vänster till höger.',
    help:'Följ remmen från bokstaven och räkna varje gång den går över eller under en annan rem.',
    hint:'Räkna både över och under.',
    deck:rows([1,2,3],2).map(([a,b])=>[a,0,b]),
    questions:[...letters].map(letter=>'Hur många korsningar har rem '+letter+'?'),
    result:crossings,
    advanced:[{
      questions:[...letters].flatMap(letter=>['uppåt','nedåt'].map(dir=>'Räkna rem '+letter+':s korsningar på väg '+dir+'.')),
      hint:'Följ remmen från vänster till höger.',
      help:'Följ remmen från dess bokstav. Räkna bara de korsningar där den går uppåt eller nedåt enligt frågan.',
      result:(row,i)=>path(row,Math.floor(i/2)).filter(delta=>delta===(i%2?1:-1)).length
    },{
      questions:beltPairs.map(([a,b])=>'Hur många korsningar skiljer '+a+' och '+b+' åt?'),
      hint:'Större antalet minus det mindre.',
      help:'Räkna alla korsningar längs varje efterfrågad rem, både över och under. Välj skillnaden mellan antalen.',
      result:(row,i)=>{
        const [a,b]=beltPairs[i]
        return Math.abs(crossings(row,letters.indexOf(a))-crossings(row,letters.indexOf(b)))
      }
    }],
    valid:i=>between(i,0,3),
    draw(stages) {
      const y = i=>16+32*i
      const lines = stages.map((pair,j)=>repeat(4,i=>{
        const end = y(lane(i,pair))
        const d = `M${26+j*76} ${y(i)}c30 0 46 ${end-y(i)} 76 ${end-y(i)}`
        return `<g fill="none"><path d="${d}" stroke="#05080b" stroke-width="17"/>
          <path d="${d}" stroke="#ffc05b" stroke-width="10"/>
          <path d="${d}" stroke="#402e1e" stroke-width="6"/>
          <path d="${d}" stroke="#dd8b1a" stroke-width="6" stroke-dasharray="3 2"/></g>`
      })).join('')
      const wheels = repeat(4,i=>`<g transform="translate(0 ${y(i)})">
        <circle cx="16" r="14" fill="#0b1014" stroke="#eeb447" stroke-width="2.5"/>
        <circle cx="264" r="13" fill="url(#mech-wheel)" stroke="#0a1116" stroke-width="3"/>
        <circle cx="264" r="11" fill="none" stroke="#252d32" stroke-width="4" stroke-dasharray="2 2"/>
        ${pivot(264,0)}${text(16,8,letters[i],21)}</g>`)
      const description = indices(4).map(i=>letters[i]+' '+path(stages,i).map(d=>['upp','rakt','ner'][d+1]).join(', '))
      return image(280,128,description.join('. '),finish('wheel')+lines+wheels)
    },
    mount:immediate('pulley',4,i=>`<b>${i}</b>`)
  })

  // I fantasilåset fyller varje tapp och motsvarande tand fyra steg.
  const lockpick = puzzle('lockpick',{
    title:'Tapplåset', lead:'Läs av de tre tapparna i rätt ordning.',
    help:'Räkna ut vad som saknas till fyra för varje tapp och ställ in tänderna i rätt ordning.',
    hint:'Tapp + tand = 4. Tryck för att höja.',
    deck:rows([1,2,3],3).filter(([a,,c])=>a!==c),
    questions:['Vilka tänder passar låset?','Läs baklänges. Vilka tänder passar?'],
    result(row,i) {
      const teeth = row.map(n=>4-n)
      return i?teeth.reverse():teeth
    },
    advanced:[{
      questions:['Läs tapparna i ordning 2, 3, 1.','Läs tapparna i ordning 3, 1, 2.'],
      hint:'Räkna från vänster. Tapp + tand = 4.',
      help:'Numrera tapparna 1, 2, 3 från vänster. Läs dem i frågans ordning. Välj en tand per tapp så att de tillsammans blir fyra.',
      result:(row,i)=>indices(3).map(k=>4-row[(i+k+1)%3])
    },{
      questions:['Läs bakifrån. Kopiera mitten, fyll resten.','Läs bakifrån. Kopiera ändarna, fyll mitten.'],
      hint:'Kopiera = samma tal. Fyll = nå 4 ihop.',
      help:'Börja med tappen längst till höger. Vid kopiering ska tanden ha samma värde som tappen. Vid fyllning ska tappen och tanden tillsammans bli fyra.',
      accept:row=>row[1]!==2,
      result:([a,b,c],i)=>i?[c,4-b,a]:[4-c,b,4-a]
    }],
    valid:row=>list(row,3,1,3),
    draw:row=>image(240,96,'Tappar från vänster '+row.join(', '),`
      ${finish('pins')}
      <rect x="4" y="2" width="232" height="92" rx="4" fill="#151d22" stroke="url(#mech-pins)" stroke-width="4"/>
      ${pivot(12,13)}${pivot(228,13)}${pivot(12,83)}${pivot(228,83)}
      ${repeat(3,i=>`<g transform="translate(${48+i*72} 8)">
        <rect x="-28" width="56" height="80" fill="#05090c" stroke="#48555f" stroke-width="2"/>
        <path d="M-24 0V80M24 0V80" stroke="#8495a0" stroke-width="5" stroke-dasharray="1 4"/>
        ${repeat(3,j=>`<path d="M-26 ${20+j*20}h52" stroke="#89969c" stroke-dasharray="3,3"/>`)}
        <path d="M-21 0h42v${row[i]*20-4}l-5 4h-32l-5-4Z" fill="url(#mech-pins)"/>
        ${repeat(row[i]-1,j=>`<path d="M-21 ${20+j*20}h42" stroke="#1b2328" stroke-width="2"/>`)}
        <path d="M-27 ${20*row[i]}H27" stroke="#ffb42c" stroke-width="4"/>
        <rect x="-14" y="${20*row[i]-14}" width="28" height="28" rx="2" fill="#0f1318" stroke="#ffb42c" stroke-width="2"/>
        ${text(0,20*row[i]+8,row[i])}</g>`)}`),
    mount(box,t,answer) {
      const teeth = t.lastWrong?.slice() || [1,1,1]
      box.innerHTML = `<div class="mech-keys mech-teeth">${repeat(3,i=>button('tooth'+i,'<b></b>'))}</div>${lock('Prova nyckeln')}`
      box.querySelectorAll('.mech-teeth button').forEach((b,i)=>{
        function show() {
          b.dataset.value = teeth[i]
          b.style.setProperty('--steps',teeth[i])
          b.setAttribute('aria-label',`Tand ${i+1}, höjd ${teeth[i]}, tryck för att ändra`)
          b.querySelector('b').textContent = teeth[i]
        }
        b.onclick = ()=>{ teeth[i]=teeth[i]%3+1; sound('dial'); show() }
        show()
      })
      box.querySelector('[data-id=lock]').onclick = ()=>answer(teeth.slice())
    }
  })

  // Ett ljust varv framför axeln och ett mörkt halvvarv bakom den.
  // Anslagen glider med fjäderns längd, så avståndet mellan varven är konstant.
  function springRack(row) {
    const sheen=(id,colors)=>`<linearGradient id="sp-${id}" x2="0" y2="1">
      ${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
    const metal=`<defs>
      ${sheen('piston',['#20292e','#8d999f','#dae2e3','#707e84','#344049','#222b31','#727c80'])}
      ${sheen('stop',['#69777b','#e8ece7','#9ea7a5','#465059','#202932','#616e75','#131d23'])}
      ${sheen('brass',['#905424','#ed9d3e','#ffe6a3','#fff4ba','#ffc263','#c97c26','#794321','#f2a647'])}
      ${sheen('back',['#945422','#4a2d18','#2a190d','#73411b','#cf822f'])}
      ${sheen('plate',['#eef1e8','#bac3c2','#929e9f'])}
      </defs>`
    const stop=x=>`<g transform="translate(${x} 0)">
      <rect x="-7" y="-19" width="14" height="38" rx="2" fill="url(#sp-stop)" stroke="#090e11" stroke-width="1.5"/>
      <path d="M-4-17v34M2-17v34" stroke="#11181cb3" stroke-width="2"/>
      <path d="M-2-17v34M5-16v32" stroke="#fff9cd" opacity=".45"/></g>`
    return metal+repeat(3,i=>{
      const n=row[2*i],end=49+34*n
      return `<g class="spring-row" transform="translate(0 ${24+i*48})">
        <rect x="34" y="-21" width="213" height="43" rx="4" fill="#060b0e" stroke="#445259"/>
        <path d="M38-18h205M38 18h205" stroke="#151e23" stroke-width="3"/>
        <g fill="none" stroke="url(#sp-back)" stroke-width="8" stroke-linecap="round">
          ${repeat(n,j=>`<path d="M${66+34*j} 14c8 0 9-28 17-28"/>`)}
        </g>
        <rect x="42" y="-8" width="196" height="16" fill="url(#sp-piston)"/>
        <rect x="${end+5}" y="-7" width="9" height="14" fill="#07090b8c"/>
        <path d="M230-13h10v26h-10z" fill="url(#sp-stop)" stroke="#11171a" stroke-width="2"/>
        ${repeat(n,j=>`<g class="spring-turn" transform="translate(${49+34*j} 0)" fill="none" stroke-linecap="round">
          <path d="M0-14c8 0 9 28 17 28" stroke="#130b06a6" stroke-width="11"/>
          <path d="M0-14c8 0 9 28 17 28" stroke="url(#sp-brass)" stroke-width="9"/>
          <path d="M0-16c8 0 10 26 16 28" stroke="#fff3bd" stroke-width="1.4" opacity=".72"/>
        </g>`)}
        ${stop(43)}${stop(end+1)}
        <rect x="255" y="-18" width="60" height="36" rx="3" fill="url(#sp-plate)" stroke="#10171a"/>
        <path d="M258-16h54" stroke="#fff" opacity=".72"/>
        ${text(14,9,letters[i],26)}${text(285,9,'×'+row[2*i+1],26,'#10181d')}
      </g>`
    })
  }
  const forces = (row,extra=0)=>indices(3).map(i=>(row[2*i]+extra)*row[2*i+1])
  const springs = puzzle('springs',{
    title:'Fjädrarna', lead:'Räkna de ljusa varven på varje fjäder.',
    help:'Räkna bara de ljusa, guldfärgade varven framför axeln. Ta antalet gånger talet till höger. Jämför de tre resultaten och tryck på rätt bokstav.',
    hint:'Kraft = ljusa varv × talet till höger.',
    deck:rows([2,3,4,5],3).filter(different).flatMap(lengths=>
      rows([1,2,3],3).filter(different).map(factors=>lengths.flatMap((n,i)=>[n,factors[i]]))
    ).filter(row=>different(forces(row))),
    questions:['Vilken fjäder är starkast?','Vilken fjäder är svagast?'],
    result(row,i) {
      const values = forces(row)
      return values.indexOf(i?Math.min(...values):Math.max(...values))
    },
    advanced:[{
      questions:[4,6,8,10].map(n=>'Vilken fjäder har kraft närmast '+n+'?'),
      hint:'Varv × talet. Vid lika avstånd vinner starkast.',
      help:'Räkna ut varje kraft genom att multiplicera de ljusa varven med talet. Välj värdet närmast målet. Vid lika avstånd vinner den starkare fjädern.',
      result:(row,i)=>{
        const values=forces(row)
        const distance=n=>Math.abs(n-(4+2*i))
        return indices(3).sort((a,b)=>distance(values[a])-distance(values[b])||values[b]-values[a])[0]
      }
    },{
      questions:['Ta bort två varv på varje fjäder. Starkast nu?','Ta bort två varv på varje fjäder. Svagast nu?',
        'Lägg till två varv på varje fjäder. Starkast nu?','Lägg till två varv på varje fjäder. Svagast nu?'],
      hint:'Kraft = nytt antal ljusa varv × talet.',
      help:'Ändra först antalet ljusa varv på varje fjäder. Multiplicera det nya antalet med talet till höger och jämför de tre krafterna.',
      accept:row=>different(forces(row,-2))&&different(forces(row,2)),
      result:(row,i)=>{
        const values=forces(row,i<2?-2:2)
        return values.indexOf(i%2?Math.min(...values):Math.max(...values))
      }
    }],
    valid:i=>between(i,0,2),
    draw(row) {
      const label = indices(3).map(i=>letters[i]+' '+row[i*2]+' ljusa varv gånger '+row[i*2+1]).join(', ')
      return image(318,144,label,springRack(row))
    },
    mount:immediate('spring',3,i=>`<b>${letters[i]}</b><i aria-hidden="true"></i>`)
  })

  return {balance,bolts,rings,coolant,belts,lockpick,springs}
}
if(typeof module!=='undefined') module.exports=TickMechanics
