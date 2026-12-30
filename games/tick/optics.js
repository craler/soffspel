// Samma kortlek används av värden i webbläsaren och av den lokala servern.
const TickOptics = shuffle => {
  const range = (n,from=0)=>Array.from({length:n},(_,i)=>i+from)
  const pairs = values=>values.flatMap(a=>values.filter(b=>b!==a).map(b=>[a,b]))
  const bits = (n,mask)=>range(n).map(i=>(mask>>i)&1)
  const bitRow = n=>choice=>Array.isArray(choice) && choice.length===n &&
    range(n).every(i=>choice[i]===0 || choice[i]===1)
  const number = (min,max)=>choice=>Number.isInteger(choice) && choice>=min && choice<=max

  // Dra utan återläggning och varva frågorna, även vid konstant slump.
  // På filmremsan stansas en ruta ut innan kortet lämnar värden.
  function instrument(id,spec) {
    const {title,lead,help,hint,deck,questions,read,valid,draw,mount}=spec
    const reveal=spec.reveal || (card=>card)
    function deal(n) {
      const prompts=shuffle(range(questions.length))
      return shuffle(deck).slice(0,n).map((card,i)=>{
        const q=prompts[i%prompts.length]
        return {question:questions[q],clue:reveal(card,q).slice()}
      })
    }
    function solve(question,clue) {
      const q=questions.indexOf(question)
      if (q<0 || !Array.isArray(clue)) return -1
      const card=deck.find(c=>c.length===clue.length && reveal(c,q).every((v,i)=>clue[i]===v))
      return card ? read(card,q) : -1
    }
    function picture(clue) {
      const values=clue.map(Number)
      return `<div class="tick-picture ${id} optic-card" data-clue="${values.join(',')}">${draw(values)}</div>`
    }
    return {title,lead,help,hint,deal,solve,valid,picture,mount}
  }

  // Samma bekräftelse för alla instrument. Ett felsvar ligger kvar för rättning.
  function pad(id,values,label,key,lock,multiple=false) {
    return (box,t,answer)=>{
      let choice=multiple ? t.lastWrong?.slice() || values.map(()=>0) : t.lastWrong
      box.innerHTML=`<div class="optic-pad ${id}">${values.map(v=>
        `<button data-id="${id}${v}" type="button" aria-label="${label(v)}">${key(v)}</button>`).join('')}</div>
        <button data-id="lock" type="button" class="primary">${lock}</button>`
      const keys=box.querySelectorAll('.optic-pad button'), confirm=box.querySelector('[data-id=lock]')
      function update() {
        keys.forEach((button,i)=>button.setAttribute('aria-pressed',multiple ? !!choice[i] : choice===values[i]))
        confirm.disabled=multiple ? !choice.some(Boolean) : choice==null
      }
      keys.forEach((button,i)=>button.onclick=()=>{
        if (multiple) choice[i]=1-choice[i]
        else choice=values[i]
        globalThis.SoffSound?.effect('tap')
        update()
      })
      confirm.onclick=()=>answer(multiple ? choice.slice() : choice)
      update()
    }
  }

  // Spegling. Välj bort symmetriska rader som inte ändras i spegeln.
  const bulb = i=>`<i aria-hidden="true"></i><b>${i+1}</b>`
  const mirror=instrument('mirror',{
    title:'Spegeln',
    lead:'Läs lamporna från andra hållet.',
    help:'Börja längst till höger i bilden och tänd en lampa för varje plats som stämmer med frågan.',
    hint:'Läs bakifrån och tänd de som matchar',
    deck:range(32).map(n=>bits(5,n)).filter(row=>[2,3].includes(row.filter(Boolean).length) &&
      (row[0]!==row[4] || row[1]!==row[3])),
    questions:['Spegla de tända lamporna.','Spegla de släckta lamporna.'],
    read:(row,q)=>row.slice().reverse().map(v=>q ? 1-v : v),
    valid:bitRow(5),
    draw:row=>row.map((v,i)=>`<div role="img" aria-label="Lampa ${i+1} ${v?'tänd':'släckt'}"
      data-lit="${v}">${bulb(i)}</div>`).join(''),
    mount:pad('mirror',range(5),i=>'Lampa '+(i+1),bulb,'Lås spegelbilden',true)
  })

  // Två upphöjda tänder av fyra. Samma skärning används i skuggan och i mässingen.
  const teeth=[[1,2],[1,4],[2,3],[3,4]]
  const toothLabel=i=>'Tänder på plats '+teeth[i].join(' och ')
  function keyShape(i) {
    const profile=range(4,1).map(n=>teeth[i].includes(n)?'v-13h12v13h6':'h18').join('')
    return `<svg viewBox="0 0 124 55" aria-hidden="true">
      <path d="M37 24h7${profile}l5 6-5 6H37a18 18 0 1 1 0-12Z
        M13 30a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z" fill-rule="evenodd"
        stroke-linejoin="round" stroke-width="2" fill="currentColor"/>
      <g text-anchor="middle" fill="currentColor" font-size="15" font-weight="850">
        ${range(4).map(n=>`<text x="${50+18*n}" y="53">${n+1}</text>`).join('')}
      </g></svg>`
  }
  const shadow=instrument('shadow',{
    title:'Nycklarna',
    lead:'Hitta nyckeln som passar skuggan.',
    help:'Läs upp numren under de två höga tänderna på rätt skugga och hitta samma tänder på en nyckel.',
    hint:'Jämför de två höga tänderna',
    deck:pairs(range(4)),
    questions:['Vilken nyckel ger skugga A?','Vilken nyckel ger skugga B?'],
    read:(card,q)=>card[q],
    valid:number(0,3),
    draw:card=>card.map((v,i)=>`<div role="img" aria-label="Skugga ${'AB'[i]}. ${toothLabel(v)}">
      <b>${'AB'[i]}</b>${keyShape(v)}</div>`).join(''),
    mount:pad('shadow',range(4),toothLabel,keyShape,'Vrid om nyckeln')
  })

  // Additiv ljusblandning. Formerna kan läsas helt utan färgseende.
  const lamps=['Röd','Grön','Blå']
  const shapes=['cirkel','triangel','plus']
  const filters=['<circle cx="30" cy="30" r="24"/>','<path d="M30 9 10 43H50Z"/>','<path d="M30 20v16M22 28h16"/>']
  const lights=['','#ff7861','#76f394','#ffe769','#75baff','#ff92f0','#7dfaff','#fffbec']
  const mixtures={3:'Gul',5:'Magenta',6:'Cyan',7:'Vit'}
  function spot(mask) {
    return `<svg viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="29" fill="${lights[mask]}"/>
      <g fill="none" stroke="#15191b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      ${filters.filter((path,i)=>mask&(1<<i)).join('')}</g></svg>`
  }
  function beam(mask,i) {
    const active=shapes.filter((shape,j)=>mask&(1<<j))
    return `<div role="img" aria-label="Ljus ${'AB'[i]}. ${mixtures[mask]}. ${active.join(', ')}">
      <b>${'AB'[i]}</b>
      <svg viewBox="0 0 50 42" aria-hidden="true">
        <path d="M0 26H50" stroke="${lights[mask]}" stroke-width="4"/>
        <path d="M24 2 4 38H44Z" fill="#e1fcff67" stroke="#beeeee" stroke-width="2"/>
        <path d="M24 2 19 34 4 38Z" fill="#ddf8ff95"/>
        <path d="M44 38 19 34 24 2Z" fill="#84c7ff60"/>
      </svg><div>${spot(mask)}<small>${mixtures[mask]}</small></div></div>`
  }
  const prism=instrument('prism',{
    title:'Prismat',
    lead:'Blanda lamporna till rätt ljusbild.',
    help:'Tänd lamporna vars former syns i den efterfrågade ljusbilden, ibland behövs alla tre.',
    hint:'Tänd alla former som syns i ljuset',
    deck:pairs([3,5,6,7]),
    questions:['Vilka lampor ger ljus A?','Vilka lampor ger ljus B?'],
    read:(card,q)=>bits(3,card[q]),
    valid:bitRow(3),
    draw:card=>card.map(beam).join(''),
    mount:pad('prism',range(3),i=>lamps[i]+' lampa, '+shapes[i],i=>spot(1<<i)+'<small>'+lamps[i]+'</small>','Blanda ljuset',true)
  })

  // Tre toppar på en kalibrerad skärm. Läs höjden, inte antalet toppar.
  function trace(heights) {
    const y=n=>88-n*14
    const grid=range(6).map(n=>`<path d="M22 ${y(n)}H280"/>`).join('')+
      range(19).map(n=>`<path d="M${25+n*14} 8v80"/>`).join('')
    const ticks=range(5,1).map(n=>`<text x="10" y="${y(n)+5}">${n}</text>`).join('')
    const wave=heights.map((height,i)=>{
      const x=25+i*84, peak=y(height)
      return `C${x+20} 88 ${x+18} ${peak} ${x+42} ${peak}S${x+64} 88 ${x+84} 88`
    }).join('')
    const peaks=heights.map((height,i)=>`<circle cx="${67+i*84}" cy="${y(height)}" r="4" fill="#fff099"/>
      <text x="${67+i*84}" y="104">${'ABC'[i]}</text>`).join('')
    return `<svg viewBox="0 0 286 110" preserveAspectRatio="none" role="img" aria-label="${heights.map((h,i)=>'Topp '+'ABC'[i]+' har höjd '+h).join(', ')}"
      fill="#d2ffe3" font-size="15" font-weight="800" text-anchor="middle">
      <g stroke="#3b7564" stroke-width="1">${grid}</g>${ticks}
      <path d="M25 88${wave}" fill="none" stroke="#6affe0" stroke-width="3"/>${peaks}</svg>`
  }
  const levels=range(5,1)
  const scope=instrument('scope',{
    title:'Oscilloskop',
    lead:'Läs av höjden på rätt vågtopp.',
    help:'Följ linjen från den markerade toppen åt vänster till höjdskalan.',
    hint:'Läs av skalan till vänster',
    deck:pairs(levels).flatMap(ab=>levels.filter(n=>!ab.includes(n)).map(n=>[...ab,n])),
    questions:['Hur hög är topp A?','Hur hög är topp B?','Hur hög är topp C?'],
    read:(card,q)=>card[q],
    valid:number(1,5),
    draw:trace,
    mount:pad('scope',levels,n=>'Höjd '+n,n=>`<i style="--level:${n}"></i>${n}`,'Lås höjden')
  })

  // Fyra bilder med samma vridning mellan rutorna, åt båda hållen.
  // En saknad ruta får värdet 8. Två synliga grannar avgör alltid steget.
  const directions=['Upp','Snett upp åt höger','Höger','Snett ner åt höger','Ner','Snett ner åt vänster','Vänster','Snett upp åt vänster','Saknas']
  function arrow(d) {
    return `<svg viewBox="0 0 44 44" aria-hidden="true"><path transform="rotate(${45*d} 22 22)"
      d="M22 3 39 21 33 27 27 20V39H17V20L11 27 5 21Z" fill="currentColor"/></svg>`
  }
  const film=instrument('film',{
    title:'Filmremsan',
    lead:'En pil vrids lika långt i varje ruta.',
    help:'Jämför två pilar bredvid varandra och vrid lika långt åt samma håll för varje steg i filmen.',
    hint:'Pilen vrids lika långt varje gång',
    deck:range(8).flatMap(start=>[1,-1,2,-2].map(step=>range(4).map(i=>(start+i*step+8)%8))),
    questions:['Vilken pil saknas i ruta 2?','Vilken pil saknas i ruta 3?','Vilken pil saknas i ruta 4?'],
    reveal:(card,q)=>card.map((v,i)=>i===q+1 ? 8 : v),
    read:(card,q)=>card[q+1],
    valid:number(0,7),
    draw:card=>card.map((d,i)=>`<div role="img" aria-label="Ruta ${i+1}. ${directions[d]}">
      <b>${i+1}</b>${d===8 ? '<span>?</span>' : arrow(d)}</div>`).join(''),
    mount:pad('film',range(8),d=>directions[d],arrow,'Sätt in bilden')
  })

  // Två strålar uppifrån och en från sidan korsar ett numrerat laserfält.
  function lasers([circle,triangle,row]) {
    const x=i=>58+62*i, y=i=>48+38*i
    const labels=range(8).map(i=>`<text x="${x(i%4)}" y="${y(i>>2)+7}">${i+1}</text>`).join('')
    return `<svg role="img" aria-label="Cirkeln i kolumn ${circle+1}, triangeln i kolumn ${triangle+1}, pilen på rad ${row+1}"
        viewBox="0 0 282 112">
      <path d="M27 29H275V105H27ZM89 29V105M151 29V105M213 29V105M27 67H275" fill="none" stroke="#48686a" stroke-width="2"/>
      <circle cx="${x(circle)}" cy="14" r="10" fill="#78ffde"/>
      <path d="M${x(triangle)} 26l-12-21h24Z" fill="#78ffde"/>
      <path d="M${x(circle)} 26V105M${x(triangle)} 26V105" stroke="#78ffde" stroke-width="4"/>
      <path d="M1 ${y(row)-10}h12v-6l14 16-14 16v-6H1Z" fill="#ffb751"/>
      <path d="M27 ${y(row)}H275" stroke="#ffb751" stroke-width="4"/>
      <g text-anchor="middle" font-weight="900" font-size="21" fill="#fffce8"
        stroke="#101c20" stroke-width="5" paint-order="stroke">${labels}</g></svg>`
  }
  const grid=instrument('grid',{
    title:'Laserkorset',
    lead:'Hitta rutan där strålarna möts.',
    help:'Följ linjen från den efterfrågade formen ner till raden som pilen pekar ut.',
    hint:'Välj numret där strålarna möts',
    deck:pairs(range(4)).flatMap(cols=>[0,1].map(row=>[...cols,row])),
    questions:['Var möts cirkeln och pilen?','Var möts triangeln och pilen?'],
    read:(card,q)=>4*card[2]+card[q]+1,
    valid:number(1,8),
    draw:lasers,
    mount:pad('grid',range(8,1),n=>'Ruta '+n,n=>n,'Lås krysset')
  })

  // Linsen pekar ut startläget. Första siffran på skivan sitter klockan tolv.
  const offsets=[1,-1,2,-2]
  function lens([start,...digits]) {
    const markers=digits.map((digit,i)=>{
      const a=i*Math.PI/3
      return `<text x="${65+42*Math.sin(a)}" y="${72-42*Math.cos(a)}"
        fill="${start===i?'#18120c':'#fff3cf'}">${digit}</text>`
    }).join('')
    return `<svg role="img" aria-label="Linsen visar ${digits[start]}. Medurs från toppen är siffrorna ${digits.join(', ')}"
        viewBox="0 0 130 130">
      <circle cx="65" cy="65" r="62" fill="#181d1e" stroke="#b8996a" stroke-width="4"/>
      <circle cx="65" cy="65" r="56" fill="none" stroke="#f4cb82" stroke-dasharray="1 4.86" stroke-width="4"/>
      <g transform="rotate(${start*60} 65 65)">
        <path d="M65 66V40" stroke="#84521f" stroke-width="12"/><path d="M63 66V40" stroke="#ffcd7b" stroke-width="5"/>
        <circle cx="65" cy="23" r="18" fill="#ffd987" stroke="#bd7731" stroke-width="3"/>
        <path d="M52 23Q53 9 69 10" stroke="#fff9e2" fill="none" stroke-width="3"/>
      </g>
      <circle cx="65" cy="65" r="8" fill="#aa713a" stroke="#f6da92" stroke-width="3"/>
      <g font-size="21" font-weight="900" text-anchor="middle">${markers}</g></svg>`
  }
  const focus=instrument('focus',{
    title:'Linslåset',
    lead:'Flytta linsen längs skivans kant.',
    help:'Börja på siffran i linsen och räkna ett steg för varje ny siffra i den angivna riktningen.',
    hint:'Räkna från siffran i linsen',
    deck:[[4,2,6,1,3,5],[2,1,4,5,3,6],[1,3,5,2,6,4],[6,4,3,1,5,2]].flatMap(row=>range(6).map(start=>[start,...row])),
    questions:['Ett steg medurs från linsen?','Ett steg moturs från linsen?','Två steg medurs från linsen?','Två steg moturs från linsen?'],
    read:(card,q)=>card[1+(card[0]+offsets[q]+6)%6],
    valid:number(1,6),
    draw:lens,
    mount:pad('focus',range(6,1),n=>'Siffra '+n,n=>`<b>${n}</b>`,'Lås linsen')
  })
  return {mirror,shadow,prism,scope,film,grid,focus}
}
if(typeof module!=='undefined') module.exports=TickOptics
