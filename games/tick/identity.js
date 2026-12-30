// Åtta verktygsmärken för Verkstaden. Emaljen ärver färgen från spelarens SVG.
const TickIdentity = (() => {
  const signs = [
    // Fast nyckel
    'M49 21A13 13 0 0 1 34 36L22 49A6 6 0 1 1 14 41L27 28A13 13 0 0 1 43 14L34 23L41 30Z M21 45a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    // Kugghjul
    'M29 18V12H35V18L40 19L43 16L48 21L45 24L46 29H52V35H46L45 40L48 43L43 48L40 45L35 46V52H29V46L24 45L21 48L16 43L19 40L18 35H12V29H18L19 24L16 21L21 16L24 19Z M39 32a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
    // Varning
    'M30 14H34L53 47L51 49H13L11 47Z M28 25H36L34 37H30Z M35 43a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    // Laboratoriekolv
    'M23 13H41V18H39V27L51 46L48 51H16L13 46L25 27V18H23Z M30 18V28L25 36Q30 33 34 35L39 36L34 28V18Z M27 44a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z M36 40a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    // Hästskomagnet
    'M15 15H26V22H15Z M38 15H49V22H38Z M15 25H26V34A6 6 0 0 0 38 34V25H49V34A17 17 0 0 1 15 34Z',
    // Smidesstäd
    'M11 20H26V17H52V26H42V30Q37 31 37 36V38Q37 42 46 43V49H17V43Q26 42 26 38V32Q14 31 11 20Z',
    // Stickpropp
    'M21 13H27V24H37V13H43V24H51V30H47Q47 42 36 44V52H28V44Q17 42 17 30H13V24H21Z',
    // Skyddshjälm
    'M15 38V35Q15 23 25 20L27 33H29L28 16H36L35 33H37L39 20Q49 23 49 35V38Z M12 41H52V47H12Z'
  ]

  const badge = shape=>`
    <path d="M14 1H50L63 14V50L50 63H14L1 50V14Z" fill="#100f0d"/>
    <path d="M15 3H49L61 15V49L49 61H15L3 49V15Z" fill="#bd9056"/>
    <path d="M3 29V15L15 3H49L61 15V19L48 7H16L7 16V29Z" fill="#ffe4a8"/>
    <path d="M3 45L16 57H48L57 48V33H61V49L49 61H15L3 49Z" fill="#775435"/>
    <path d="M17 7H47L57 17V47L47 57H17L7 47V17Z" fill="#211e18"/>
    <path d="M18 9H46L55 18V46L46 55H18L9 46V18Z"/>
    <path d="M9 33V18L18 9H46L51 14Z" fill="#fff" opacity=".17"/>
    <path d="M9 43L18 52H46L52 46V35L55 32V46L46 55H18L9 46Z" fill="#351d0d" opacity=".28"/>
    <path d="${shape}" transform="translate(3 3) scale(.90625)" fill="#151a19" fill-rule="evenodd"/>`

  // Soffan är samma silhuett, med raka beslag och två ryggdynor i läder.
  const sofa = `
    <polygon points="3 15 7 15 7 9 12 4 44 4 49 9 49 15 53 15 56 18 56 32 53 35 50 35 50 39 43 39 43 35 13 35 13 39 6 39 6 35 3 35 0 32 0 18" fill="#17130e"/>
    <path d="M9 15V10L13 6H43L47 10V15H44L41 18V20H15V18L12 15Z" fill="#efab55"/>
    <path d="M3 18H11L13 20V23H43V20L45 18H53V31L51 33H5L3 31Z" fill="#d58c40"/>
    <path d="M3 18H11L13 20H3Z M45 18H53V20H43Z M9 11L13 6H43L47 11L42 8H14Z M13 23H43V26H13Z" fill="#ffdf96"/>
    <path d="M26.5 6H29.5V20H26.5Z M27 23H29V29H27Z M5 29H51V32H5Z" fill="#362517"/>
    <path d="M7 35H12V37H7Z M44 35H49V37H44Z" fill="#cc9d62"/>`

  // Behåll en enda SVG per plats. Utan stilarket visas originalet som vanligt.
  function variant(original,id) {
    return `<g class="paper-emblem">${original}</g>
      <g class="tick-emblem" stroke="none" display="none">${id===undefined ? sofa : badge(signs[id])}</g>`
  }

  return {variant}
})()
