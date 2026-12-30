const TickPanels = (() => {
  const directions = ['Upp','Höger','Ner','Vänster']
  const positions = ['Uppe till vänster','Uppe till höger','Nere till vänster','Nere till höger']
  const letters = ['A','B','C','D']

  // Den övre bilden hör till en annan spelares fråga. Märkena har även namn
  // och varje placering går att läsa upp utan att tolka färg eller form.
  function picture(stage,clue) {
    const layout = ['timers','radar','twins'][stage]
    const tiles = clue.map((value,i)=>{
      const label = [letters,directions,positions][stage][i]
      const mark = stage===0 ? letters[i] : value
      const caption = stage===0 ? '00:'+String(value).padStart(2,'0') : value
      return `<div class="tick-target"><span class="tick-sr">${label} </span>${TickMini.bomb(mark)}<b>${esc(caption)}</b></div>`
    }).join('')
    return `<div class="tick-picture ${layout}">${tiles}</div>`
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

  return {picture,gauge,directions,positions,letters}
})()
