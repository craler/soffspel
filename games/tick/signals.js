// Sju fristående instrument. Samma kortlek fungerar på värden och i övningsläget.
const TickSignals = shuffle => {
  const ids = n=>Array.from({length:n},(_,i)=>i)
  const bits = n=>ids(2**n).map(v=>ids(n).map(i=>(v>>i)&1))
  const mixed = row=>row.includes(0)&&row.includes(1)
  const within = n=>v=>Number.isInteger(v)&&v>=0&&v<n
  const list = (n,limit)=>v=>Array.isArray(v)&&v.length===n&&ids(n).every(i=>within(limit)(v[i]))
  const letters = 'ABCD'
  const compass = ['Norr','Öster','Söder','Väster']
  const order = numbers=>numbers.length===1 ? [numbers] :
    numbers.flatMap(a=>order(numbers.filter(b=>b!==a)).map(tail=>[a,...tail]))
  const permutations = order(ids(4))
  const patchPairs = ids(4).flatMap(i=>ids(4).filter(j=>i!==j).map(j=>[i,j]))
  const moments = []
  for (const step of [1,2,3]) {
    for (let t=step;t+step*3<=15;t++) moments.push([t,t+step,t+step*2])
  }

  // Frågetexten pekar ut hela regeln, även efter återanslutning och i
  // sparade rum som inte har något fält för gåtans svårighetsgrad.
  function instrument(id,info,deck,questions,result,valid,draw,mount,...variants) {
    const rules=[{questions,result},...variants]
    const ruleFor=question=>rules.find(rule=>rule.questions.includes(question))
    return {
      ...info,valid,mount,
      deal(n,grade=0) {
        const rule=rules[grade]||rules[0]
        const prompts=shuffle(rule.questions)
        return shuffle(rule.deck||deck).slice(0,n).map((card,i)=>({
          clue:card.slice(),question:prompts[i%prompts.length]
        }))
      },
      guide(question) {
        const rule=ruleFor(question)
        if(rule&&rule!==rules[0])return {hint:rule.hint,lead:rule.lead,help:rule.help}
      },
      solve(question,clue) {
        const rule=ruleFor(question)
        if (!rule||!Array.isArray(clue)||clue.length!==deck[0].length||
            !(rule.deck||deck).some(card=>card.every((value,i)=>value===clue[i]))) return -1
        return rule.result(clue,rule.questions.indexOf(question))
      },
      picture(clue) {
        return '<div class="tick-picture '+id+'">'+draw(clue.map(Number))+'</div>'
      }
    }
  }

  function interleave(patterns,invert) {
    return {
      lead:invert?'Byt längd och ordna om pulserna':'Ordna om de fyra pulserna',
      hint:'Numrera pulserna 1–4 från vänster.',
      help:'Läs upp de fyra pulserna från vänster. Siffrorna anger i vilken ordning de ska sändas.'+
        (invert?' Gör sedan varje kort puls lång och varje lång puls kort.':''),
      questions:patterns.map(pattern=>(invert?'Byt kort och lång. ':'')+'Sänd i ordningen '+pattern.join(', ')+'.'),
      result:(row,i)=>patterns[i].map(n=>invert?1-row[n-1]:row[n-1])
    }
  }
  const pulse = instrument('pulse',{
    title:'Telegrafen',lead:'Läs upp längden på de fyra pulserna',
    help:'Läs pulserna från det håll som frågan anger och ställ varje tangent på kort eller lång.',
    hint:'Tryck för att växla längd'
  },bits(4).filter(row=>row[0]!==row[3]||row[1]!==row[2]),
    ['Hur går pulserna från vänster?','Hur går pulserna från höger?'],
    (row,i)=>i?row.slice().reverse():row.slice(),list(4,2),pulsePicture,pulseKeys,
    interleave([[2,3,4,1],[4,1,2,3],[3,4,1,2]],false),
    interleave([[2,4,1,3],[3,1,4,2],[1,3,2,4],[4,2,3,1]],true))

  // Två lampor per relä. Låt ett relä ha båda tända, ett båda släckta och ett bara en tänd.
  const counts=row=>ids(3).map(i=>row[2*i]+row[2*i+1])
  const relays = bits(6).filter(row=>new Set(counts(row)).size===3)
  const relay = instrument('relay',{
    title:'Reläer',lead:'Jämför lamporna i varje par',
    help:'Läs av båda lamporna i varje par och slå på de reläer som uppfyller villkoret.',
    hint:'Tryck på alla som stämmer'
  },relays,['Vilka har båda lamporna tända?','Vilka har minst en tänd lampa?','Vilka har exakt en tänd lampa?'],
    (row,i)=>counts(row).map(sum=>Number([sum===2,sum>=1,sum===1][i])),
    list(3,2),relayPicture,relayKeys,{
      lead:'Räkna tända lampor i två par ihop',
      hint:'Markera båda paren.',
      help:'Räkna de tända lamporna i A, B och C var för sig. Välj två par som ihop ger det antal frågan ber om.',
      questions:['Vilka två par har ihop en tänd lampa?','Vilka två par har ihop två tända lampor?','Vilka två par har ihop tre tända lampor?'],
      result:(row,i)=>counts(row).map((sum,j,all)=>Number(all.some((v,k)=>k!==j&&v+sum===i+1)))
    },{
      lead:'Jämför varje par med nästa i ringen',
      hint:'Jämför A med B, B med C och C med A.',
      help:'Jämför antalet tända lampor i varje par med antalet i nästa par. Efter C kommer A. Markera alla som stämmer.',
      questions:['Vilka par har fler tända än nästa par?','Vilka par har färre tända än nästa par?'],
      result:(row,i)=>counts(row).map((sum,j,all)=>Number(i?sum<all[(j+1)%3]:sum>all[(j+1)%3]))
    })

  const lampValues=[1,2,4,8]
  const total=(row,off)=>row.reduce((sum,on,i)=>sum+(off?1-on:on)*lampValues[i],0)
  function changeLamps(groups,off) {
    return {
      lead:'Byt läge på de utpekade lamporna',
      hint:'Tänd blir släckt och tvärtom.',
      help:'Be om läget på varje lampa. Byt läge i tanken på de tal som frågan anger. Addera sedan talen under de '+(off?'släckta':'tända')+' lamporna.',
      questions:groups.map(group=>'Byt läge på '+group.join(' och ')+'. Summera de '+(off?'släckta':'tända')+'.'),
      result:(row,i)=>{
        const flipped=row.map((on,j)=>groups[i].includes(lampValues[j])?1-on:on)
        return total(flipped,off)
      }
    }
  }
  const binary = instrument('binary',{
    title:'Lampbanken',lead:'Summera värdena under rätt lampor',
    help:'Varje lampa har ett tal under sig som räknas med om lampan har rätt läge.',
    hint:'Addera talen under lamporna'
  },bits(4).filter(mixed),['Vad blir summan av de tända?','Vad blir summan av de släckta?'],
    total,within(16),binaryPicture,numberKeys,
    changeLamps(lampValues.map(v=>[v]),false),
    changeLamps(lampValues.flatMap((a,i)=>lampValues.slice(i+1).map(b=>[a,b])),true))

  const bearings=['starkaste','svagaste','näst starkaste','näst svagaste']
  const strength=[3,0,2,1]
  const antenna = instrument('antenna',{
    title:'Pejlen',lead:'Jämför staplarna i de fyra väderstrecken',
    help:'Fler ljusa staplar betyder starkare signal, så jämför staplarna i alla fyra väderstreck.',
    hint:'Fler staplar ger starkare signal'
  },permutations,['Var är signalen starkast?','Var är signalen svagast?','Var är signalen näst starkast?'],
    (row,i)=>row.indexOf(strength[i]),within(4),antennaPicture,antennaKeys,{
      lead:'Vrid ett kvarts varv från rätt signal',
      hint:'Medurs går från norr till öster.',
      help:'Hitta riktningen med rätt signalstyrka. Flytta sedan ett steg medurs eller moturs på kompassen.',
      questions:bearings.flatMap(word=>['medurs','moturs'].map(dir=>'Ett steg '+dir+' från '+word+' signalen.')),
      result:(row,i)=>(row.indexOf(strength[Math.floor(i/2)])+(i%2?3:1))%4
    },{
      lead:'Jämför signalerna på var sida om målet',
      hint:'Grannarna är ett steg åt varje håll.',
      help:'Hitta riktningen med angivet antal ljusa staplar. Jämför bara dess två grannar. Norr har till exempel öster och väster som grannar.',
      questions:['1 stapel','2 staplar','3 staplar','4 staplar'].flatMap(n=>
        ['starkast','svagast'].map(word=>'Hitta '+n+'. Vilken granne är '+word+'?')),
      result:(row,i)=>{
        const from=row.indexOf(Math.floor(i/2))
        const left=(from+3)%4,right=(from+1)%4
        const chooseLeft=i%2?row[left]<row[right]:row[left]>row[right]
        return chooseLeft?left:right
      }
    })

  // Minst tre linjer byter plats, annars blir båda svaren ibland raka spår.
  const paths=permutations.filter(row=>row.filter((v,i)=>v===i).length<2)
  const plugNames=patchPairs.map(([a,b])=>letters[a]+' och '+letters[b])
  const patch = instrument('patch',{
    title:'Växeln',lead:'Följ två linjer från bokstav till nummer',
    help:'Följ linjerna för de två bokstäverna genom korsningarna och välj uttagen i frågans ordning.',
    hint:'Följ varje linje till sitt nummer'
  },paths,plugNames.map(pair=>'Vart går '+pair+'?'),
    (row,i)=>patchPairs[i].map(j=>row[j]),choice=>list(2,4)(choice)&&choice[0]!==choice[1],patchPicture,patchKeys,{
      lead:'Följ båda linjerna och byt uttag',
      hint:'Efter 4 kommer 1. Före 1 kommer 4.',
      help:'Hitta uttaget som varje linje går till. Flytta sedan båda svaren ett steg åt det håll frågan anger. Räkna uttagen i en ring.',
      questions:plugNames.flatMap(pair=>['höger','vänster'].map(dir=>'Flytta '+pair+' ett uttag åt '+dir+'.')),
      result:(row,i)=>patchPairs[Math.floor(i/2)].map(j=>(row[j]+(i%2?3:1))%4)
    },{
      lead:'Följ varje linje genom växeln två gånger',
      hint:'Tillbaka upp via 1→A, 2→B, 3→C, 4→D.',
      help:'Följ varje ledning till ett uttag. Gå upp till bokstaven rakt ovanför det uttaget och följ den nya ledningen. Svara med slutnumret för varje startbokstav.',
      questions:plugNames.map(pair=>'Vart går '+pair+' efter två varv genom växeln?'),
      result:(row,i)=>patchPairs[i].map(j=>row[row[j]])
    })

  // Två oberoende avvikelser. Kortets övriga stämplar hjälper gruppen att se mönstret.
  const seals = patchPairs.flatMap(([edge,motif])=>ids(4).map(base=>
    ids(4).map(i=>(base+(i===motif?1:0))%4+4*((base+(i===edge?1:0))%2))))
  function oddStamp(row,motif) {
    const shapes=row.map(v=>motif?v%4:Math.floor(v/4))
    return shapes.findIndex(v=>shapes.indexOf(v)===shapes.lastIndexOf(v))
  }
  const twins=row=>ids(4).filter(i=>row.indexOf(row[i])!==row.lastIndexOf(row[i]))
  const stamp = instrument('stamp',{
    title:'Stämplarna',lead:'Jämför ramarna och motiven var för sig',
    help:'Tre ramar är likadana och tre motiv är likadana, men en ram och ett motiv avviker.',
    hint:'Titta på en detalj i taget'
  },seals,['Vilken har en annan ram?','Vilken har ett annat motiv?'],
    oddStamp,within(4),stampPicture,stampKeys,{
      lead:'Hitta två helt lika stämplar',
      hint:'Både ram och motiv ska stämma.',
      help:'Två stämplar har både samma ram och samma motiv. Välj den vänstra eller högra av de två.',
      questions:['Vilken av de två identiska står till vänster?','Vilken av de två identiska står till höger?'],
      result:(row,i)=>twins(row)[i]
    },{
      lead:'Hitta tvillingarna och den udda detaljen',
      hint:'Tvillingar är helt lika. Efter D kommer A.',
      help:'Hitta de två identiska stämplarna. Börja vid den udda ramen eller det udda motivet. Gå åt höger och välj den första tvillingen du når. Fortsätt från A efter D.',
      questions:['Välj första tvillingen efter den udda ramen.','Välj första tvillingen efter det udda motivet.'],
      result:(row,i)=>{
        const pair=twins(row)
        const from=oddStamp(row,i)
        return pair.find(j=>j>from)??pair[0]
      }
    })

  // Både tiden före och tiden efter bilden måste gå att ställa in på 0–15 s.
  const varying=[]
  for(const first of [2,3,4])for(const change of [-1,1]){
    const before=first-change,second=first+change,after=second+change
    if(after<1)continue
    for(let t=before;t+first+second+after<=15;t++)varying.push([t,t+first,t+first+second])
  }
  const echo = instrument('echo',{
    title:'Ekolodet',lead:'Hitta tiden mellan ekona och följ takten',
    help:'Ekona kommer med jämna mellanrum, så använd tidsskillnaden för att ta ett steg framåt eller bakåt.',
    hint:'Ekona kommer i jämn takt'
  },moments,['Vid vilken sekund kommer nästa eko?','Vid vilken sekund kom ekot före de tre?'],
    ([a,b,c],i)=>i?a-(b-a):c+(b-a),within(16),echoPicture,
    (box,t,answer)=>numberKeys(box,t,answer,true),{
      lead:'Följ ekots takt två steg',
      hint:'Räkna två lika långa steg.',
      help:'Räkna ut pausen mellan ekona. Gå två sådana steg framåt från sista tiden eller bakåt från första tiden.',
      questions:['Två ekon efter det sista. Vilken sekund?','Två ekon före det första. Vilken sekund?'],
      deck:moments.filter(([a,b,c])=>a>=2*(b-a)&&c+2*(b-a)<=15),
      result:([a,b,c],i)=>i?a-2*(b-a):c+2*(b-a)
    },{
      lead:'Jämför tiden mellan ekona',
      hint:'Varje paus är 1 s längre eller kortare.',
      help:'Jämför de två pauserna. Är de till exempel 2 och 3 sekunder är nästa paus 4 sekunder och den före bilden 1 sekund.',
      questions:['Pausen ändras med 1 s. När hörs nästa eko?','Pausen ändras med 1 s. När kom ekot före?'],
      deck:varying,
      result:([a,b,c],i)=>{
        const change=(c-b)-(b-a)
        return i?a-((b-a)-change):c+((c-b)+change)
      }
    })

  // Bildkorten är självbärande. Samma information finns i text för skärmläsare.
  const svg = (w,h,label,art)=>`<svg role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}">${art}</svg>`
  const repeat = (n,render)=>ids(n).map(render).join('')
  const label = (x,y,text,size=18,color='currentColor')=>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="850">${text}</text>`
  // Graderingarna sitter bakom kurvan. Varje mätvärde har en egen läsruta.
  const scope = `<path d="${repeat(23,i=>'M'+(10+10*i)+' 4v45')}M0 15H240M0 26H240M0 37H240"
    fill="none" stroke="#357066" stroke-opacity=".58"/>
    <path d="M1 4H239V49H1Z" stroke="#659c8e" fill="none"/>
    <path d="M2 4H238M2 49H238M2 6V48M238 6V48" stroke="#a3c6b7" stroke-width="4" stroke-dasharray="1 3"/>`
  const readout=(x,y,w,value,size,color)=>`<path d="M${x-w/2} ${y-size}h${w}v${size+5}h-${w}Z" fill="#060d12" stroke="#3b4e56"/>
    ${label(x,y,value,size,color)}`
  function pulsePicture(clue) {
    const lengths = ['Kort','Lång']
    return svg(240,82,clue.map(bit=>lengths[bit]).join(', '),scope+clue.map((bit,i)=>{
      const x = 30+i*60, w=bit?40:12
      return `<g data-pulse="${bit}">
        <path d="M${x-w/2} 41V13h${w}V41Z" fill="#51eebe" opacity=".14"/>
        <path d="M${x} 3V50" stroke="#c6d6c6" stroke-dasharray="2 3" opacity=".65"/>
        <path class="ts-trace" d="M${x-30} 41H${x-w/2}V13h${w}V41H${x+30}"/>
        ${readout(x,73,55,lengths[bit],16,'#a0ffd4')}</g>`
    }).join(''))
  }

  const lenses = `<defs>
    <linearGradient id="ts-bezel" x2=".36" y2="1">
      <stop stop-color="#f8f6ea"/><stop offset=".37" stop-color="#707b82"/>
      <stop offset=".64" stop-color="#2e3842"/><stop offset="1" stop-color="#b3bec2"/>
    </linearGradient>
    <radialGradient id="ts-light" cx=".46" cy=".44" r=".6">
      <stop stop-color="#ffffca"/><stop offset=".68" stop-color="#ffbf29"/><stop offset="1" stop-color="#c8620c"/>
    </radialGradient>
    <radialGradient id="ts-dark" cx=".35" cy=".12" r=".83">
      <stop stop-color="#5a6670"/><stop offset=".54" stop-color="#242e35"/><stop offset="1" stop-color="#11171d"/>
    </radialGradient>
  </defs>`
  function lamp(on,x,y,r) {
    return `<g data-lamp="${on}" transform="translate(${x} ${y})">
      <circle r="${r+4}" fill="url(#ts-bezel)" stroke="#06090d" stroke-width="1.8"/>
      <circle r="${r+2.5}" stroke="#0a1116" stroke-width="2.5" stroke-dasharray=".8 2.4" fill="none"/>
      <circle r="${r+1}" fill="#0b1014"/>
      <circle r="${r}" fill="url(#ts-${on?'light':'dark'})" class="${on?'ts-lit':''}"/>
      <g transform="scale(${r/15})">
        <path d="M-12-5Q-4-17 8-10L4-8Q-4-11-12-5" fill="#fff" opacity=".65"/>
        ${on?`<circle r="4" fill="#2b1d0d"/><path stroke="#2b1d0d" stroke-width="2.1"
          d="M7 0h3M-7 0h-3M0 7v3M0 -7v-3M5 5l2 2M5 -5l2 -2M-5 5l-2 2M-5 -5l-2 -2"/>`:
          '<path d="M-6 0H6" stroke="#dce8ee" stroke-width="3"/>'}
      </g></g>`
  }
  function relayPicture(clue) {
    const desc = ids(3).map(i=>letters[i]+' '+clue.slice(i*2,i*2+2).map(x=>x?'tänd':'släckt').join(' och ')).join(', ')
    return svg(240,80,desc,lenses+repeat(3,i=>{
      const x=40+i*80
      return `<rect x="${x-38}" y="2" width="76" height="76" rx="2" fill="#222e38" stroke="#071018" stroke-width="2"/>
        <path d="M${x-36} 4h72" stroke="#53616a"/>
        <path d="M${x-18} 24V45h36V24M${x} 45v7" stroke="#e3e3d6" stroke-width="2" fill="none"/>
        ${lamp(clue[i*2],x-18,23,12)}${lamp(clue[i*2+1],x+18,23,12)}
        <path d="M${x-31} 59h12m38 0h12" stroke="#070e12" stroke-width="11" stroke-dasharray="2 2"/>
        <rect x="${x-15}" y="51" width="30" height="23" rx="1" fill="#d2d6cf"/>
        ${label(x,70,letters[i],20,'#0f1215')}`
    }))
  }
  function binaryPicture(clue) {
    const desc = clue.map((on,i)=>(2**i)+(on?' tänd':' släckt')).join(', ')
    return svg(240,86,desc,lenses+clue.map((on,i)=>{
      const x=30+i*60
      return `<path d="M${x-29} 8V79" stroke="#53606b" opacity="${i?1:0}"/>
        <path d="M${x} 32V61" stroke="#8fa9ae" stroke-width="2"/>
        ${lamp(on,x,29,20)}
        <rect x="${x-22}" y="58" width="44" height="26" rx="1" fill="#d4d7d1"/>
        <circle cx="${x-17}" cy="63" r="1.5" fill="#657077"/>
        <circle cx="${x+17}" cy="79" r="1.5" fill="#657077"/>
        ${label(x,79,2**i,22,'#0d161c')}`
    }).join(''))
  }

  function antennaPicture(clue) {
    const desc=clue.map((n,i)=>compass[i]+' '+(n+1)).join(', ')
    const mast=`<g transform="translate(114 56)" stroke="#508778" fill="none">
      <circle r="50" stroke-dasharray="1 3" stroke-width="6"/><circle r="43"/><circle r="32"/>
      <circle r="23" stroke="#c2ded3" stroke-dasharray="1 2" stroke-width="3"/>
      <path d="M-78-47H-56M56-47H78M-78 47H-56M56 47H78M-64-39H-52M52-39H64M-64 39H-52M52 39H64"/>
      <path d="M-74-37-52-15M74-37 52-15M-74 37-52 15M74 37 52 15" stroke="#457164"/>
      <path d="M-13 15H13M-8 15 0-13 8 15M-5 9 4 2M5 9-4 2" stroke="#bcead3" stroke-width="2"/>
      <path d="M-7-13q-4 4 0 8M-11-16q-7 7 0 14M7-13q4 4 0 8M11-16q7 7 0 14" stroke="#bcead3" stroke-width="1.5"/>
      <circle class="ts-lit" fill="#ffb122" stroke="#fff1ce" r="3" cy="-9"/>
    </g>`
    const positions = [[72,0],[143,39],[72,79],[1,39]]
    return svg(228,113,desc,mast+positions.map(([x,y],i)=>
      `<g data-level="${clue[i]}" transform="translate(${x} ${y})">
        <rect x="1" y="1" width="82" height="32" fill="#050d10" stroke="#63897e" rx="1"/>
        <path d="M25 5V29" stroke="#405651"/>
        ${label(14,24,compass[i][0],20,'#e3eee9')}
        ${repeat(4,j=>`<path d="M${30+13*j} 28v-${8+j*5}h10V28Z" fill="${j<=clue[i]?'#ffba29':'#2e3e42'}"/>
          <path d="M${30+13*j} ${20-5*j}h10" stroke="${j<=clue[i]?'#ffe9ae':'#485558'}" stroke-width="1.5"/>`)}</g>`).join(''))
  }

  // Byt bara plats mellan grannar i varje rad så att högst två linjer möts.
  // Efter fyra sorteringssteg slutar varje linje vid rätt numrerade uttag.
  function crossings(clue) {
    const row=ids(4),layers=[]
    for (let pass=0;pass<4;pass++) {
      let swapped=false
      for (let j=pass%2;j<3;j+=2) {
        const [left,right]=[row[j],row[j+1]]
        if (clue[left]<clue[right]) continue
        row[j]=right
        row[j+1]=left
        swapped=true
      }
      if (swapped) layers.push(row.slice())
    }
    return layers
  }
  function patchPicture(clue) {
    const desc=clue.map((n,i)=>letters[i]+' till '+(n+1)).join(', ')
    const colors=['#20c697','#f3a322','#f35353','#3499f1']
    const styles=['','3 5','10 4','12 4 2 4']
    const layers=crossings(clue)
    const step=66/layers.length
    const lines=clue.map((n,i)=>{
      let x=30+i*60,d='M'+x+' 22'
      layers.forEach((row,j)=>{
        const end=30+row.indexOf(i)*60,y=22+j*step
        d+=`C${x} ${y+step*.45},${end} ${y+step*.55},${end} ${y+step}`
        x=end
      })
      return `<g data-path="${n}" stroke-linecap="round" fill="none">
        <path d="${d}" stroke="#0f181b" stroke-width="11"/>
        <path d="${d}" stroke="${colors[i]}" stroke-width="7"/>
        <path d="${d}" stroke="#fff" opacity=".52" stroke-width="1.5" transform="translate(-1 -1)"/>
        ${i?`<path d="${d}" stroke="#191d20" stroke-width="2.4" stroke-dasharray="${styles[i]}"/>`:''}</g>`
    }).join('')
    const pins = repeat(4,i=>{
      const x=30+i*60
      return [14,96].map((y,j)=>`<g transform="translate(${x} ${y})">
        <path d="M-14-6-6-13H6L14-6V6L6 13H-6L-14 6Z" fill="url(#ts-bezel)" stroke="#0a1116"/>
        <circle r="11" fill="#e1e4dc" stroke="#141a20"/>
        ${label(0,7,j?i+1:letters[i],19,'#101c21')}</g>`).join('')
    })
    return svg(240,110,desc,lenses+lines+pins)
  }

  function stampPicture(clue) {
    const marks=['stjärna','måne','blixt','hjärta']
    const shapes=[
      'M0 -14L4 -5 14 -5 6 2 9 13 0 7 -9 13 -6 2 -14 -5 -4 -5Z',
      'M4 -13A14 14 0 1 0 12 7A12 12 0 0 1 4 -13',
      'M0 -14H11L3 -3H12L-7 14 -3 3H-12Z',
      'M0 -6C-11 -22 -23 -5 0 13C23 -5 11 -22 0 -6'
    ]
    const desc=clue.map((v,i)=>letters[i]+' '+(v>3?'fyrkant':'cirkel')+' med '+marks[v%4]).join(', ')
    return svg(240,84,desc,clue.map((v,i)=>{
      const x=30+i*60
      const edge=v>3?'<rect x="-22" y="-22" width="44" height="44"/>':'<circle r="22"/>'
      return `<g transform="translate(${x} 29)">
        <path d="M-30-28V54M-30 28H30" stroke="#585751" stroke-width=".8" opacity=".6"/>
        <path d="M-27-25h4m-2-2v4M23 25h4m-2-2v4" stroke="#32424a"/>
        <g data-stamp="${v}" transform="rotate(${[-2,3,-4,2][i]})" fill="#87241c">
          <g fill="none" stroke="#87241c" stroke-width="3">${edge}
            <g transform="scale(.84)" stroke-width="1.4">${edge}</g>
          </g>
          <path d="${shapes[v%4]}"/>
        </g>
        <path d="M-26-8H26M-20 1H26M-25 16H20M-7-22V24" stroke="#dedaca" stroke-width=".7" opacity=".45" stroke-dasharray="4 1 1 3"/>
        <path d="M-25 41h13m24 0h13" stroke="#283130" stroke-width="10" stroke-dasharray="2 1 1 3"/>
        ${label(0,48,letters[i],20,'#22211e')}</g>`
    }).join(''))
  }

  function echoPicture(clue) {
    return svg(240,86,'Ekon vid '+clue.join(', ')+' sekunder',scope+
      clue.map((t,i)=>{
        const x=40+i*80, h=26-i*6
        return `<g data-time="${t}">
          <path d="M${x} 4V50" stroke="#f1ca7e" stroke-dasharray="2 2"/>
          <path class="ts-trace" d="M${x-40} 35h12l3-1 4 2 3-1 5-6 7 15 6-${h+9} 6 ${h+9} 5-16 5 10 5-6 4 3h15"/>
          <path d="M${x-4} 3h8l-4 5Z" fill="#ffbc47"/>
          ${readout(x,76,71,t+' s',20,'#ffbf51')}</g>`
      }).join(''))
  }

  // Knapparna arbetar på utkastet. Endast låsknappen skickar svaret.
  const key=(id,content,aria='')=>`<button type="button" data-id="${id}"${aria?' aria-label="'+aria+'"':''}>${content}</button>`
  function keyboard(box,kind,content,label,send) {
    box.innerHTML=`<div class="ts-keys ts-${kind}">${content}</div>
      <button type="button" data-id="lock" class="primary">${label}</button>`
    const lock=box.querySelector('[data-id=lock]')
    lock.onclick=send
    const keys=box.querySelectorAll('.ts-keys button')
    keys.forEach(b=>b.addEventListener('click',()=>globalThis.SoffSound?.effect('tap')))
    return {lock,keys}
  }
  function toggle(box,t,answer,n,kind,draw,label) {
    const values=t.lastWrong?.slice()||ids(n).fill(0)
    const {keys}=keyboard(box,kind,repeat(n,i=>key('toggle'+i,'')),label,()=>answer(values.slice()))
    keys.forEach((b,i)=>{
      function render() {
        b.setAttribute('aria-pressed',!!values[i])
        b.setAttribute('aria-label',kind==='pulse'?'Puls '+(i+1)+' lång':'Relä '+letters[i])
        b.innerHTML=draw(values[i],i)
      }
      b.onclick=()=>{ values[i]=1-values[i]; render() }
      render()
    })
  }
  function pulseKeys(box,t,answer) {
    toggle(box,t,answer,4,'pulse',v=>'<i></i>'+(v?'Lång':'Kort'),'Sänd pulserna')
  }
  function relayKeys(box,t,answer) {
    toggle(box,t,answer,3,'relay',(v,i)=>`<i>${v?'✓':'–'}</i> ${letters[i]}`,'Lås reläerna')
  }
  function numberKeys(box,t,answer,second=false) {
    let value=t.lastWrong??7
    const steps=[-4,-1,1,4]
    const {keys}=keyboard(box,'count',key('back4','−4','Minska med fyra')+key('back1','−','Minska med ett')+
      '<output aria-live="polite"></output>'+key('next1','+','Öka med ett')+key('next4','+4','Öka med fyra'),
      second?'Lås tiden':'Lås summan',()=>answer(value))
    function render() {
      box.querySelector('output').textContent=value+(second?' s':'')
      keys.forEach((b,i)=>{ b.disabled=value+steps[i]<0||value+steps[i]>15 })
    }
    keys.forEach((b,i)=>b.onclick=()=>{ value+=steps[i]; render() })
    render()
  }
  function chooseOne(box,t,answer,kind,content,label) {
    let selected=null
    const {keys,lock}=keyboard(box,kind,repeat(4,i=>key('pick'+i,content(i))),label,()=>answer(selected))
    lock.disabled=true
    keys.forEach((b,i)=>{
      b.setAttribute('aria-pressed',false)
      b.onclick=()=>{
        selected=i
        keys.forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
        lock.disabled=false
      }
    })
  }
  function antennaKeys(box,t,answer) {
    chooseOne(box,t,answer,'antenna',i=>
      `<svg viewBox="0 0 32 32" aria-hidden="true"><path transform="rotate(${i*90} 16 16)" fill="currentColor"
        d="M16 1L28 30 16 24 4 30Z"/></svg>${compass[i]}`,'Rikta antennen')
  }
  function stampKeys(box,t,answer) {
    chooseOne(box,t,answer,'stamp',i=>'<span>'+letters[i]+'</span>','Välj stämpel')
  }
  function patchKeys(box,t,answer) {
    const requested=t.question.match(/\b[ABCD]\b/g)
    const selected=t.lastWrong?.slice()||[null,null]
    const rows=requested.map((from,i)=>`<b>${from}</b>`+
      repeat(4,j=>key('port'+i+j,j+1,from+' till '+(j+1)))).join('')
    const {keys,lock}=keyboard(box,'patch',rows,'Koppla ihop',()=>answer(selected.slice()))
    function render() {
      keys.forEach((b,i)=>b.setAttribute('aria-pressed',selected[Math.floor(i/4)]===i%4))
      lock.disabled=selected.includes(null)
    }
    keys.forEach((b,i)=>b.onclick=()=>{
      const row=Math.floor(i/4)
      selected[row]=i%4
      if (selected[1-row]===i%4) selected[1-row]=null
      render()
    })
    render()
  }

  return {pulse,relay,binary,antenna,patch,stamp,echo}
}
if(typeof module!=='undefined') module.exports=TickSignals
