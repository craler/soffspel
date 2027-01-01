// Ritstafettens figurer och symboler. Inga externa bilder eller typsnitt.
const Art = (() => {
  const paths = {
    arrow:'M4 12h16m-7-7 7 7-7 7',
    back:'M20 12H4m7-7-7 7 7 7',
    exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
    x:'M6 6l12 12M6 18 18 6',
    tick:'M4 12l5 5L20 6',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.4 9a2.7 2.7 0 0 1 5.3.6c0 2.2-2.7 1.8-2.7 4M12 17v.1',
    tv:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM8 21h8m-4-3v3',
    expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    shrink:'M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6',
    group:'M15 20v-1a6 6 0 0 0-12 0v1M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM16 4q6 3 0 6m1 4q5 1 5 6',
    phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2Zm3 17h2',
    pencil:'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Zm10-9 5 5M4 15l5 5',
    undo:'M9 4 3 10l6 6M4 10h10q7 0 7 9',
    redo:'M15 4l6 6-6 6m5-6H10q-7 0-7 9',
    fill:'M3 11 11 3l8 8-8 8q-1 1-2 0l-6-6q-1-1 0-2Zm.5 0H19M5 2l6 6m8 7q-4 5 0 6 4-1 0-6Z',
    play:'M6 3l14 9-14 9Z',
    pause:'M6 4h3v16H6ZM15 4h3v16h-3Z',
    zoom:'M16 16l5 5M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0ZM7 10h6m-3-3v6',
    erase:'M12 4q2-2 4 0l5 5q1 1 0 2L12 21H8l-5-5q-1-1 0-2Zm-5 6 9 8m-4 3h9',
    clear:'M3.5 6h17M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4 .3 7m3.7-7-.3 7',
    wait:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
    wifi:'M4 9q8-7 16 0M7 13q5-4 10 0m-7 4q2-1.6 4 0M12 20v.1M3 3l18 18',
    cards:'M8 5h12v16H8zM4 17V2h12'
  }
  // Massiva skär i samma stil som pilen på bildkorten. Den smala linjen
  // finns kvar i samma knapp när värden växlar till TICK!
  const blocks = {
    arrow:'M.9 12Q8 9.2 15.8 9.8L11 4.5 13.5 3 23.7 11 13.3 21.3 10.3 19.8 15 13.5Q6 13.3 1.8 15Z',
    back:'M23 11Q16.5 9.3 8.3 10L13 4.9 10.4 3.2 .4 12l10.5 9.4 2.9-2.1-5.3-5.6q8-1 13.8 1.6Z',
    x:'M2.6 5.2 6 1.7 12.2 9l7-6.1 2.5 2.7-6.5 6.3L22 19l-3.1 3.2-7.3-7.1L5.1 22l-3-3.1L9 12Z',
    tick:'M1.5 12.4 4.2 10l5.2 4.6L20.4 2l2.2 2.6Q16 14.5 9.8 21.4Z',
    tv:'M2.1 3.4 21.7 3q1.6.3 1.4 3l-.2 10.1q-.1 2-1.6 2.1l-7.5.2.4 1.8 4 .3-.6 2.4L5 22.6l.3-2.5 4.5-.2.2-1.4-7.8-.1Q.6 18 .8 15L1 5Z M4 6.5l.3 9 15.6-.4.1-9.2Z',
    group:'M1 21q0-8.5 7.8-8.2 7.3.2 7.5 8.1L16 22l-14-.1ZM4.3 7q.4-5.4 5-5t4.4 5.5q-.7 4.9-5.1 4.3T4.3 7ZM14 13Q23 11 23 21l-5 .3Q18 15 14 13Zm.3-9.1q5.7-1 6 3.4t-5.8 4q2-3.5-.2-7.4Z',
    phone:'M6 1.6 17 1q2 .2 2.2 2.2L20 21q-.1 2-2 2l-11 .2q-2-.2-2-2.5L4 4q0-2 2-2.4ZM7 5l.7 12.6 9.6-.4-.7-12.6Zm4 15a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0Z',
    pencil:'M1 22.7l1.5-7.9L17 1q1.6-1.2 3.8 1L23 4.7q.7 1.4-1.4 3.1L8.7 21.4ZM3.8 19.2l3.8-.6-2.9-2.9ZM6 13.7l1.7 1.5 8.5-8.5-1.5-1.4ZM17 4l3.6 3.2.6-.9-3.4-3.2Z',
    undo:'M1 10.1 11 .7l-.2 5.8Q23 5.4 23 20.8 19.4 10.5 10 11.6l.2 6.9Z',
    redo:'M23.4 10.6 13.1.9l.3 6C5.7 5 .4 12 .8 21.9q5-11.4 13-9.7l-.3 6.1Z',
    erase:'M1.5 14.5 13.5 2.1Q15 .4 17.4 3L22 7q1.5 1.4-.6 3.7l-8 8.8 8.9-.1-.4 2.8-14.9-.3-5.4-5.2ZM5 15.5l4.3 4 4.4-5L9 10.8Z',
    fill:'M1.1 11.6 6 6.4 3.8 2.5 5.7.7l2.6 3.5L11 1.6l10.3 9.7-9.9 10.2Q10 22.9 8.3 21ZM5.3 11l11-.5-5.4-5-1.2 1.3 1.3 1.8-1.5 1.1L7.8 8Zm14.9 4.6q6.3 7-.2 7.1-4.9-.2.2-7.1Z',
    clear:'M5 8.8l14.8-.5-1.5 14.4-11.7-.5ZM8.1 11l1 9h1.7l-.6-9ZM14 11l-.2 9h1.7l.5-9ZM3 4l5.6-.1L9 1.4l6.6-.3.5 2.6 5-.2.2 3-18.7.7Z',
    cards:'M6.5 4.5 21 3.8 22 21l-15 .5ZM2 2.8l2.7-.4.5 15.1-3 .4Zm7.4 5.1.3 10.6 9-.4-.5-10.9Z',
    play:'M4.6 1.8Q15.7 6.8 22 12.6L5 22.7Z',
    pause:'M5.2 3 10 2.5 9.8 21l-5 .4ZM14.8 3.5l4.8-.4.4 17.2-5.2.5Z',
    zoom:'M2 9.9A8 8 0 1 1 17 14l6.2 6.2-3 3.1-6.6-6.7A8 8 0 0 1 2 9.9ZM5 10a5.2 5.2 0 1 0 10.4 0A5.2 5.2 0 1 0 5 10ZM6.5 9h2.6V6.4h2.2V9h2.6v2h-2.6v2.7H9.2V11H6.5Z'
  }
  const icon = id => {
    const cut=blocks[id]
    const line=`<path d="${paths[id]}"${cut?' class="tick-emblem" display="none"':''}/>`
    const block=cut?`<path class="paper-emblem" d="${cut}" fill="currentColor" fill-rule="evenodd" stroke="none"/>`:''
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${line+block}</svg>`
  }

  const variant = (original,id) => typeof TickIdentity==='undefined' ? original : TickIdentity.variant(original,id)
  const sofa = `
    <path d="M11 31v7m33-7v7M8 21 9 10Q9 4 16 4l23-1q8 0 8 8l1 10"/>
    <path d="M4 26q-5-12 4-12 7 0 7 9l26-1q0-8 7-8 9 0 4 12v4q0 4-5 4L9 35q-5 0-5-4Z" fill="#18ac9f"/>
    <path d="M21 11v1m14-1v1m-10 3q3 3 6 0" fill="none"/>`
  function logo() {
    return `<svg class="sofa" aria-hidden="true" viewBox="0 0 56 41" fill="#fb714d" stroke="#1d1915" stroke-width="3.1" stroke-linejoin="round" stroke-linecap="round">
      ${variant(sofa)}
    </svg>Soffspel`
  }

  // Egen handskuren ordbild. Sidans h1 innehåller också titeln som text.
  const wordmark = `<svg class="wordmark" aria-hidden="true" viewBox="0 0 856 188" fill="currentColor" fill-rule="evenodd">
    <defs>
      <filter id="tryck">
        <feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="2" result="korn"/>
        <feDisplacementMap in="SourceGraphic" in2="korn" scale="3" xChannelSelector="R" yChannelSelector="G" result="text"/>
        <feColorMatrix in="korn" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 8 -1.92"/>
        <feComposite in="text" operator="in"/>
      </filter>
    </defs>
    <g transform="translate(19 5) skewX(-5)" filter="url(#tryck)">
      <path d="M3 19 63 3 92 14 104 37 93 66 66 84 110 123 82 149 36 102 36 141 0 161ZM38 43 37 71 65 51 66 37Z"/>
      <path d="M111 41 125 15 149 22 144 47 125 56ZM115 67 145 59 141 132 112 139Z"/>
      <path d="M150 76 151 47 169 44 169 20 201 10 198 40 219 37 216 64 196 69 195 129 163 137 166 73Z"/>
      <path d="M230 100 243 110 249 102 220 79 223 62 250 38 277 53 266 75 250 65 246 72 273 94 269 112 242 139 214 121Z"/>
      <path d="M277 47 296 44 298 15 326 6 325 40 344 37 341 66 322 69 323 128 294 138 294 73 278 77Z"/>
      <path d="M330 127 363 37 390 30 419 118 393 130 389 112 362 115 358 134ZM369 93 386 90 377 61Z"/>
      <path d="M420 22 485 7 482 39 451 45 449 61 476 54 475 82 449 88 448 126 418 132Z"/>
      <path d="M489 34 549 19 547 48 518 53 517 64 542 60 541 83 517 87 516 100 549 93 547 122 487 132Z"/>
      <path d="M554 28 621 15 620 45 602 50 599 126 567 132 571 55 551 59Z"/>
      <path d="M624 24 689 14 689 43 669 48 668 119 638 128 639 52 623 54Z"/>
      <path d="M694 29 750 17 753 44 722 49 722 62 747 57 746 82 721 85 721 98 752 92 754 117 692 127Z"/>
      <path d="M758 26 782 19 807 68 806 14 833 8 831 113 807 120 784 70 785 120 759 126Z"/>
      <path d="M107 166Q342 131 624 143L599 147Q737 144 819 155L826 159Q642 152 243 174L278 169 86 178Z" fill="#ea371f"/>
    </g>
  </svg>`

  const faces = [
    ['#ff9b80','M8 29 10 8l16 10q6-2 12 0L54 8l2 21q9 26-24 27T8 29Z','M9 35H3m8 5-6 2m50-7h6m-8 5 6 2'],
    ['#84e7bf','M7 33Q4 10 20 12q8 0 12 6 4-6 12-6 16-2 13 21 9 25-25 23T7 33Z','M16 21h4m24 0h4'],
    ['#ffe370','M29 8q3-6 6 0l7 14 15 2q6 1 2 6L48 41l2 14q1 5-4 3l-14-7-14 7q-5 2-4-3l2-14L5 30q-4-5 2-6l15-2Z',''],
    ['#bb9aff','M8 51Q2 11 32 10t24 41q-2 9-12 1-6 10-12 1-6 9-12-1-10 8-12-1Z','M27 18q3-3 7-1'],
    ['#8ad6ff','M12 14h40q6 0 6 6v26q0 9-9 9H15q-9 0-9-9V20q0-6 6-6Z','M32 13V6m-3 0q3-6 6 0ZM6 30H2v10h4m52-10h4v10h-4'],
    ['#ffadd8','M17 23Q3 3 18 4q8 0 12 15h4Q38 4 46 4q15-1 1 19 11 7 9 20-3 14-24 14T8 43q-2-13 9-20Z','M31 46h2'],
    ['#a4e469','M8 29q2-16 17-17l5-8 6 8q15-1 20 15 9 11 0 19Q51 56 32 56T8 46q-9-8 0-17Z','M26 14q-1-8-10-8m19 7q4-8 11-7'],
    ['#ffb956','M32 8q9 0 14 11 14-1 14 12 0 8-9 12-2 14-19 14T13 43Q4 39 4 31q0-13 14-12Q23 8 32 8Z','M22 21l-4-4m24 4 4-4']
  ]
  function avatar(id) {
    const [fill,shape,detail] = faces[id]
    const face = `
      <path d="${shape}"/><path d="${detail}" fill="none"/>
      <path d="M23 31v2m18-2v2" stroke-width="5"/><path d="M28 38q4 5 8 0" fill="none"/>`
    return `<svg aria-hidden="true" class="avatar" viewBox="0 0 64 64" fill="${fill}" stroke="#1d1915" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      ${variant(face,id)}
    </svg>`
  }

  // Samma tryck på spelarens knapp och i TV:ns marginal.
  const stamps = [
    ['#ffda54','M7 47Q2 12 41 6q35-5 45 26 11 34-18 50Q47 94 26 82 8 73 7 47Z',`
      <path d="M23 37q6-15 17-4m14-3q3-14 16-6" fill="none" stroke-width="6"/>
      <path d="M21 51q26 3 52-14Q75 69 57 75T21 51Z"/>
      <path d="M28 52Q56 51 68 42l-1 8Q53 59 33 60Z" fill="#fffbef" stroke="none"/>
      <path d="M42 70q6-11 20-7l3 3Q54 78 42 70" fill="#ff674e" stroke="none"/>
      <path d="M15 37Q-1 40 4 48t11-11Zm63-13q5-17 11-10t-11 10Z" fill="#69d6cb" stroke-width="3"/>`],
    ['#ff7459','M43 87Q4 54 6 31 8 8 29 10q11 0 20 12Q58 6 74 13q19 7 12 28-5 19-43 46Z',`
      <path d="m26 27 3 10 10 3-10 3-3 10-3-10-10-3 10-3Zm39 3 3 9 10 3-10 3-4 10-2-10-10-3 10-3Z" fill="#ffda54" stroke-width="3"/>
      <path d="M36 50q8 17 18 2" stroke-width="5.5" fill="none"/>
      <path d="M14 64 6 68m15 4-5 8M75 5l6-3" stroke-width="4"/>`],
    ['#83e3cf','M4 35 17 32 12 12 34 19 43 4 56 18 69 11 67 30 90 34 80 49 90 62 70 65 67 83 48 73 33 89 27 72 8 76 14 57 3 52 13 44Z',`
      <path d="M22 37q0-12 11-11t10 13q-2 12-12 10t-9-12Zm27-1q0-9 9-9t9 11q-1 11-10 10t-8-12Z" fill="#fffbef" stroke-width="3" />
      <path d="M36 37v2m19-3v2" stroke-width="6"/>
      <path d="M37 60q2-9 10-6t5 10q-2 7-10 5t-5-9Z" />
      <path d="M76 11Q78 2 86 6q7 5-2 10l-2 3m-1 7v.1" fill="none" stroke-width="5.8"/>`]
  ]
  function reaction(index) {
    const [color,shape,face] = stamps[index]
    return `<svg class="reaction" viewBox="0 0 96 96" aria-hidden="true" fill="#1d1915" stroke="#1d1915" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="${shape}" transform="translate(2 3)"/><path d="${shape}" fill="${color}"/>${face}
    </svg>`
  }

  // Reservmotiv för lokala servrar som bara levererar JS och CSS.
  const hero = `<svg class="hero" aria-hidden="true" viewBox="0 0 600 500" fill="#1d1915">
    <g transform="translate(16 67) rotate(-13)">
      <path d="M-5 5h193v132H-5Z"/><path d="M1 0 195-3V128L1 126Z" fill="#fffaf0" stroke="#1d1915" stroke-width="2"/>
      <path d="M48 51 24 33 31 64 25 94 52 73Q108 115 162 62 105 3 48 51Z" fill="none" stroke="#e53720" stroke-width="10"/>
      <circle cx="127" cy="56" r="6"/>
    </g>
    <g transform="translate(262 38) rotate(9)">
      <path d="M-8 7h317v198H-8Z"/><path d="M-1 0 313-3V198L0 196Z" fill="#fffaf0" stroke="#1d1915" stroke-width="2"/>
      <path d="M233 121Q117 157 136 89C117 21 32 89 32 136Q224 198 251 93 281 90 284 47 252 53 239 74 226 56 194 59 205 87 234 95Z" fill="#007c7e"/>
      <path d="M87 54Q84 7 62 23M98 54Q116 26 132 32" stroke="#007c7e" stroke-width="12" stroke-linecap="round" fill="none"/>
      <circle cx="79" cy="107" r="6"/>
    </g>
    <g transform="translate(84 290) rotate(-5)">
      <path d="M-8 7h405v202H-8Z"/><path d="M1 0 406 2V202L-2 200Z" fill="#fffaf0" stroke="#1d1915" stroke-width="2"/>
      <path d="M35 2 62 4 48-1 133-21 139-3 44 26Z" fill="#007c7e"/>
      <path d="M159 68V24H202V42H180V68Z"/>
      <path d="M112 87V57H224L231 82H269Q316 77 316 124T271 172H91Q36 172 36 131T112 87" fill="#e53720"/>
      <path d="M315 127C350 55 378 114 326 128 378 147 350 193 315 127Z" fill="#007c7e"/>
      <g fill="#fffaf0" stroke="#1d1915" stroke-width="8">
        <circle cx="100" cy="124" r="21"/><circle cx="170" cy="124" r="21"/><circle cx="240" cy="124" r="21"/>
      </g>
    </g>
    <path d="M165 40Q222-3 266 35L275 17 286 69 230 58 253 49Q224 19 165 40M540 201Q531 276 416 294L438 305 371 303 428 256 418 277Q483 267 540 201"/>
  </svg>`
  // Bred soffa för ridån. Samma ansikte och färger som märket, men med plats för alla.
  const couchPart = (part,shape) => `<svg class="couch ${part}" viewBox="0 0 300 118" fill="#fb714d" stroke="#1d1915" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${shape}</svg>`
  // Figurerna sitter mellan ryggen och sitsen.
  const couch = {back:couchPart('back',`
    <path d="M44 96v15m212-15v15"/><path d="M34 66 40 22Q42 7 60 6l90-3 92 3q17 1 19 17l6 43Z"/>
    <path d="M150 4v60" fill="none" stroke-width="4" opacity=".45"/>`),front:couchPart('front',`
    <path d="M10 76Q-8 36 24 36q24 0 24 28h204q0-28 24-28 32 0 14 40v12q0 14-16 14H26q-16 0-16-14Z" fill="#18ac9f"/>
    <path d="M132 76v4m36-4v4m-25 6q7 7 14 0" fill="none" stroke-width="6"/>`)}

  return {get logo(){return logo()}, couch, icon, avatar, reaction, hero, wordmark}
})()
