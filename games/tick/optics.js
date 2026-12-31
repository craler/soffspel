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
    const {title,lead,help,hint,deck,valid,draw,mount}=spec
    // Frågan identifierar regeln också efter omladdning eller byte av nivå.
    const rules=[spec,...spec.advanced]
    const ruleFor=question=>rules.find(r=>r.questions.includes(question))
    const reveal=(rule,card,q)=>rule.reveal ? rule.reveal(card,q) : card
    function deal(n,grade=0) {
      const rule=rules[grade]||spec
      const prompts=shuffle(range(rule.questions.length))
      return shuffle(deck).slice(0,n).map((card,i)=>{
        const q=prompts[i%prompts.length]
        return {question:rule.questions[q],clue:reveal(rule,card,q).slice()}
      })
    }
    function solve(question,clue) {
      const rule=ruleFor(question)
      if (!rule || !Array.isArray(clue)) return -1
      const q=rule.questions.indexOf(question)
      const card=deck.find(c=>c.length===clue.length && reveal(rule,c,q).every((v,i)=>clue[i]===v))
      return card ? rule.read(card,q) : -1
    }
    function guide(question) {
      const rule=ruleFor(question)
      if(rule&&rule!==spec) return {lead,help:rule.help,hint:rule.hint}
    }
    function picture(clue) {
      const values=clue.map(Number)
      return `<div class="tick-picture ${id} optic-card" data-clue="${values.join(',')}">${draw(values)}</div>`
    }
    return {title,lead,help,hint,deal,solve,valid,picture,mount,guide}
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
    advanced:[{
      questions:['Spegla de tända. Flytta sedan ett steg åt höger.','Spegla de tända. Flytta sedan ett steg åt vänster.'],
      hint:'Efter 5 kommer 1. Före 1 kommer 5.',
      help:'Läs de tända lamporna från höger till vänster. Flytta sedan hela spegelbilden ett steg åt det håll som frågan anger.',
      read:(row,q)=>range(5).map(i=>row[(4-i+(q?-1:1)+5)%5])
    },{
      questions:['Vilka lampor ändras vid spegling?','Vilka lampor är oförändrade vid spegling?'],
      hint:'Jämför 1 med 5, 2 med 4 och 3 med sig själv.',
      help:'Jämför varje lampa med den på samma avstånd från andra kanten. Markera alla platser som uppfyller villkoret, även om lampan är släckt.',
      read:(row,q)=>row.map((v,i)=>Number(q?v===row[4-i]:v!==row[4-i]))
    }],
    valid:bitRow(5),
    draw:row=>row.map((v,i)=>`<div role="img" aria-label="Lampa ${i+1} ${v?'tänd':'släckt'}"
      data-lit="${v}">${bulb(i)}</div>`).join(''),
    mount:pad('mirror',range(5),i=>'Lampa '+(i+1),bulb,'Lås spegelbilden',true)
  })

  // Samma profil på ljusbordets negativ och på de frästa nycklarna.
  const teeth=[[1,2],[1,4],[2,3],[3,4]]
  const toothLabel=i=>'Tänder på plats '+teeth[i].join(' och ')
  function keyShape(i,negative=false) {
    const profile=range(4,1).map(n=>teeth[i].includes(n)?'v-13l2-2h8l2 2v13h6':'h18').join('')
    return `<svg viewBox="0 0 124 59" aria-hidden="true">
      ${negative ? '' : `<defs><linearGradient id="optic-key-${i}" x2=".15" y2="1">
        <stop stop-color="#f6f7f6"/><stop offset=".46" stop-color="#818e99"/>
        <stop offset=".6" stop-color="#f8f5e5"/><stop offset="1" stop-color="#869099"/>
      </linearGradient></defs>`}
      <path d="M36 21h8${profile}l6 6-6 7H36l-7 8H10l-8-8V20l8-8h19Z
        M10 23v8l2 2h10l2-2v-8l-2-2H12Z" fill-rule="evenodd"
        fill="${negative?'currentColor':'url(#optic-key-'+i+')'}"/>
      ${negative ? '' : `<path d="M30 18V36M34 22v11M38 27h77M38 31h74" fill="none" stroke="#394149" stroke-width="2"/>
        <path d="M11 14H28L35 22M38 28.5H115M38 32.5H112" fill="none" stroke="#fff"/>`}
      <path d="M50 35v6M68 35v6M86 35v6M104 35v6" stroke="currentColor" stroke-width="2"/>
      <g text-anchor="middle" fill="currentColor" font-size="17" font-weight="850">
        ${range(4).map(n=>`<text x="${50+18*n}" y="56">${n+1}</text>`).join('')}
      </g></svg>`
  }
  const shadow=instrument('shadow',{
    title:'Nycklarna',
    lead:'Läs av de två höga tänderna i varje skugga.',
    help:'Läs upp numren under de två höga tänderna på rätt skugga och hitta samma tänder på en nyckel.',
    hint:'Jämför de två höga tänderna',
    deck:pairs(range(4)),
    questions:['Vilken nyckel ger skugga A?','Vilken nyckel ger skugga B?'],
    read:(card,q)=>card[q],
    advanced:[{
      questions:['Fyll luckorna i skugga A.','Fyll luckorna i skugga B.'],
      hint:'Välj tänderna som saknas i skuggan.',
      help:'Be om de två tändernas nummer. Välj nyckeln som har tänder på de två andra platserna.',
      read:(card,q)=>3-card[q]
    },{
      questions:['Fyll luckorna i skuggan med högst tal.','Fyll luckorna i skuggan med lägst tal.'],
      hint:'Tänder på plats 1 och 4 ger talet 14.',
      help:'Läs varje skuggas två höga tänder från vänster som ett tvåsiffrigt tal. Välj rätt skugga och ta nyckeln med tänder på de båda tomma platserna.',
      // Tandparen är sorterade som 12, 14, 23, 34. De yttersta fyller
      // varandras luckor och samma sak gäller de två i mitten.
      read:(card,q)=>3-(q?Math.min(...card):Math.max(...card))
    }],
    valid:number(0,3),
    draw:card=>card.map((v,i)=>`<div role="img" aria-label="Skugga ${'AB'[i]}. ${toothLabel(v)}">
      <b>${'AB'[i]}</b>${keyShape(v,true)}</div>`).join(''),
    mount:pad('shadow',range(4),toothLabel,keyShape,'Vrid om nyckeln')
  })

  // Additiv ljusblandning. Formerna kan läsas helt utan färgseende.
  const lamps=['Röd','Grön','Blå']
  const shapes=['cirkel','triangel','plus']
  const filters=['<circle cx="30" cy="30" r="24"/>','<path d="M30 9 10 43H50Z"/>','<path d="M30 20v16M22 28h16"/>']
  const lights=['','#ff4e3e','#33e963','#ffdb3d','#389aff','#ff49d7','#3aebff','#fffef7']
  const mixtures={3:'Gul',5:'Magenta',6:'Cyan',7:'Vit'}
  function spot(mask) {
    return `<svg viewBox="-4 -4 68 68" aria-hidden="true">
      <circle cx="30" cy="30" r="32" fill="#060a0e" stroke="#91999f" stroke-width="2"/>
      <circle cx="30" cy="30" r="29" fill="${lights[mask]}"/>
      <path d="M4 20A28 28 0 0 1 56 20Q30 11 4 20" fill="#fff" opacity=".36"/>
      <path d="M6 45Q30 56 54 45A28 28 0 0 1 6 45" fill="#000" opacity=".25"/>
      <g fill="none" stroke="#15191b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      ${filters.filter((path,i)=>mask&(1<<i)).join('')}</g></svg>`
  }
  function beam(mask,i) {
    const active=shapes.filter((shape,j)=>mask&(1<<j))
    return `<div role="img" aria-label="Ljus ${'AB'[i]}. ${mixtures[mask]}. ${active.join(', ')}">
      <b>${'AB'[i]}</b>
      <svg viewBox="0 0 56 46" aria-hidden="true">
        <path d="M6 39 22 5 31 2 49 35 40 39Z" fill="#244665" stroke="#9ebdd6"/>
        <path d="M22 5 40 39 49 35 31 2Z" fill="#b5bec6" opacity=".56"/>
        <path d="M6 39 16 35H49L40 39Z" fill="#c7edff"/>
        <path d="M22 5 16 35 6 39Z" fill="#8bbadc"/>
        <path d="M22 5 40 39M31 2 16 35" stroke="#fff" opacity=".7"/>
        ${range(3).filter(j=>mask&(1<<j)).map(j=>`<path d="M0 ${16+8*j}H12L35 24" fill="none" stroke="${lights[1<<j]}" stroke-width="3"/>`).join('')}
        <path d="M35 24H56" stroke="${lights[mask]}" stroke-width="4"/>
        <path d="M35 24H56" stroke="#fff" opacity=".8"/>
        <path d="M6 42H42" stroke="#939ba0" stroke-width="3"/>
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
    advanced:[{
      questions:['Vilka former finns i båda ljusen?','Vilka former finns i bara ett av ljusen?'],
      hint:'Jämför formerna i A och B.',
      help:'Gå igenom cirkel, triangel och plus. Tänd bara de lampor vars former syns i så många ljusbilder som frågan anger.',
      read:([a,b],q)=>bits(3,q?a^b:a&b)
    },{
      questions:['Byt varje gemensam form mot nästa.','Byt varje form som bara syns i ett ljus mot nästa.'],
      hint:'Cirkel → triangel → plus → cirkel.',
      help:'Gemensamma former finns i både A och B. För varje form som stämmer med frågan ska du tända nästa lampa i ordningen cirkel, triangel, plus. Efter plus kommer cirkel.',
      read:([a,b],q)=>{
        const [circle,triangle,plus]=bits(3,q?a^b:a&b)
        return [plus,circle,triangle]
      }
    }],
    valid:bitRow(3),
    draw:card=>card.map(beam).join(''),
    mount:pad('prism',range(3),i=>lamps[i]+' lampa, '+shapes[i],i=>spot(1<<i)+'<small>'+lamps[i]+'</small>','Blanda ljuset',true)
  })

  // Tre toppar på en kalibrerad skärm. Läs höjden, inte antalet toppar.
  function trace(heights) {
    const y=n=>88-n*14
    const ticks=range(5,1).map(n=>`<path d="M19 ${y(n)}h6" stroke="#e1fff4" stroke-width="2"/>
      <text x="10" y="${y(n)+5}">${n}</text>`).join('')
    const wave=heights.map((height,i)=>{
      const x=25+i*84, peak=y(height)
      return `C${x+20} 88 ${x+18} ${peak} ${x+42} ${peak}S${x+64} 88 ${x+84} 88`
    }).join('')
    const peaks=heights.map((height,i)=>`<g transform="translate(${67+i*84} 0)">
      <circle cy="${y(height)}" r="4" fill="#ffd34c" stroke="#271e0f"/>
      <path d="M-9 ${y(height)}h18M0 ${y(height)-8}v16" stroke="#fff9cd" stroke-width="1.3"/>
      <text y="105" fill="#ffda86">${'ABC'[i]}</text></g>`).join('')
    return `<svg viewBox="0 0 286 110" preserveAspectRatio="none" role="img" aria-label="${heights.map((h,i)=>'Topp '+'ABC'[i]+' har höjd '+h).join(', ')}"
      fill="#d2ffe3" font-size="15" font-weight="800" text-anchor="middle">
      <path d="${range(19).map(n=>'M'+(25+14*n)+' 8V88').join('')}" stroke="#23514c"/>
      <path d="${range(6).map(n=>'M24 '+y(n)+'H277').join('')}" stroke="#58968b"/>
      <path d="M25 6V88H277M25 7H277M277 8V88" stroke="#91bab0" fill="none"/>
      <path d="M25 10V88M277 10V88M25 7H277M25 88H277" stroke="#91bab0" stroke-width="5" stroke-dasharray=".9 2.6"/>
      <path d="M67 7V89M151 7V89M235 7V89" stroke="#efcc72" stroke-dasharray="3 3"/>
      ${ticks}
      <path class="optic-trace" d="M25 88${wave}" fill="none" stroke="#75ffd7" stroke-width="3"/>${peaks}</svg>`
  }
  const levels=range(5,1)
  const scope=instrument('scope',{
    title:'Oscilloskop',
    lead:'Läs av höjderna på skalan till vänster.',
    help:'Följ linjen från den markerade toppen åt vänster till höjdskalan.',
    hint:'Läs av skalan till vänster',
    deck:pairs(levels).flatMap(ab=>levels.filter(n=>!ab.includes(n)).map(n=>[...ab,n])),
    questions:['Hur hög är topp A?','Hur hög är topp B?','Hur hög är topp C?'],
    read:(card,q)=>card[q],
    advanced:[{
      questions:['Hur mycket skiljer A och B?','Hur mycket skiljer B och C?','Hur mycket skiljer C och A?'],
      hint:'Högre topp minus lägre topp.',
      help:'Be om höjderna på de två topparna. Dra den lägre höjden från den högre och välj skillnaden.',
      read:(row,q)=>Math.abs(row[q]-row[(q+1)%3])
    },{
      questions:['Hur mycket skiljer de två högsta topparna?','Hur mycket skiljer de två lägsta topparna?',
        'Hur mycket skiljer högsta och lägsta toppen?'],
      hint:'Jämför höjderna på alla tre.',
      help:'Sortera topparna efter höjd. Ta de två som frågan gäller och dra den lägre höjden från den högre.',
      read:(row,q)=>{
        const [low,mid,high]=row.slice().sort((a,b)=>a-b)
        return [high-mid,mid-low,high-low][q]
      }
    }],
    valid:number(1,5),
    draw:trace,
    mount:pad('scope',levels,n=>'Höjd '+n,n=>`<i style="--level:${n}"></i>${n}`,'Lås höjden')
  })

  // Fyra bilder med samma vridning mellan rutorna, åt båda hållen.
  // En saknad ruta får värdet 8. Två synliga grannar avgör alltid steget.
  const directions=['Upp','Snett upp åt höger','Höger','Snett ner åt höger','Ner','Snett ner åt vänster','Vänster','Snett upp åt vänster','Saknas']
  function arrow(d) {
    return `<svg viewBox="0 0 44 44" aria-hidden="true">
      <path d="M2 9V2H9M35 2H42V9M42 35V42H35M9 42H2V35" stroke="currentColor" fill="none" opacity=".6" stroke-width="1.5"/>
      <path transform="rotate(${45*d} 22 22)" fill="currentColor"
        d="M22 3 39 20 34 25 26 17V34H18V17L10 25 5 20ZM18 36H26V40H18Z"/></svg>`
  }
  const filmTurns=['90° medurs','90° moturs','ett halvt varv']
  const film=instrument('film',{
    title:'Filmremsan',
    lead:'En pil vrids lika långt i varje ruta.',
    help:'Jämför två pilar bredvid varandra och vrid lika långt åt samma håll för varje steg i filmen.',
    hint:'Pilen vrids lika långt varje gång',
    deck:range(8).flatMap(start=>[1,-1,2,-2].map(step=>range(4).map(i=>(start+i*step+8)%8))),
    questions:['Vilken pil saknas i ruta 2?','Vilken pil saknas i ruta 3?','Vilken pil saknas i ruta 4?'],
    reveal:(card,q)=>card.map((v,i)=>i===q+1 ? 8 : v),
    read:(card,q)=>card[q+1],
    advanced:[{
      questions:['Hur pekar pilen i ruta 6?','Hur pekar pilen i ruta 7?'],
      hint:'Fortsätt vrida efter ruta 4.',
      help:'Jämför två pilar i följd. Fortsätt rörelsen med exakt samma vridning från ruta 4 tills du når den efterfrågade rutan.',
      read:(row,q)=>(row[3]+(2+q)*(row[3]-row[2])+24)%8
    },{
      questions:filmTurns.flatMap(turn=>range(3,2).map(i=>'Vrid pilen i ruta '+i+' '+turn+'.')),
      hint:'Hitta först pilen som passar i luckan.',
      help:'Pilen vrids lika långt mellan varje ruta. Hitta den saknade riktningen och vrid den sedan enligt frågan. Ett kvarts varv är två steg bland de åtta pilarna.',
      reveal:(row,q)=>row.map((v,i)=>i===q%3+1 ? 8 : v),
      read:(row,q)=>(row[q%3+1]+[2,-2,4][Math.floor(q/3)]+8)%8
    }],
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
      <path d="M27 29H275V105H27ZM89 29V105M151 29V105M213 29V105M27 67H275" fill="none" stroke="#698281"/>
      <path d="M27 31H275M27 103H275M29 29V105M273 29V105" stroke="#9eb0a9" stroke-dasharray="1 3" stroke-width="4"/>
      ${range(8).map(i=>`<path transform="translate(${x(i%4)} ${y(i>>2)})" d="M-21-7v-5h6M21-7v-5h-6M-21 7v5h6M21 7v5h-6" fill="none" stroke="#689188"/>`).join('')}
      <g fill="#4dffcf">
        <circle cx="${x(circle)}" cy="14" r="10"/>
        <path d="M${x(triangle)} 26l-12-21h24Z"/>
        <path d="M${x(circle)} 24V106M${x(triangle)} 24V106" class="optic-trace" stroke="#4dffcf" stroke-width="4"/>
        <path d="M${x(circle)} 24V106M${x(triangle)} 24V106" stroke="#effffb"/>
      </g>
      <path d="M1 ${y(row)-8}h12v-7l14 15-14 15v-7H1Z" fill="#ffaf35"/>
      <path class="optic-trace" d="M25 ${y(row)}H276" stroke="#ffaf35" stroke-width="4"/>
      <path d="M25 ${y(row)}H276" stroke="#fff3dc"/>
      <g text-anchor="middle" font-weight="900" font-size="21" fill="#fff"
        stroke="#091316" stroke-width="6" paint-order="stroke">${labels}</g></svg>`
  }
  const grid=instrument('grid',{
    title:'Laserkorset',
    lead:'Följ strålarna genom rutnätet.',
    help:'Följ linjen från den efterfrågade formen ner till raden som pilen pekar ut.',
    hint:'Välj numret där strålarna möts',
    deck:pairs(range(4)).flatMap(cols=>[0,1].map(row=>[...cols,row])),
    questions:['Var möts cirkeln och pilen?','Var möts triangeln och pilen?'],
    read:(card,q)=>4*card[2]+card[q]+1,
    advanced:[{
      questions:['Följ cirkeln till raden utan pil.','Följ triangeln till raden utan pil.'],
      hint:'Byt rad men behåll kolumnen.',
      help:'Hitta rutan där formen möter pilens rad. Välj numret rakt ovanför eller under det krysset.',
      read:(row,q)=>4*(1-row[2])+row[q]+1
    },{
      questions:['Var hamnar cirkelns kryss efter ett halvt varv?','Var hamnar triangelns kryss efter ett halvt varv?'],
      hint:'Byt rad och räkna från motsatt kant.',
      help:'Hitta krysset där formen möter pilens rad. Flytta det till andra raden, lika långt från den motsatta kanten. Läs av rutans nummer.',
      read:(row,q)=>8-(4*row[2]+row[q])
    }],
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
        fill="${start===i?'#120f0a':'#f4f4ef'}">${digit}</text>`
    }).join('')
    return `<svg role="img" aria-label="Linsen visar ${digits[start]}. Medurs från toppen är siffrorna ${digits.join(', ')}"
        viewBox="0 0 130 130">
      <defs><linearGradient id="optic-steel" x2=".28" y2="1">
        <stop stop-color="#f8f2df"/><stop offset=".25" stop-color="#737b87"/>
        <stop offset=".6" stop-color="#303841"/><stop offset="1" stop-color="#a8b2bc"/>
      </linearGradient></defs>
      <circle cx="65" cy="65" r="64" fill="url(#optic-steel)" stroke="#090b0e"/>
      <circle cx="65" cy="65" r="60" fill="#181f24" stroke="#000" stroke-width="2"/>
      <circle cx="65" cy="65" r="56" fill="none" stroke="#b7c3c6" stroke-dasharray="1.3 2.61" stroke-width="4"/>
      <circle cx="65" cy="65" r="27" fill="#0c1013" stroke="#757e84" stroke-width="1.5"/>
      <circle cx="65" cy="65" r="22" fill="none" stroke="#434a52" stroke-dasharray="1 2.84" stroke-width="6"/>
      <path d="M65 6V14M65 116V124M14 35.5l7 4M109 90.5l7 4M14 94.5l7-4M109 39.5l7-4" stroke="#fff" stroke-width="2.5"/>
      <g transform="rotate(${start*60} 65 65)">
        <path d="M58 67V37H72V67" fill="url(#optic-steel)" stroke="#111"/>
        <path d="M65 61V37" stroke="#f9aa19" stroke-width="4"/>
        <circle cx="65" cy="23" r="19" fill="#0a1116" stroke="#d3d9d8" stroke-width="2"/>
        <circle cx="65" cy="23" r="16" fill="#ffb32a"/>
        <path d="M50 23Q52 4 76 14L74 17Q58 13 50 23" fill="#fff5da" opacity=".8"/>
      </g>
      <circle cx="65" cy="65" r="10" fill="url(#optic-steel)" stroke="#111" stroke-width="2"/>
      <path d="M60 69L70 61" stroke="#0a0b0c" stroke-width="3"/>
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
    advanced:[{
      questions:['Gå medurs lika många steg som talet i linsen.','Gå moturs lika många steg som talet i linsen.'],
      hint:'Räkna ett steg per ny siffra.',
      help:'Läs siffran i linsen. Flytta så många platser i angiven riktning, med start i linsen. Sex steg är ett helt varv.',
      read:([start,...row],q)=>row[(start+(q?-1:1)*row[start]+6)%6]
    },{
      questions:['Gå medurs till nästa jämna tal. Gå ett steg till.','Gå moturs till nästa jämna tal. Gå ett steg till.',
        'Gå medurs till nästa udda tal. Gå ett steg till.','Gå moturs till nästa udda tal. Gå ett steg till.'],
      hint:'Börja på platsen efter linsen.',
      help:'Räkna från linsen i rätt riktning. Stanna vid det första talet som passar villkoret och gå sedan en plats till åt samma håll.',
      read:([start,...row],q)=>{
        const step=q%2?-1:1
        const next=k=>(start+step*k+6)%6
        const stop=range(6,1).find(k=>row[next(k)]%2===Math.floor(q/2))
        return row[next(stop+1)]
      }
    }],
    valid:number(1,6),
    draw:lens,
    mount:pad('focus',range(6,1),n=>'Siffra '+n,n=>`<b>${n}</b>`,'Lås linsen')
  })
  return {mirror,shadow,prism,scope,film,grid,focus}
}
if(typeof module!=='undefined') module.exports=TickOptics
