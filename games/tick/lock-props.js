// Endast gemensamma ledtrådar. Siffrorna på spelarnas kort behövs inte här.
const TickProps=(()=>{
  const names={
    holes:'Hålplåten',date:'Datumstämpeln',dials:'Mätarna',clock:'Vägguret',
    tracks:'Spårtavlan',disc:'Sifferskivan',lamps:'Signallamporna'
  }
  const two=n=>String(n).padStart(2,'0')
  const each=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
  const face=(type,label,drawing)=>`<svg viewBox="${type==='rails'?'0 0 320 152':'84 0 152 152'}" class="lock-face lock-${type}" role="img" aria-label="${label}">
    <g font-family="Soff Siffror,monospace" font-weight="900" text-anchor="middle" fill="#211e1a">${drawing}</g></svg>`

  function clock({hour,minute}){
    const ticks=each(60,i=>`<path transform="rotate(${6*i})" d="M0 -66V${i%5?-62:-59}" stroke="#3b372d" stroke-width="${i%5?1:3.5}"/>`)
    const numbers=each(12,i=>`<text transform="rotate(${30*i}) translate(0 -49) rotate(${-30*i})" y="6" font-size="19">${i||12}</text>`)
    return face('clock','Stannat på '+hour+'.'+two(minute),`
      <g transform="translate(160 76)">
        <circle r="74" fill="#776a58" stroke="#ada38e" stroke-width="2"/>
        <circle r="70" fill="#ebe1c3" stroke="#332c24" stroke-width="4"/>
        ${ticks}${numbers}
        <path transform="rotate(${30*hour+minute/2})" d="M-5 10V-27L0 -39L5 -27V10Z"/>
        <path transform="rotate(${6*minute})" fill="#a02a17" d="M-3 13V-48L0 -62L3 -48V13Z"/>
        <circle r="6"/><circle r="3" fill="#caa36c"/>
      </g>`)
  }

  function disc({disc}){
    const digits=disc.map((n,i)=>`<g transform="rotate(${i*36})">
      <path d="M-14 -64H14L10 -35H-10Z" fill="#eddbb6" stroke="#504534" stroke-width="2"/>
      <text transform="translate(0 -50) rotate(${-i*36})" y="8" font-size="23">${n}</text>
      <path d="M10 -31L20 -61" stroke="#181411" stroke-width="2"/>
    </g>`).join('')
    return face('disc','Pilen pekar på '+disc[0]+'. Medurs från pilen, '+disc.join(', '),`
      <g transform="translate(160 76)">
        <circle r="70" fill="#504534" stroke="#15110f" stroke-width="4"/>
        <circle r="67" fill="#a98f66" stroke="#e6c287" stroke-width="2"/>
        ${digits}
        <circle r="32" fill="#35312e" stroke="#ddb879" stroke-width="2"/>
        <circle r="26" fill="#1e1c19" stroke="#0f0d0a" stroke-width="3"/>
        <circle r="13" fill="#998674" stroke="#665a4d" stroke-width="3"/>
        <path d="M-9 5L9 -5" stroke="#27221e" stroke-width="4"/>
        <path d="M-13 -75H13L0 -60Z" fill="#f95329" stroke="#520f04" stroke-width="2"/>
      </g>`)
  }

  function tracks({routes,ends}){
    const y=i=>22+36*i
    const colors=['#ffce61','#a8f3ed','#ff8357','#efe8d6']
    const traces=routes.map((target,i)=>{
      const d=`M40 ${y(i)}H72C141 ${y(i)} 179 ${y(target)} 248 ${y(target)}H279`
      return `<path d="${d}" stroke="#101214" stroke-width="15"/>
        <path d="${d}" stroke="${colors[i]}" stroke-width="8"/>
        <path d="${d}" stroke="#ffffff85" stroke-width="2" transform="translate(0 -2)"/>`
    }).join('')
    const endsAndPins=ends.map((digit,i)=>`<g transform="translate(0 ${y(i)})">
      <circle cx="45" r="7" stroke="#332d21" stroke-width="3" fill="${colors[i]}"/>
      <rect x="276" y="-16" width="36" height="32" rx="3" fill="#f4e3b9" stroke="#181613" stroke-width="2"/>
      <text x="294" y="10" font-size="30">${digit}</text>
    </g>`).join('')
    const marks=TickGame.marks.map(m=>TickMini.symbol(m)).join('')
    const description=routes.map((to,i)=>TickGame.marks[i]+' leder till '+ends[to]).join(', ')
    return `<span class="lock-tracks">${face('rails',description,traces+endsAndPins)}<span>${marks}</span></span>`
  }
  function lamps({lamps}){
    // Position och löpnummer går att läsa även utan färg eller animation.
    const order=lamps.map(i=>TickGame.marks[i]).join(', ')
    const caps=TickGame.marks.map((mark,i)=>{
      const position=lamps.indexOf(i)+1
      return `<span class="lock-lamp" style="--step:${position}">
        ${TickMini.symbol(mark)}
        <i>${position||''}</i>
      </span>`
    }).join('')
    return `<span class="lock-lamps" role="img" aria-label="Lamporna tänds i ordningen ${order}">${caps}</span>`
  }

  function render(type,v){
    if(type==='clock')return clock(v)
    if(type==='tracks')return tracks(v)
    if(type==='disc')return disc(v)
    if(type==='lamps')return lamps(v)
    let face
    if(type==='date'){
      face=`<span class="lock-date"><span>DAG<b>${two(v.day)}</b></span><span>MÅNAD<b>${two(v.month)}</b></span></span>`
    }else if(type==='holes'){
      const row=(n,tag)=>Array.from({length:n},()=>'<'+tag+'></'+tag+'>').join('')
      face=`<span class="lock-brass"><span>${row(v.holes,'i')}</span><span>${row(v.lines,'b')}</span></span>`
    }else if(type==='dials'){
      // Varje siffra hamnar precis framför motsvarande skalstreck.
      const gauge=(value,side)=>`<svg viewBox="0 0 120 98" role="img" aria-label="${side} mätare, visar ${value}">
        <path d="M4 91V57A56 53 0 0 1 116 57V91Z" fill="#dbd0af" stroke="#958d7e" stroke-width="4"/>
        <g transform="translate(60 76)" fill="#2b261f">
          <path d="M-37 -21 A42 42 0 0 1 37 -21" fill="none" stroke="#715e48" stroke-width="2"/>
          ${[0,1,2,3,4].map(k=>{
            const angle=(k-2)*29
            return `<g transform="rotate(${angle})"><path d="M-2 -42H2V-36H-2Z"/>
              <text transform="translate(0 -56) rotate(${-angle})" y="7" text-anchor="middle" font-family="Soff Siffror,monospace" font-size="21" font-weight="900">${k}</text></g>`
          }).join('')}
          <path transform="rotate(${(value-2)*29})" d="M-4 9L-2 -39L0 -47L2 -39L4 9Z" fill="#b12814" stroke="#722819"/>
          <circle r="7"/><circle r="3" fill="#a39781"/>
        </g></svg>`
      face=`<span class="lock-meters">${gauge(v.left,'Vänster')}${gauge(v.right,'Höger')}</span>`
    }
    return face
  }
  return {names,render}
})()
