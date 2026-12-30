const TickMini = (() => {
  // Schabloner på 64 enheter. Även små UV-märken använder samma silhuett
  // som märket på bunten. Alla hål är utskurna och släpper igenom underlaget.
  const marks = {
    A: '<path d="M2 60 20 4H31V18L24 40H40L33 18V4H44L62 60H47L44 51H20L17 60Z"/>',
    B: '<path d="M9 4H23V60H9ZM26 4H46L54 12V26L48 32L55 38V52L47 60H26V49H38L41 46V40L38 37H26V26H37L40 23V18L37 15H26Z"/>',
    C: '<path d="M8 14 18 4H31V16H25L22 19V45L25 48H31V60H18L8 50ZM34 4H46L56 14V25H42V19L39 16H34ZM34 48H39L42 45V38H56V50L46 60H34Z"/>',
    D: '<path d="M8 4H22V60H8ZM25 4H44L56 16V48L44 60H25V48H37L42 43V21L37 16H25Z"/>',
    Blixt: `
      <path fill="#ffe348" d="M28 2H56L36 24H59L12 63L25 37H5Z"/>
      <path fill="#fff9c7" d="M29 3H51L31 7L13 30Z M38 25H55L32 32Z"/>
      <path fill="#6e380d" opacity=".6" d="M27 36H10L31 32L19 55Z M50 5L35 23L32 22Z"/>
      <path fill="#141d20" d="M25 14L34 11L24 16Z M37 37L43 34L39 37Z"/>`,
    Dödskalle: `
      <path fill="#f3f2e7" d="M8 23C8 9 19 2 32 2S56 9 56 23L53 33L55 38L51 44L45 45L43 52L21 52L19 45L13 44L9 38L11 33Z
        M15 25L16 34L21 36L27 33L29 26L21 22L17 22Z
        M49 25L48 34L43 36L37 33L35 26L43 22L47 22Z
        M31 33L27 42L30 43L32 41L34 43L37 42L33 33Z"/>
      <path fill="#b9c3c0" d="M15 46L20 48L23 55H41L44 48L49 46L45 57L39 62H25L19 57Z
        M11 28L14 36L23 38L18 40L14 38Z M54 17L50 22L45 19L49 18L44 10Z M47 38L39 40L41 45L42 42Z M26 6L34 18L29 16L26 10Z"/>
      <path fill="#232b2e" d="M26 3L29 8L27 10L32 15L29 10L31 8L28 3Z M22 52L24 47L25 52ZM27 52L28 46L30 52ZM31 52L32 45L33 52ZM35 52L36 46L38 52ZM39 52L40 47L42 52Z"/>
      <path d="M12 19L17 16M14 15L19 12M48 38L51 35M17 40L20 42M22 56L26 59M42 54L39 59" stroke="#525d5d" stroke-width="1.2"/>`,
    Låga: `
      <path fill="#ff643c" d="M24 62C6 56 4 41 13 27L16 37C18 23 32 19 27 1Q46 11 43 32Q50 25 49 17C64 37 58 55 42 61L46 52Q34 61 24 62Z"/>
      <path fill="#ffb169" d="M20 53C15 41 26 33 34 19L30 36Q36 33 38 29L38 41Q44 39 51 31C49 48 43 58 29 62L23 58L14 44Z"/>
      <path fill="#fff5df" d="M25 60Q19 50 32 39L31 47L40 42Q35 55 32 60Z M21 21Q30 12 20 6Q24 11 18 16Z"/>
      <path fill="#77271b" d="M36 19L32 8L39 18L37 26Z M51 51L55 40L49 52Z M13 39L15 51L10 41Z"/>`,
    Timglas: `
      <path fill="#8fe9e5" d="M7 3H57V10H7ZM7 54H57V61H7Z M12 12H52L51 20L40 32L51 44L52 52H12L13 44L24 32L13 20Z
        M19 15L20 19L30 30V34L20 45L19 49H45L44 45L34 34V30L44 19L45 15Z"/>
      <path fill="#eafffb" d="M8 4H48V6H8Z M8 55H52V57H8Z M22 19H42L32 29Z M19 49L32 41L45 49Z M31 31H33V39H31Z"/>
      <path fill="#397f87" d="M8 8H50L56 10H8Z M8 59H56V61H8Z M49 20L45 15H51Z M13 43L19 49H13Z"/>`,
    Stjärna: `
      <path fill="#f3f4ea" d="M32 1 40 22 63 23 45 38 51 61 32 48 13 61 19 38 1 23 24 22Z"/>
      <path fill="#919fa8" d="M32 32V2L40 22Z M32 32L62 23L45 38Z M32 32L50 59L32 48Z M32 32L14 59L19 38Z M32 32L2 23L24 22Z"/>
      <path d="M23 23L10 24M35 44L44 51M39 22L36 14M27 41L23 47" stroke="#41494a" stroke-width="1.4"/>`,
    Måne: `
      <path fill="#bad9fa" d="M46 5A30 30 0 1 0 61 41C35 52 16 19 46 5Z"/>
      <path fill="#7fa3c6" d="M35 5Q17 16 26 37T58 46Q38 50 31 39T35 5Z M6 35L14 46L25 53L40 55L49 52L39 59L24 57L14 51Z"/>
      <path fill="#517898" d="M9 29L12 24L19 25L20 31L16 35L10 33Z M20 44L26 42L29 48L22 50Z M19 17L22 13L26 15L23 19Z M33 54L35 51L39 52L38 56Z"/>
      <path fill="none" stroke="#f8ffff" stroke-width="1.7" d="M6 24Q11 8 30 5M10 33L16 35L20 31M22 50L28 48M17 41L13 40M44 56L50 53"/>`,
    Krona: `
      <path fill="#ff95a0" d="M2 12L19 26L32 3L45 26L62 12L54 46H10Z M10 50H54V59H10Z
        M32 20L26 32L32 39L38 32Z M12 27L19 33L16 38Z M52 27L45 33L48 38Z"/>
      <path fill="#ffdfdd" d="M11 41H53V44H11Z M11 50H45V53H11Z M20 27L32 6L25 25Z M47 27L59 16L55 23Z"/>
      <path fill="#733742" d="M19 54H45V56H19Z M25 33L32 39L39 33L32 42Z"/>`,
    Nyckel: `
      <path fill="#a5e388" d="M25 28L24 18L33 5L45 2L58 7L62 19L58 31L45 40L35 39L29 45L33 49L26 56L22 52L18 56L21 59L18 62H3V49Z
        M35 18L38 26L46 29L53 22L50 14L42 11Z"/>
      <path fill="#e9ffdf" d="M4 50L25 29L27 32L4 54Z M27 17L34 6L45 3L53 6L36 8Z M38 28L47 29L54 22L51 29L45 32Z"/>
      <path d="M10 54L30 34M32 19L38 10M29 48L25 52" stroke="#46704b" stroke-width="2"/>`
  }

  const glyph = mark=>Object.hasOwn(marks,mark)?marks[mark]:''
  // Den böjda presskanten och de långa reflexerna ger papphylsorna volym.
  const rolls = [0,-5,-3,1].map((dy,i)=>
    `<g transform="translate(${8+i*20} ${dy+1})">
      <path d="M0 16Q0 10 10 10T20 16V90Q19 94 10 94T0 90Z" fill="#621e18" stroke="#161415" stroke-width="2"/>
      <path d="M1 15Q4 10 14 14V91Q8 94 1 90Z" fill="#c93425"/>
      <path d="M3 16H8V90H4Z M10 15H11V88H10Z" fill="#f06445"/>
      <path d="M15 16H17V90H15Z" fill="#952b21"/>
      <path d="M2 14Q6 10 15 13L18 15Q11 18 2 14" fill="#ff977b"/>
      <path d="M3 14L6 13L9 16L12 13L16 15" stroke="#72231f" stroke-width="1.5"/>
      <path d="M1 89L8 92L16 91M4 23L13 19M13 85L18 83" stroke="#42161a" stroke-width="1.5"/>
    </g>`).join('')

  // Märket är tryckt på vävtejp. Endast tidsbombens faktiska tid visas,
  // i en separat läsbar display som följer användarens textstorlek.
  function bomb(mark) {
    // Radarn och parbilden använder den kompaktare bunten i kvadratiska rutor.
    const tall = ['A','B','C','D'].includes(mark)
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 96 ${tall?124:96}" fill="none">
      <g transform="scale(1 ${tall?1.29:1})">${rolls}</g>
      <path d="M66 31C98 3 35 -6 22 17L10 35" stroke="#160e0e" stroke-width="6"/>
      <path d="M66 31C98 3 35 -6 22 17L10 35" stroke="#c1c8c0" stroke-width="2.8"/>
      <path d="M85 28C95 10 92 5 78 7C61 9 44 31 16 28" stroke="#1b110f" stroke-width="5"/>
      <path d="M85 28C95 10 92 5 78 7C61 9 44 31 16 28" stroke="#ff5638" stroke-width="2.6"/>
      <g transform="translate(0 ${tall?13:0})">
        <path d="M7 25L87 20L89 46L87 51L89 77L80 78L79 80L9 84L6 81L8 52L6 49Z" fill="#0b1014"/>
        <path d="M8 26L84 21L87 40L11 46Z M7 51L85 45L85 76L9 81Z" fill="#22282a"/>
        <path d="M9 29L76 23M10 44L69 38M17 53L86 46M21 79L86 74" stroke="#607075" opacity=".66"/>
        <path d="M7 26L18 25L14 44L10 48L19 49L16 79L8 81Z" fill="#b9c9cd" opacity=".25"/>
        <path d="M75 26L86 24L87 42L82 44L88 49V71L80 77Z" fill="#020406" opacity=".55"/>
        <path d="M63 81Q49 93 18 88L12 85M6 57L3 32L9 23" stroke="#191618" stroke-width="5"/>
        <path d="M63 81Q49 93 18 88L12 85M6 57L3 32L9 23" stroke="#d7ccc1" stroke-width="2.4"/>
        <g transform="translate(19 23) scale(.9)" fill="#eff3ea" fill-rule="evenodd">${glyph(mark)}</g>
        <path d="M23 27L37 23M34 38L49 33M56 59L74 52M19 55L40 47M45 73L57 69M22 79L28 78" stroke="#111919" opacity=".4" stroke-width="1.4"/>
      </g>
    </svg>`
  }

  function symbol(mark) {
    return `<svg aria-hidden="true" viewBox="0 0 64 64" fill="#eff3ea" fill-rule="evenodd">${glyph(mark)}</svg>`
  }
  return {bomb,symbol}
})()
