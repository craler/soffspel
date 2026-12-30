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
  function puzzle(id,{deck,questions,result,draw,...spec}) {
    const known = new Set(deck.map(row=>row.join()))
    return {
      ...spec,
      deal(n) {
        const prompts = shuffle(questions)
        return shuffle(deck).slice(0,n).map((row,i)=>({clue:row.slice(),question:prompts[i%prompts.length]}))
      },
      solve(question,clue) {
        const i = questions.indexOf(question)
        if (i<0 || !Array.isArray(clue) || !clue.every(Number.isInteger) || !known.has(clue.join())) return -1
        return result(clue,i)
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
  function metal(id,brass=false) {
    const colors = brass ? ['#985020','#fff0ad','#ecae4d','#b46524','#ffdd8a'] :
      ['#60696d','#fff8e4','#bac6c7','#656e72','#d2d4d1']
    return `<defs><linearGradient id="mech-${id}" x2=".95" y2=".24">
      ${colors.map((color,i)=>`<stop offset="${i/4}" stop-color="${color}"/>`).join('')}
    </linearGradient></defs>`
  }
  const text = (x,y,value,size=22,color='#fff4df')=>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-weight="900" font-size="${size}">${value}</text>`

  // Vågen. Med ett lod av varje storlek kan man bygga varje vikt från 1 till 7.
  function weight(n,fill) {
    return `<path d="M-5-7v-4h-3v-6H8v6H5v4" fill="${fill}" stroke="#43270e"/>
      <path d="M-12-9H12L18 17H-18Z" fill="${fill}" stroke="#502d13" stroke-width="1.5"/>
      <path d="M-11-7H11M-15 14H15" stroke="#fff1bc" stroke-width="1.5"/>
      ${text(0,11,n,22,'#25160c')}`
  }
  const balance = puzzle('balance',{
    title:'Vågen', lead:'Kombinera vikterna 1, 2 och 4.',
    help:'Räkna ihop vikterna i varje skål och kombinera dina lod till summan eller skillnaden som efterfrågas.',
    hint:'Välj ett eller flera lod.',
    deck:rows([1,2,3,4],4).filter(([a,b,c,d])=>a+b!==c+d && a+b<=7 && c+d<=7),
    questions:['Hur mycket saknas för jämvikt?','Vad väger vänster sida?','Vad väger höger sida?'],
    result:([a,b,c,d],i)=>[Math.abs(a+b-c-d),a+b,c+d][i],
    valid:n=>between(n,1,7),
    draw([a,b,c,d]) {
      const tilt = a+b>c+d ? 10 : -10
      const pan = (x,y,u,v)=>`<g transform="translate(${x} ${y})">
        <path d="M-49 57 0 0 49 57" fill="none" stroke="#d8cbb1" stroke-width="2.5"/>
        <circle r="5" fill="#ffd18a" stroke="#462f14" stroke-width="2"/>
        <g transform="translate(-19 39)">${weight(u,'url(#mech-lod)')}</g>
        <g transform="translate(19 39)">${weight(v,'url(#mech-lod)')}</g>
        <path d="M-53 56H53Q43 69 0 69T-53 56" fill="url(#mech-lod)" stroke="#452410"/>
        <path d="M-51 56H51" stroke="#ffe0a2" stroke-width="3"/></g>`
      return image(280,100,`Vänster ${a} och ${b}, höger ${c} och ${d}`,`
        ${metal('lod',true)}
        <path d="M135 16h10l4 67 17 6v6h-52v-6l17-6Z" fill="url(#mech-lod)"/>
        <path d="M60 ${17+tilt}L220 ${17-tilt}" stroke="#ecc07e" stroke-width="6"/>
        <circle cx="140" cy="17" r="10" stroke="#ffcd85" stroke-width="3" fill="#503619"/>
        <circle cx="140" cy="17" r="4" fill="#ffdfa1"/>
        ${pan(60,17+tilt,a,b)}${pan(220,17-tilt,c,d)}`)
    },
    mount(box,t,answer) {
      let total = t.lastWrong ?? 0
      const weights = [1,2,4]
      box.innerHTML = `<div class="mech-keys mech-weight">${weights.map(n=>button('weight'+n,
        `<svg aria-hidden="true" viewBox="-20 -20 40 40">${weight(n,'#ffca73')}</svg>`,`aria-label="Lod ${n}"`)).join('')}</div>${lock('')}`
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
    valid:i=>between(i,0,3),
    draw:row=>image(256,84,row.map((n,i)=>letters[i]+' '+tools[n]).join(', '),metal('bolt')+repeat(4,i=>`
      <g transform="translate(${32+i*64} 29)">
        <circle r="28" fill="#090f10"/><circle r="25" fill="url(#mech-bolt)" stroke="#dedccc"/>
        <circle r="21" fill="none" stroke="#535355" stroke-width="1.5"/>
        <path d="${shapes[row[i]]}" fill="#f3f5e4" transform="translate(0 2)"/>
        <path d="${shapes[row[i]]}" fill="#101819" stroke="#3b4142" stroke-width="1.5"/>
        ${text(0,52,letters[i],24)}</g>`)),
    mount:immediate('bit',4,i=>`<svg viewBox="-20 -17 40 53" aria-hidden="true">
      <path d="M-6 7H6V30H-6Z" fill="#919897"/><path d="M-2 7V27" stroke="#f1f0e2" stroke-width="3"/>
      <rect x="-11" y="24" rx="3" width="22" height="11" fill="#bb6528" stroke="#49240e"/>
      <path d="M-8 26H8" stroke="#ffd170" stroke-width="2.5"/>
      <path d="${shapes[i]}" fill="#523516" transform="translate(0 3)"/>
      <path d="${shapes[i]}" fill="#ffcf82" stroke="#fff3cb" stroke-width="1.8"/>
    </svg><small>${tools[i]}</small>`)
  })

  // Två oberoende ringar med taktila märken. Ett tryck är ett kvarts varv.
  const directions = ['upp','höger','ner','vänster']
  const ringLabel = ([a,b])=>'Yttre pil '+directions[a]+', inre prick '+directions[b]
  function dial([a,b]) {
    return image(116,116,ringLabel([a,b]),`
      <circle cx="58" cy="58" r="56" stroke="#c69a5e" stroke-width="3" fill="#211915"/>
      <circle cx="58" cy="58" r="45" stroke="#644626" stroke-width="18" fill="#141819"/>
      <circle cx="58" cy="58" r="32" stroke="#8faaae" stroke-width="2" fill="#1e4545"/>
      ${repeat(16,i=>`<path transform="rotate(${i*22.5} 58 58)" d="M58 6v${i%4?5:12}" stroke="#fcd9a8" stroke-width="${i%4?2:4}"/>`)}
      <g class="mech-marker" style="transform:rotate(${90*a}deg)">
        <path d="M58 1 77 23H39Z" fill="#ffc15a" stroke="#22170b" stroke-width="2"/>
      </g>
      <g class="mech-marker" style="transform:rotate(${90*b}deg)">
        <circle cx="58" cy="37" r="10" fill="#7fffe0" stroke="#0a2223" stroke-width="2"/>
      </g>
      <circle cx="58" cy="58" r="8" fill="#e1d3b6"/><path d="M54 62l8-8" stroke="#373727" stroke-width="3"/>`)
  }
  const rings = puzzle('rings',{
    title:'Ringarna', lead:'Flytta pilen och pricken från bildens lägen.',
    help:'Be om pilens och prickens riktning och byt plats på dem eller flytta båda ett halvt varv.',
    hint:'Ett tryck vrider ett kvarts varv.',
    deck:rows(indices(4),2).filter(different),
    questions:['Byt plats på pil och prick.','Vrid båda ett halvt varv.'],
    result:([a,b],i)=>i?[(a+2)%4,(b+2)%4]:[b,a],
    valid:row=>list(row,2,0,3),
    draw:dial,
    mount(box,t,answer) {
      const angles = t.lastWrong?.slice() || [0,0]
      box.innerHTML = `<div class="mech-dial">${button('ring0','<b>▲</b>Pil ↻')}
        ${dial(angles)}${button('ring1','<b>●</b>Prick ↻')}</div>${lock('Lås ringarna')}`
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
  const coolant = puzzle('coolant',{
    title:'Kylvätskan', lead:'Öppna två ventiler för rätt mängd kylvätska.',
    help:'Läs av litertalen och välj de två rör som tillsammans innehåller den efterfrågade mängden.',
    hint:'Välj två ventiler.',
    deck:rows([1,2,3,5],4).filter(different),
    questions:indices(6).map(i=>'Vilka två rör ger '+(3+i)+' liter ihop?'),
    result(row,i) {
      for (let a=0;a<3;a++) for (let b=a+1;b<4;b++) if (row[a]+row[b]===i+3) return [a,b]
    },
    valid:row=>list(row,2,0,3)&&row[0]<row[1],
    draw:row=>image(264,108,row.map((n,i)=>letters[i]+' '+n+' liter').join(', '),metal('tank')+repeat(4,i=>{
      const level = 72-12*row[i]
      return `<g transform="translate(${33+i*66} 0)">
        <rect x="-23" y="6" width="46" height="72" rx="7" stroke="#add3cd" fill="#0c1c23" stroke-width="2"/>
        <rect x="-21" y="${level}" width="42" height="${75-level}" rx="3" fill="#1c979f"/>
        <path d="M-21 ${level}q10-4 21 0t21 0" fill="none" stroke="#76ffe3" stroke-width="3"/>
        <path d="M-16 9V72" stroke="#fff" opacity=".3" stroke-width="5"/>
        ${repeat(5,k=>`<path d="M13 ${12+k*12}h8" stroke="#d0fcfc" stroke-width="2"/>`)}
        <rect x="-27" y="1" width="54" height="8" rx="2" fill="url(#mech-tank)"/>
        <rect x="-27" y="73" width="54" height="8" rx="2" fill="url(#mech-tank)"/>
        <g stroke="#0e2028" stroke-width="4" paint-order="stroke">${text(0,54,row[i],30)}</g>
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
  const belts = puzzle('belts',{
    title:'Drivremmar', lead:'Räkna alla korsningar längs rätt rem.',
    help:'Följ remmen från bokstaven och räkna varje gång den går över eller under en annan rem.',
    hint:'Räkna både över och under.',
    deck:rows([1,2,3],2).map(([a,b])=>[a,0,b]),
    questions:[...letters].map(letter=>'Hur många korsningar har rem '+letter+'?'),
    result:(stages,i)=>path(stages,i).filter(Boolean).length,
    valid:i=>between(i,0,3),
    draw(stages) {
      const y = i=>16+32*i
      const lines = stages.map((pair,j)=>repeat(4,i=>{
        const end = y(lane(i,pair))
        const d = `M${26+j*76} ${y(i)}c30 0 46 ${end-y(i)} 76 ${end-y(i)}`
        return `<g fill="none"><path d="${d}" stroke="#061114" stroke-width="15"/>
          <path d="${d}" stroke="#dc9855" stroke-width="9"/>
          <path d="${d}" stroke="#ffe6aa" stroke-width="3" stroke-dasharray="4 4"/></g>`
      })).join('')
      const wheels = repeat(4,i=>`<g transform="translate(0 ${y(i)})">
        <circle cx="16" r="14" fill="#2f3736" stroke="#f9bd74" stroke-width="2.5"/>
        <circle cx="264" r="13" fill="#1e2526" stroke="#cdb596" stroke-width="4"/>
        <circle cx="264" r="5" fill="#e1cfad"/>${text(16,8,letters[i],21)}</g>`)
      const description = indices(4).map(i=>letters[i]+' '+path(stages,i).map(d=>['upp','rakt','ner'][d+1]).join(', '))
      return image(280,128,description.join('. '),lines+wheels)
    },
    mount:immediate('pulley',4,i=>`<b>${i}</b>`)
  })

  // I fantasilåset fyller varje tapp och motsvarande tand fyra steg.
  const lockpick = puzzle('lockpick',{
    title:'Tapplåset', lead:'Varje tapp och tand ska bli fyra ihop.',
    help:'Räkna ut vad som saknas till fyra för varje tapp och ställ in tänderna i rätt ordning.',
    hint:'Tapp + tand = 4. Tryck för att höja.',
    deck:rows([1,2,3],3).filter(([a,,c])=>a!==c),
    questions:['Vilka tänder passar låset?','Läs baklänges. Vilka tänder passar?'],
    result(row,i) {
      const teeth = row.map(n=>4-n)
      return i?teeth.reverse():teeth
    },
    valid:row=>list(row,3,1,3),
    draw:row=>image(240,96,'Tappar från vänster '+row.join(', '),`
      ${metal('pins',true)}
      <rect x="4" y="2" width="232" height="92" rx="10" fill="#0c1517" stroke="#ae8959" stroke-width="3"/>
      ${repeat(3,i=>`<g transform="translate(${48+i*72} 8)">
        <rect x="-27" width="54" height="80" rx="3" fill="#1c3539" stroke="#43595a"/>
        ${repeat(3,j=>`<path d="M-26 ${20+j*20}h52" stroke="#88ccc4" stroke-dasharray="3,3"/>`)}
        <path d="M-22 0h44v${row[i]*20-4}l-5 4h-34l-5-4Z" fill="url(#mech-pins)"/>
        ${repeat(row[i]-1,j=>`<path d="M-22 ${20+j*20}h44" stroke="#75411b" stroke-width="2"/>`)}
        <circle cy="${20*row[i]}" r="14" fill="#211e16" stroke="#f6c880" stroke-width="2"/>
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

  const forces = row=>indices(3).map(i=>row[2*i]*row[2*i+1])
  const springs = puzzle('springs',{
    title:'Fjädrarna', lead:'Räkna guldringarna och multiplicera.',
    help:'Ta antalet guldringar gånger talet till höger och jämför kraften hos de tre fjädrarna.',
    hint:'Kraft = antal guldringar × talet.',
    deck:rows([2,3,4,5],3).filter(different).flatMap(lengths=>
      rows([1,2,3],3).filter(different).map(factors=>lengths.flatMap((n,i)=>[n,factors[i]]))
    ).filter(row=>different(forces(row))),
    questions:['Vilken fjäder är starkast?','Vilken fjäder är svagast?'],
    result(row,i) {
      const values = forces(row)
      return values.indexOf(i?Math.min(...values):Math.max(...values))
    },
    valid:i=>between(i,0,2),
    draw(row) {
      const label = indices(3).map(i=>letters[i]+' '+row[i*2]+' guldringar gånger '+row[i*2+1]).join(', ')
      return image(260,108,label,metal('spring',true)+repeat(3,i=>{
        const n = row[2*i]
        return `<g transform="translate(0 ${18+36*i})">
          <rect x="36" y="-13" width="157" height="26" rx="4" fill="#070e11"/>
          <path d="M34 0H196" stroke="#4d585d" stroke-width="7"/>
          <path d="M34-2H196" stroke="#9eaaa8" stroke-width="2"/>
          <path d="M36-11v22m158-22v22" stroke="#c3c4ba" stroke-width="7"/>
          ${repeat(n-1,j=>`<path d="M${51+30*j} 11l34-22" stroke="#855632" stroke-width="4"/>`)}
          ${repeat(n,j=>`<g transform="translate(${53+j*30} 0) rotate(14)">
            <ellipse rx="7" ry="12" fill="none" stroke="url(#mech-spring)" stroke-width="6"/>
          </g>`)}
          ${text(14,9,letters[i],26)}${text(231,9,'×'+row[2*i+1],27,'#aeffe9')}</g>`
      }))
    },
    mount:immediate('spring',3,i=>`<b>${letters[i]}</b><i aria-hidden="true"></i>`)
  })

  return {balance,bolts,rings,coolant,belts,lockpick,springs}
}
if(typeof module!=='undefined') module.exports=TickMechanics
