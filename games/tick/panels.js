const TickPanels = (() => {
  // Samma bild används på ledtråden och på knappen. Inga delade SVG-id:n.
  const symbols = [
    ['Saturnus', `
      <g transform="rotate(-24 50 50)">
        <ellipse cx="50" cy="50" rx="46" ry="12" stroke="#ff8149" stroke-width="8"/>
        <circle cx="50" cy="50" r="32" fill="#249fba" stroke="#151634" stroke-width="4"/>
        <path d="M18 50a32 32 0 0 1 61-14Q75 72 24 68A32 32 0 0 1 18 50" fill="#5ff4d2"/>
        <path d="M30 33q9-10 23-8" stroke="#fff9df" stroke-width="6"/>
        <path d="M21 62Q50 72 79 62" stroke="#151634" stroke-width="8"/>
        <path d="M4 50a46 12 0 0 0 92 0" stroke="#ff8149" stroke-width="8"/>
        <path d="M4 48a46 12 0 0 0 92 0" stroke="#ffdf58" stroke-width="5"/>
        <path d="M11 54q8 4 22 5" stroke="#fff9df" stroke-width="3"/>
      </g>`],
    ['Blixt', `
      <path d="M64 6 14 57l4 6 24 1-8 29 6 4 46-53-4-7-25 1Z" fill="#ff8149" stroke="#ff8149" stroke-width="4"/>
      <path d="M63 6 15 56h32L35 91l46-53H52Z" fill="#ffdf58" stroke="#ffdf58" stroke-width="5"/>
      <path d="M25 51 54 21 32 51ZM52 41h24L63 47Z" fill="#fff9df"/>
      <path d="m17 24 7 6m54 36 7 5" stroke="#ffdf58" stroke-width="5"/>`],
    ['Månskära', `
      <path d="M56 9a41 41 0 1 0 34 58Q41 76 56 9" fill="#5ff4d2" stroke="#5ff4d2" stroke-width="4"/>
      <path d="M56 9a41 41 0 0 0-44 48Q26 94 77 80L90 67A37 37 0 0 1 56 9" fill="#fff9df" stroke="#fff9df" stroke-width="4"/>
      <path d="M75 11q2 13 13 14-11 2-13 14-2-12-13-14 11-1 13-14" fill="#ffdf58"/>
      <circle cx="66" cy="49" r="4" fill="#ff8149"/>
      <circle cx="29" cy="51" r="6" fill="#bbf5d6"/>
      <circle cx="36" cy="65" r="3" fill="#bbf5d6"/>`],
    ['Stjärna', `
      <path d="m50 10 14 27 30 5-22 22 5 28-27-13-27 13 5-28L6 42l30-5Z" fill="#ff8149" stroke="#ff8149" stroke-width="5"/>
      <path d="m50 6 14 27 30 5-22 22 5 27-27-13-27 13 5-27L6 38l30-5Z" fill="#ffdf58" stroke="#ffdf58" stroke-width="5"/>
      <path d="m50 7-14 26 14 17ZM8 39l42 11-22 10Zm69 47L50 50l22 10Zm-54 0 27-36v24Zm69-47L50 50l14-17Z" fill="#ffad39"/>
      <path d="M22 39l17-3 10-19" stroke="#fff9df" stroke-width="5"/>`]
  ]

  const ticks = Array.from({length:16}, (_,i) =>
    `<path transform="rotate(${i*22.5} 50 50)" d="M50 12v${i%4?4:8}" stroke-width="${i%4?2:5}"/>`
  ).join('')

  function gauge(direction) {
    return `
      <circle cx="50" cy="50" r="45" fill="#171930" stroke="#656782" stroke-width="6"/>
      <path d="M6 50a44 44 0 0 1 88 0" stroke="#c6c8da" stroke-width="4"/>
      <g stroke="#fff9df">${ticks}</g>
      <g transform="rotate(${90*direction} 50 50)">
        <path d="M50 16 31 40h12v17h14V40h12Z" stroke="#171930" stroke-width="5" fill="#5ff4d2" paint-order="stroke"/>
        <path d="M50 16 31 40l19-7Z" fill="#fff9df"/>
      </g>
      <circle cx="50" cy="50" r="10" stroke="#171930" stroke-width="3" fill="#ff8149"/>
      <circle cx="48" cy="48" r="3" fill="#fff9df"/>`
  }

  function lamps(lit) {
    // Fast läsordning så att även reflexerna alltid kommer från samma håll.
    return Array.from({length:4}, (_,i) => `
      <g transform="translate(${27+i%2*46} ${i<2?27:73})">
        <circle r="19" fill="#171930" stroke="#656782" stroke-width="3"/>
        ${lit.includes(i) ? `
          <circle r="16" fill="#5ff4d2" stroke="#cfffe7" stroke-width="2"/>
          <path d="M-10-2q2-7 9-8" stroke="#fff9df" stroke-width="5"/>
          <path d="M3 11q6-2 8-7" stroke="#269fa6" stroke-width="3"/>` : `
          <path d="M-6-6 6 6M-6 6 6-6" stroke="#656782" stroke-width="4"/>`}
      </g>`).join('')
  }

  const panels = [
    symbols,
    ['Upp','Höger','Ner','Vänster'].map((name,i) => [name,gauge(i)]),
    [['Övre raden',lamps([0,1])], ['Höger kolumn',lamps([1,3])],
      ['Nedre raden',lamps([2,3])], ['Vänster kolumn',lamps([0,2])]]
  ]
  return {
    name: (stage,index) => panels[stage][index][0],
    art: (stage,index) => `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">${panels[stage][index][1]}</svg>`
  }
})()
