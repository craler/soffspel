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
    erase:'M12 4q2-2 4 0l5 5q1 1 0 2L12 21H8l-5-5q-1-1 0-2Zm-5 6 9 8m-4 3h9',
    clear:'M3.5 6h17M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4 .3 7m3.7-7-.3 7',
    wait:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
    wifi:'M4 9q8-7 16 0M7 13q5-4 10 0m-7 4q2-1.6 4 0M12 20v.1M3 3l18 18',
    cards:'M8 5h12v16H8zM4 17V2h12'
  }
  const icon = id => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`

  const logo = `<svg class="sofa" aria-hidden="true" viewBox="0 0 56 41" fill="#ad91ff" stroke="currentColor" stroke-width="3.1" stroke-linejoin="round" stroke-linecap="round">
    <path d="M12 31v7m32-7v7M8 21V12Q8 4 17 4h22q9 0 9 8v9"/>
    <path d="M4 26q-5-12 4-12 7 0 7 9h26q0-9 7-9 9 0 4 12v4q0 4-5 4H9q-5 0-5-4Z" fill="#ffda54"/>
    <path d="M21 12v1m14-1v1m-10 3q3 3 6 0" fill="none"/>
  </svg>Soffspel`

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
    return `<svg aria-hidden="true" class="avatar" viewBox="0 0 64 64" fill="${fill}" stroke="#271e43" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${shape}"/><path d="${detail}" fill="none"/>
      <path d="M23 31v2m18-2v2" stroke-width="5"/><path d="M28 38q4 5 8 0" fill="none"/>
    </svg>`
  }

  const hero = `<svg class="hero" aria-hidden="true" viewBox="0 0 600 540" fill="none" stroke="#271e43" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(8 290 260)">
      <rect x="101" y="58" width="410" height="398" rx="22" fill="#271e43"/>
      <rect x="94" y="50" width="410" height="398" rx="22" fill="#bea6ff"/>
    </g>
    <g transform="rotate(-8 274 265)">
      <rect x="66" y="70" width="413" height="393" rx="21" fill="#271e43"/>
      <rect x="60" y="63" width="413" height="393" rx="21" fill="#fffdf8"/>
      <path d="M216 39l130 9-6 52-125-12 6-7-5-6 7-6-5-7 6-6-6-7Z" stroke="#ffce47" fill="#ffdf71" stroke-width="2"/>
      <path d="M239 45l-20 32m45-31-26 42m51-39-26 40m50-40-26 43m53-42-29 44m31-16-9 16" stroke="#fff1a1" stroke-width="7"/>
      <path d="M142 409q91 15 263 3m-178 12 105 3" stroke="#d4c6ff" stroke-width="8"/>
      <g transform="rotate(6 280 256)">
        <path d="M236 311q-49 29-78-11t-38-4q-7 27 30 47 43 23 89 0" fill="#ffac46"/>
        <path d="m146 297-18 19m32 4-12 13" stroke-width="9"/>
        <path d="M222 301q0 20 13 32l-25 11q-15 19 14 21l38-5 8-30m13-3 11 30 40 3q18-17-10-23l-5-32" fill="#ffa842"/>
        <g transform="rotate(-4 276 365)">
          <circle cx="208" cy="391" r="13" fill="#ff7fa1"/><circle cx="342" cy="391" r="13" fill="#ff7fa1"/>
          <path d="M154 346q14 15 35 15h177q21 0 32-16l9 12q-10 25-41 25H183q-29 0-38-25Z" fill="#57dcb9"/>
          <path d="M213 391h-6m136 0h-1M168 380l-35 2m7-22h-33" stroke-width="4"/>
        </g>
        <path d="M225 261q-46 12-61-12-5-12-17-9-11 0-5 18t24 24q32 10 55 5m99-28q38 8 62-15 9-10 18-3 11 8-11 30t-62 19" fill="#ffab49"/>
        <path d="M222 235q-14 11-35 22l8 40 24-7 1 38q59 12 111-5l-8-33 20 7 11-43-44-13Z" fill="#9c7aff"/>
        <path d="m269 263 8 14 17 2-12 12 4 17-16-8-15 9 3-17-12-11 17-4Z" fill="#ffdb4f" stroke-width="4"/>
        <path d="M182 190l6-79q2-8 11-3l47 30q37-9 70-1l43-33q11-8 12 4l3 72q29 71-80 77-126 11-112-67Z" fill="#ffaf4e"/>
        <path d="M205 132l-3 24 22-9Zm150-5 2 24-22-9Z" stroke="none" fill="#ff7677"/>
        <path d="M258 139l5 13m17-16 2 15m19-13-1 13" stroke-width="8"/>
        <path d="m159 207 35 3m-31 16 34-7m200-21-32 6m32 12-28-3" stroke-width="4"/>
        <path d="M200 171q38-9 73 0 0 38-37 38-30-1-36-38Zm87 0q38-11 73-3-3 38-40 38-29-1-33-35Z" fill="#271e43"/>
        <path d="M271 180q7-6 17 0m-88-6-19-5m179 1 14-6"/>
        <path d="M220 192l13-16m0 20 9-11m68 4 14-16m-1 19 8-11" stroke="white" stroke-width="4"/>
        <path d="M277 209h8l-4 4Zm4 7q-7 15-21 6m21-6q10 15 23 4"/>
        <path d="M266 229q19 29 32-3-10 2-17-6-6 9-15 9Z" fill="#ff7f8d" stroke-width="4"/>
      </g>
      <path d="M121 190q-8 16-2 29m19-38q-8 13-7 23m257 91 31-4m-21 21 30 5" stroke="#805af1" stroke-width="6"/>
    </g>
    <g transform="translate(437 79) rotate(24 48 110)">
      <path d="M13 44H84v135l-35 61-36-61Z" fill="#ffdd56"/>
      <path d="M13 177l18-11 19 12 17-12 17 11-35 63Z" fill="#ffdfb8"/>
      <path d="M39 219h20l-10 21Z" fill="#271e43"/>
      <path d="M13 37V19Q13 4 29 4h38q17 0 17 15v18" fill="#ff849c"/>
      <rect x="10" y="37" width="77" height="20" rx="6" fill="#84e7cf"/>
      <path d="M28 66v90" stroke="#fff7a7" stroke-width="8"/>
      <path d="M42 96v5m26-5v5" stroke-width="7"/><path d="M49 111q6 9 13-1"/>
    </g>
    <path d="M68 74 47 53m51 0-4-26m-45 75-30-8m499 218q32-1 49-23m-40 43 30 5" stroke="#7551da" stroke-width="7"/>
    <path d="m73 280 8 25 25 10-25 8-8 27-9-27-24-8 24-9Zm463-220 9 18 18 6-18 7-9 19-6-19-20-7 20-7Z" fill="#ffdf55" stroke-width="4"/>
    <g transform="rotate(6 401 441)">
      <path d="M280 436l-23-50 67 22h182q47 0 47 44 0 43-47 43H292q-45 0-45-39 0-17 33-20Z" fill="#271e43"/>
      <path d="M274 429l-23-50 67 22h182q47 0 47 44 0 43-47 43H286q-45 0-45-39 0-17 33-20Z" fill="#ffabc6"/>
      <text x="395" y="455" stroke="none" text-anchor="middle" fill="#271e43" font-size="31" font-weight="900">En cool tiger?</text>
    </g>
  </svg>`
  return {logo, icon, avatar, hero}
})()
