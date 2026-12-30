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

  function instrument(id,info,deck,questions,result,valid,draw,mount) {
    return {
      ...info,valid,mount,
      deal(n) {
        const prompts = shuffle(questions)
        return shuffle(deck).slice(0,n).map((card,i)=>({
          clue:card.slice(),question:prompts[i%prompts.length]
        }))
      },
      solve(question,clue) {
        const index = questions.indexOf(question)
        if (index<0 || !Array.isArray(clue) || clue.length!==deck[0].length ||
            !deck.some(card=>card.every((value,i)=>value===clue[i]))) return -1
        return result(clue,index)
      },
      picture(clue) {
        return '<div class="tick-picture '+id+'">'+draw(clue.map(Number))+'</div>'
      }
    }
  }

  const pulse = instrument('pulse',{
    title:'Telegrafen',lead:'Läs upp längden på de fyra pulserna',
    help:'Läs pulserna från det håll som frågan anger och ställ varje tangent på kort eller lång.',
    hint:'Tryck för att växla längd'
  },bits(4).filter(row=>row[0]!==row[3]||row[1]!==row[2]),
    ['Hur går pulserna från vänster?','Hur går pulserna från höger?'],
    (row,i)=>i?row.slice().reverse():row.slice(),list(4,2),pulsePicture,pulseKeys)

  // Två lampor per relä. Låt ett relä ha båda tända, ett båda släckta och ett bara en tänd.
  const relays = bits(6).filter(row=>new Set(ids(3).map(i=>row[2*i]+row[2*i+1])).size===3)
  const relay = instrument('relay',{
    title:'Reläer',lead:'Jämför lamporna i varje par',
    help:'Läs av båda lamporna i varje par och slå på de reläer som uppfyller villkoret.',
    hint:'Tryck på alla som stämmer'
  },relays,['Vilka har båda lamporna tända?','Vilka har minst en tänd lampa?','Vilka har exakt en tänd lampa?'],
    (row,i)=>ids(3).map(j=>{
      const sum=row[j*2]+row[j*2+1]
      return Number([sum===2,sum>=1,sum===1][i])
    }),list(3,2),relayPicture,relayKeys)

  const binary = instrument('binary',{
    title:'Lampbanken',lead:'Summera värdena under rätt lampor',
    help:'Varje lampa har ett tal under sig som räknas med om lampan har rätt läge.',
    hint:'Addera talen under lamporna'
  },bits(4).filter(mixed),['Vad blir summan av de tända?','Vad blir summan av de släckta?'],
    (row,i)=>row.reduce((total,x,j)=>total+(x!==i?2**j:0),0),within(16),binaryPicture,numberKeys)

  const antenna = instrument('antenna',{
    title:'Pejlen',lead:'Jämför staplarna i de fyra väderstrecken',
    help:'Fler ljusa staplar betyder starkare signal, så jämför staplarna i alla fyra väderstreck.',
    hint:'Fler staplar ger starkare signal'
  },permutations,['Var är signalen starkast?','Var är signalen svagast?','Var är signalen näst starkast?'],
    (row,i)=>row.indexOf([3,0,2][i]),within(4),antennaPicture,antennaKeys)

  // Minst tre linjer byter plats, annars blir båda svaren ibland raka spår.
  const paths=permutations.filter(row=>row.filter((v,i)=>v===i).length<2)
  const patch = instrument('patch',{
    title:'Växeln',lead:'Följ två linjer från bokstav till nummer',
    help:'Följ linjerna för de två bokstäverna genom korsningarna och välj uttagen i frågans ordning.',
    hint:'Följ varje linje till sitt nummer'
  },paths,patchPairs.map(([a,b])=>'Vart går '+letters[a]+' och '+letters[b]+'?'),
    (row,i)=>patchPairs[i].map(j=>row[j]),choice=>list(2,4)(choice)&&choice[0]!==choice[1],patchPicture,patchKeys)

  // Två oberoende avvikelser. Kortets övriga stämplar hjälper gruppen att se mönstret.
  const seals = patchPairs.flatMap(([edge,motif])=>ids(4).map(base=>
    ids(4).map(i=>(base+(i===motif?1:0))%4+4*((base+(i===edge?1:0))%2))))
  const stamp = instrument('stamp',{
    title:'Stämplarna',lead:'Jämför ramarna och motiven var för sig',
    help:'Tre ramar är likadana och tre motiv är likadana, men en ram och ett motiv avviker.',
    hint:'Titta på en detalj i taget'
  },seals,['Vilken har en annan ram?','Vilken har ett annat motiv?'],
    (row,i)=>{
      const shapes=row.map(v=>i?v%4:Math.floor(v/4))
      return shapes.findIndex(v=>shapes.indexOf(v)===shapes.lastIndexOf(v))
    },within(4),stampPicture,stampKeys)

  const echo = instrument('echo',{
    title:'Ekolodet',lead:'Hitta tiden mellan ekona och följ takten',
    help:'Ekona kommer med jämna mellanrum, så använd tidsskillnaden för att ta ett steg framåt eller bakåt.',
    hint:'Ekona kommer i jämn takt'
  },moments,['Vid vilken sekund kommer nästa eko?','Vid vilken sekund kom ekot före de tre?'],
    ([a,b,c],i)=>i?a-(b-a):c+(b-a),within(16),echoPicture,numberKeys)

  // Bildkorten är självbärande. Samma information finns i text för skärmläsare.
  const svg = (w,h,label,art)=>`<svg role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}">${art}</svg>`
  const repeat = (n,render)=>ids(n).map(render).join('')
  const label = (x,y,text,size=18,color='currentColor')=>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="850">${text}</text>`
  const scope = `<path d="${repeat(15,i=>'M'+(8+16*i)+' 4v45')}M0 13H240M0 29H240M0 45H240"
    fill="none" stroke="#1b7369" stroke-opacity=".46"/>`
  function pulsePicture(clue) {
    const lengths = ['Kort','Lång']
    return svg(240,75,clue.map(bit=>lengths[bit]).join(', '),scope+clue.map((bit,i)=>{
      const x = 30+i*60, w=bit?38:12
      return `<g data-pulse="${bit}">
        <path class="ts-trace" d="M${x-30} 44H${x-w/2}V13h${w}V44H${x+30}"/>
        ${label(x,67,lengths[bit],16)}</g>`
    }).join(''))
  }

  function lamp(on,x,y,r) {
    const color=on?'#ffd27c':'#586265'
    return `<g data-lamp="${on}" transform="translate(${x} ${y})">
      <circle r="${r+3}" fill="#101214" stroke="#768584" stroke-width="1.5"/>
      <circle r="${r}" fill="${color}" class="${on?'ts-lit':''}"/>
      <path d="M${-r*.76} ${-r*.25} Q${-r*.5} ${-r} ${r*.32} ${-r*.72}"
        fill="none" stroke="white" opacity=".58" stroke-width="2.5" stroke-linecap="round"/>
      <g transform="scale(${r/15})" stroke-linecap="round">
        ${on?`<circle r="4" fill="#613503"/><path stroke="#613503" stroke-width="2.1"
          d="M7 0h3M-7 0h-3M0 7v3M0 -7v-3M5 5l2 2M5 -5l2 -2M-5 5l-2 2M-5 -5l-2 -2"/>`:
          '<path d="M-6 0H6" stroke="#e0eae7" stroke-width="3"/>'}
      </g></g>`
  }
  function relayPicture(clue) {
    const desc = ids(3).map(i=>letters[i]+' '+clue.slice(i*2,i*2+2).map(x=>x?'tänd':'släckt').join(' och ')).join(', ')
    return svg(240,76,desc,repeat(3,i=>{
      const x=40+i*80
      return `<rect x="${x-37}" y="2" width="74" height="72" rx="8" fill="#262b2c" stroke="#71918b"/>
        <path d="M${x-17} 23V45h34V23M${x} 45v5" stroke="#d19b54" stroke-width="2" fill="none"/>
        ${lamp(clue[i*2],x-17,23,12)}${lamp(clue[i*2+1],x+17,23,12)}
        ${label(x,68,letters[i],21,'#fff4df')}`
    }))
  }
  function binaryPicture(clue) {
    const desc = clue.map((on,i)=>(2**i)+(on?' tänd':' släckt')).join(', ')
    return svg(240,86,desc,clue.map((on,i)=>{
      const x=30+i*60
      return `<path d="M${x} 32V62" stroke="#c8aa7b" stroke-width="4"/>
        ${lamp(on,x,29,20)}
        <rect x="${x-20}" y="58" width="40" height="26" rx="4" fill="#efe2c4"/>
        ${label(x,79,2**i,22,'#1b2b30')}`
    }).join(''))
  }

  function antennaPicture(clue) {
    const desc=clue.map((n,i)=>compass[i]+' '+(n+1)).join(', ')
    const mast=`<g fill="none" stroke="#89edd8" stroke-linecap="round" stroke-width="3">
      <path d="M100 78H128M105 78L114 40 123 78M108 68L118 60M120 68L110 60"/>
      <path d="M103 32q-10 9 0 18M96 26q-15 15 0 30M125 32q10 9 0 18M132 26q15 15 0 30"/>
      <circle class="ts-lit" fill="#ffb455" stroke="#ffe0a2" r="4" cx="114" cy="41"/></g>`
    const positions = [[72,0],[143,39],[72,79],[1,39]]
    return svg(228,113,desc,mast+positions.map(([x,y],i)=>
      `<g data-level="${clue[i]}" transform="translate(${x} ${y})">
        <rect x="1" y="1" width="82" height="32" fill="#132227" stroke="#517b7c" rx="6"/>
        ${label(15,24,compass[i][0],20,'#fff4df')}
        ${repeat(4,j=>`<rect x="${29+13*j}" y="${20-5*j}" width="10" height="${8+j*5}" rx="2"
          fill="${j<=clue[i]?'#ffc565':'#3e4a4e'}"/>`)}</g>`).join(''))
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
    const colors=['#8af5df','#ffbc62','#ff90a4','#abd2ff']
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
        <path d="${d}" stroke="#0f181b" stroke-width="10"/>
        <path d="${d}" stroke="${colors[i]}" stroke-width="6"/>
        ${i?`<path d="${d}" stroke="#332112" stroke-width="2.2" stroke-dasharray="${styles[i]}"/>`:''}</g>`
    }).join('')
    const pins = repeat(4,i=>{
      const x=30+i*60
      return [14,96].map((y,j)=>`<circle cx="${x}" cy="${y}" r="12" stroke="#445659" stroke-width="3" fill="#f3e8cd"/>
        ${label(x,y+7,j?i+1:letters[i],19,'#101c21')}`).join('')
    })
    return svg(240,110,desc,lines+pins)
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
    return svg(240,78,desc,clue.map((v,i)=>{
      const x=30+i*60
      return `<g data-stamp="${v}" transform="translate(${x} 29) rotate(${[-3,4,-2,3][i]})" fill="#9b3226">
        <g fill="none" stroke="#9b3226" stroke-width="3">
          ${v>3?'<rect x="-21" y="-21" width="42" height="42"/>':'<circle r="22"/>'}</g>
        <path d="${shapes[v%4]}"/></g>${label(x,73,letters[i],18,'#492823')}`
    }).join(''))
  }

  function echoPicture(clue) {
    return svg(240,80,'Ekon vid '+clue.join(', ')+' sekunder',scope+
      clue.map((t,i)=>{
        const x=40+i*80, h=30-i*6
        return `<g data-time="${t}">
          <path class="ts-trace" d="M${x-40} 35h24l5 -7 5 16 6 -${h+9} 6 ${h+9} 5 -16 5 7h24"/>
          ${label(x,71,t+' s',20,'#ffcb7c')}</g>`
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
  function numberKeys(box,t,answer) {
    let value=t.lastWrong??7
    const second=t.question.includes('sekund')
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
    const requested=t.question.match(/[ABCD]/g)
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
