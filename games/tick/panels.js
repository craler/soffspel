const TickPanels = (() => {
  const directions = ['Upp','Höger','Ner','Vänster']
  const positions = ['Uppe till vänster','Uppe till höger','Nere till vänster','Nere till höger']
  const letters = ['A','B','C','D','E','F','G','H']

  // Den övre bilden hör till en annan spelares fråga. Märkena har även namn
  // och varje placering går att läsa upp utan att tolka färg eller form.
  function picture(module,clue) {
    if (TickGame.kits[module]) return TickGame.kits[module].picture(clue)
    if (['pressure','gears','fuses'].includes(module)) return TickInstruments.picture(module,clue)
    if (module==='punch') return '<div class="tick-picture punch">'+
      Array.from({length:9},(_,i)=>clue.includes(i)?'<b>'+(i+1)+'</b>':'<i></i>').join('')+'</div>'
    if (module==='radio') return picture('safe',clue)
    if (module==='route') return `<div class="tick-picture route">${path(clue,true)}</div>`
    if (module==='wires') {
      return `<div class="tick-picture wires" style="--cells:${clue.length>4?Math.ceil(clue.length/2):clue.length}">`+
        clue.map((mark,i)=>`<div class="tick-target"><span>${letters[i]}</span>${TickMini.symbol(mark)}<b>${esc(mark)}</b></div>`).join('')+'</div>'
    }
    if (module==='switches') {
      return '<div class="tick-picture switches">'+clue.map((value,i)=>
        `<div class="tick-target"><span>${i+1}</span><b data-bit="${value}">${value?'↑':'↓'} ${value?'Upp':'Ner'}</b></div>`).join('')+'</div>'
    }
    const layout = module==='pairs'?'twins':module
    const tiles = clue.map((value,i)=>{
      const label = ({timers:letters,radar:directions,pairs:positions,safe:TickGame.marks})[module]?.[i]
      if (module==='safe') return `<div class="tick-target">${TickMini.symbol(label)}<small>${label}</small><b>${esc(value)}</b></div>`
      if (module==='signal') return `<div class="tick-target" style="--n:${i}"><span>${i+1}</span>${TickMini.symbol(value)}<b>${esc(value)}</b></div>`
      const mark = module==='timers' ? letters[i] : value
      const caption = module==='timers' ? '00:'+String(value).padStart(2,'0') : value
      return `<div class="tick-target"><span class="tick-sr">${label} </span>${TickMini.bomb(mark)}<b>${esc(caption)}</b></div>`
    }).join('')
    return `<div class="tick-picture ${layout}">${tiles}</div>`
  }

  function path(points,labels=false) {
    const xy=i=>[i%3*50+25,Math.floor(i/3)*50+25]
    return `<svg viewBox="0 0 150 150" role="img" aria-label="Spår ${points.map(i=>i+1).join(', ')}">
      <polyline points="${points.map(i=>xy(i).join(',')).join(' ')}" fill="none" stroke="#77e9db" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      ${Array.from({length:9},(_,i)=>{
        const [x,y]=xy(i), order=points.indexOf(i)
        const endpoint=labels && (order===0||order===points.length-1)
        return `<circle cx="${x}" cy="${y}" r="${endpoint?17:10}" fill="${endpoint?'#ffbf6a':order<0?'#142029':'#caffee'}" stroke="${order<0?'#857e73':'#17232a'}" stroke-width="3"/>`+
          (endpoint?`<text x="${x}" y="${y+7}" font-size="21" font-weight="850" fill="#121619" text-anchor="middle">${order?'B':'A'}</text>`:'')
      }).join('')}
    </svg>`
  }

  const ticks = Array.from({length:16}, (_,i) =>
    `<path transform="rotate(${i*22.5} 50 50)" d="M50 12v${i%4?4:8}" stroke-width="${i%4?2:5}"/>`
  ).join('')

  function gauge(direction) {
    return `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="50" cy="50" r="45" fill="#13191c" stroke="#8d8377" stroke-width="6"/>
      <path d="M6 50a44 44 0 0 1 88 0" stroke="#ffdea5" stroke-width="4"/>
      <g stroke="#fff9df">${ticks}</g>
      <g transform="rotate(${90*direction} 50 50)">
        <path d="M50 16 31 40h12v17h14V40h12Z" stroke="#13191c" stroke-width="5" fill="#5ff4d2" paint-order="stroke"/>
        <path d="M50 16 31 40l19-7Z" fill="#fff9df"/>
      </g>
      <circle cx="50" cy="50" r="10" stroke="#13191c" stroke-width="3" fill="#ff8149"/>
      <circle cx="48" cy="48" r="3" fill="#fff9df"/></svg>`
  }

  return {picture,gauge,path,directions,positions,letters}
})()
