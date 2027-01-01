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
        `<div class="tick-target"><span>${i+1}</span><b data-bit="${value}">
          <svg aria-hidden="true" viewBox="0 0 30 36" fill="currentColor">
            <path transform="rotate(${value?0:180} 15 18)" d="M1 17L15 1L29 17H20V25H10V17ZM10 27H20V31H10ZM10 33H20V35H10Z"/>
          </svg>${value?'Upp':'Ner'}</b></div>`).join('')+'</div>'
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

  // Kontakterna sitter på samma punkter som tryckytorna i den undre bilden.
  const sockets = Array.from({length:9},(_,i)=>[i%3*50+25,Math.floor(i/3)*50+25])
  function path(points,labels=false) {
    const wire = points.map(i=>sockets[i].join(',')).join(' ')
    const cable = points.length<2?'':`<g fill="none" stroke-linejoin="round">
      <polyline points="${wire}" transform="translate(2 3)" stroke="#05090b" stroke-width="14"/>
      <polyline points="${wire}" stroke="#13695b" stroke-width="12"/>
      <polyline points="${wire}" stroke="#63eac2" stroke-width="8"/>
      <polyline points="${wire}" transform="translate(-1 -1)" stroke="#dbfff6" stroke-width="2"/>
    </g>`
    return `<svg viewBox="0 0 150 150" role="img" aria-label="Spår ${points.map(i=>i+1).join(', ')}">
      <path d="M1 1H149V149H1Z" fill="#141e23" stroke="#718186" stroke-width="2"/>
      <path d="M4 50H146M4 100H146M50 4V146M100 4V146" stroke="#597077" stroke-dasharray="4 5"/>
      <path d="M5 13V5H13M137 5H145V13M145 137V145H137M13 145H5V137" stroke="#cdd4d2" fill="none" stroke-width="3"/>
      ${cable}
      ${sockets.map(([x,y],i)=>{
        const order=points.indexOf(i)
        const endpoint=labels && (order===0||order===points.length-1)
        if(endpoint) return `<g transform="translate(${x} ${y})">
          <path d="M-19 -18H12L19 -11V18H-19Z" fill="#efeee2" stroke="#0a0c0d" stroke-width="3"/>
          <path d="M-17 13V16H-5" fill="none" stroke="#d13824" stroke-width="3"/>
          <text y="9" font-size="26" font-weight="900" font-family="Soff Siffror,monospace" fill="#071013" text-anchor="middle">${order?'B':'A'}</text>
        </g>`
        return `<g transform="translate(${x} ${y})">
          <circle r="15" stroke="#080f11" stroke-width="3" fill="${order<0?'#687377':'#177269'}"/>
          <path d="M-13 0A13 13 0 0 1 13 0" fill="none" stroke="${order<0?'#bbc5c1':'#c6fff0'}" stroke-width="2"/>
          ${order<0?'<circle r="8" fill="#060b0e"/><path d="M-6 7Q0 11 6 7" stroke="#b2b7ae" stroke-width="2" fill="none"/>':
            '<circle r="11" fill="#afffe4"/>'}
        </g>`
      }).join('')}
    </svg>`
  }

  const ticks = Array.from({length:40}, (_,i) =>
    `<path transform="rotate(${i*9} 50 50)" d="M50 8v${i%5?3:i%10?5:9}" stroke-width="${i%5?1.2:i%10?2:4}"/>`
  ).join('')

  // Radarsiktet har en fast gradering medan pilen roterar runt navet.
  function gauge(direction) {
    return `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="48" stroke="#0a0f12" stroke-width="3" fill="#657176"/>
      <path d="M3 50A47 47 0 0 1 97 50" stroke="#cfd8d9" stroke-width="2"/>
      <circle cx="50" cy="50" r="44" fill="#0c1a20" stroke="#05090a" stroke-width="2"/>
      <g stroke="#cfdedb">${ticks}</g>
      <g stroke="#4c8383" stroke-width=".9">
        <circle cx="50" cy="50" r="33"/>
        <circle cx="50" cy="50" r="18" stroke-dasharray="2 2"/>
        <path d="M20 50H80M50 20V80M28 28L72 72M72 28L28 72"/>
      </g>
      <path d="M9 49Q13 11 48 9L63 12Z" fill="#b9ecea" opacity=".09"/>
      <g transform="rotate(${90*direction} 50 50)">
        <path d="M50 11L31 42L44 37V68H56V37L69 42Z" stroke="#0a161c" stroke-width="3" stroke-linejoin="bevel" fill="#77ffd4"/>
        <path d="M50 12V34L33 41Z" fill="#ecfff7"/>
        <path d="M45 55H55V69H45Z" fill="#fa593a"/>
      </g>
      <circle cx="50" cy="50" r="8" stroke="#10171b" stroke-width="2" fill="#becbc8"/>
      <path d="M46 54L54 46" stroke="#283339" stroke-width="3"/>
    </svg>`
  }

  return {picture,gauge,path,directions,positions,letters}
})()
