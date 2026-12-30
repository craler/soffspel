const TickMini = (() => {
  // Även bokstäverna är ritade, så att måtten blir desamma på alla mobiler.
  const marks = {
    A: '<path d="M25 81 40 35H54L70 81H57L55 73H39L37 81ZM42 63H52L47 46Z"/>',
    B: '<path d="M29 35H50Q66 35 66 47Q66 54 59 57Q68 59 68 68Q68 81 51 81H29ZM41 44V53H49Q54 53 54 48Q54 44 49 44ZM41 62V72H50Q56 72 56 67Q56 62 50 62Z"/>',
    C: '<path d="M68 49 56 52Q54 44 48 44Q38 44 38 58T48 72Q55 72 57 64L69 67Q65 82 48 82Q25 82 25 58T48 34Q64 34 68 49Z"/>',
    D: '<path d="M29 35H47Q69 35 69 58T47 81H29ZM41 45V71H46Q56 71 56 58T46 45Z"/>',
    Blixt: '<path fill="#ffdb55" d="M46 32H68L53 52H70L35 85L42 63H25Z"/>',
    Dödskalle: `
      <path fill="#fff3d4" d="M34 79V70Q23 67 23 54C23 25 71 25 71 54Q71 67 60 70V79L55 82H39Z"/>
      <g fill="#121619">
        <circle cx="37" cy="55" r="7"/><circle cx="57" cy="55" r="7"/>
        <path d="M47 61 42 69H52ZM41 74H45V83H41ZM49 74H53V83H49Z"/>
      </g>`,
    Låga: `
      <path fill="#ff954a" d="M44 31Q59 39 59 54Q64 51 64 44C84 75 55 89 39 81Q20 73 28 51L35 58Q33 49 42 40Z"/>
      <path fill="#fff0b0" d="M47 52C47 61 34 65 39 76C45 88 64 76 47 52Z"/>`,
    Stjärna: '<path fill="#ffe17c" d="M47 29 55 48 76 48 60 61 66 82 47 70 28 82 34 61 18 48 39 48Z"/>',
    Måne: '<path fill="#bcceff" d="M55 32A26 26 0 1 0 72 69Q52 75 44 59T55 32"/>',
    Krona: '<path fill="#ffa8d5" d="M20 40 37 53 47 32 57 53 74 40 67 70H27ZM27 74H67V82H27Z"/>',
    Nyckel: '<path fill="#b9f998" d="M41 62a17 17 0 1 1 8 8L35 84H23V72Zm10-13a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z"/><path d="M26 70h-6v10h12V68Z"/>',
    Timglas: `
      <path fill="#aff7e9" d="M27 34H67V42H63Q63 52 54 58Q63 64 63 74H67V82H27V74H31Q31 64 40 58Q31 52 31 42H27ZM39 42Q39 50 47 54Q55 50 55 42ZM39 74H55Q55 67 47 62Q39 67 39 74Z"/>`
  }

  function bomb(mark) {
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 100" fill="none">
      <g stroke-linecap="round">
        <path d="M54 19Q57 3 70 11L82 15" stroke="#97532c" stroke-width="8"/>
        <path d="M54 19Q57 3 70 11L82 15" stroke="#efbc72" stroke-width="6" stroke-dasharray="2 5"/>
        <path fill="#ff852c" d="M82 0 85 10 96 4 89 14 100 19 88 20 90 31 82 23 74 28 77 19 67 14 78 11Z"/>
        <circle cx="83" cy="16" r="6" fill="#fff4b1"/>
        <g transform="rotate(13 53 19)">
          <rect x="39" y="12" width="29" height="14" rx="3" fill="#976635" stroke="#e4b46c" stroke-width="2"/>
          <path d="M44 14V22M50 14V22M56 14V22M62 14V22" stroke="#4b331f" stroke-width="3"/>
        </g>
        <circle cx="47" cy="58" r="39" fill="#101214" stroke="#b09b7d" stroke-width="2.5"/>
        <circle cx="46" cy="54" r="35" fill="#24272a"/>
        <path d="M11 59Q15 20 54 22Q20 29 11 59" fill="#9e8d77"/>
        <path d="M19 38Q25 29 33 28" stroke="#edd4ae" stroke-width="4"/>
        <path d="M66 27Q90 42 81 71Q82 42 66 27" fill="#89afbc"/>
        <path d="M22 84Q48 102 73 82" stroke="#424547" stroke-width="3"/>
      </g>
      <g fill="#ffe5a0" fill-rule="evenodd">${Object.hasOwn(marks, mark) ? marks[mark] : ''}</g>
    </svg>`
  }

  function symbol(mark) {
    return `<svg aria-hidden="true" viewBox="15 26 64 64" fill="#ffe5a0" fill-rule="evenodd">${Object.hasOwn(marks,mark)?marks[mark]:''}</svg>`
  }
  return {bomb,symbol}
})()
