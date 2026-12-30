// Åtta anonyma tjänstebrickor. Skyltens färg kommer från samma spelare i Ritstafetten.
const TickIdentity = (() => {
  const signs = [
    // Fingeravtryck
    `<path fill="none" stroke="#0a1116" stroke-width="4.3" stroke-linecap="square" d="
      M12 29C15 5 49 6 52 28 M13 38L13 34
      M17 45C23 37 15 26 26 21C37 16 45 25 45 35L48 42
      M23 49C30 42 21 28 31 27C40 26 35 40 42 47
      M32 34L32 44L35 51 M51 34L52 36"/>`,
    // Kikare
    `<path d="M8 36L15 17H28V24H36V17H49L56 36V43L49 50H37L32 45L27 50H15L8 43Z
      M13 38A7 7 0 1 0 27 38A7 7 0 1 0 13 38Z M37 38A7 7 0 1 0 51 38A7 7 0 1 0 37 38Z
      M17 12H27V15H17ZM37 12H47V15H37Z"/>`,
    // Varning
    `<path d="M30 11H34L57 49L55 51H9L7 49Z M28 24H36L34 38H30ZM29 41H35V47H29Z"/>`,
    // Hänglås
    `<path d="M14 28H18V22A14 13 0 0 1 46 22V28H50V51H14Z
      M25 28H39V22A7 6 0 0 0 25 22Z M29 40L28 47H36L35 40A5 5 0 1 0 29 40Z"/>`,
    // Radiofyr
    `<path fill="none" stroke="#0a1116" stroke-width="5" d="M19 11Q4 24 19 37M25 17Q18 24 25 31M45 11Q60 24 45 37M39 17Q46 24 39 31"/>
      <path d="M29 27L21 51H28L32 37L36 51H43L35 27A5 5 0 1 0 29 27Z"/>`,
    // Målsökare
    `<path d="M29 9H35V14A18 18 0 0 1 50 29H56V35H50A18 18 0 0 1 35 50V55H29V50A18 18 0 0 1 14 35H8V29H14A18 18 0 0 1 29 14Z
      M32 20A12 12 0 1 0 32 44A12 12 0 1 0 32 20Z M27 32A5 5 0 1 1 37 32A5 5 0 1 1 27 32Z"/>`,
    // Förseglat kuvert
    `<path d="M9 15H55L32 32Z M9 22L22 32L9 44Z M55 22L42 32L55 44Z M12 49L26 35L32 40L38 35L52 49Z"/>`,
    // Kamera
    `<path d="M9 21H21L25 14H40L44 21H55V49H9Z M32 24A11 11 0 1 0 32 46A11 11 0 1 0 32 24Z
      M32 29A6 6 0 1 0 32 41A6 6 0 1 0 32 29Z M46 25H52V29H46Z M11 16H18V19H11Z"/>`
  ]

  const badge = shape=>`
    <path d="M2 3H51L63 15V63H2Z" fill="#060a0e"/>
    <path d="M2 1H51L62 12V61H2Z" fill="#636d70"/>
    <path d="M2 1H51L59 9L49 5H6V58L2 60Z" fill="#dbe0de"/>
    <path d="M5 4H50L59 13V58H5Z"/>
    <path d="M50 4V13H59ZM5 43L59 16V58H5Z" fill="#0a1823" opacity=".14"/>
    <path d="M7 6H21V9H7Z M25 6H27V9H25Z M36 6H48V9H36Z M7 54H14V57H7Z M17 54H19V57H17Z M23 54H26V57H23Z M40 54H56V57H40Z" fill="#1e282c"/>
    <path d="M3 25V14M57 17V25M58 44V55M15 5L8 21M28 11L23 12" stroke="#fafdf5" stroke-width="1" opacity=".62"/>
    <g fill="#0a1116" fill-rule="evenodd">${shape}</g>
    <path d="M9 38L29 31M35 21L45 18M41 43L48 40M21 45L34 39Z" stroke="#fbffff" stroke-width="1.1" opacity=".26"/>`

  // Soffans två dynor och fotlist som en sliten vit schablon på mörk botten.
  const sofa = `
    <polygon points="0 15 7 15 7 7 11 3 45 3 49 7 49 15 56 15 56 35 51 35 51 40 43 40 43 35 13 35 13 40 5 40 5 35 0 35" fill="#0b1014"/>
    <path d="M9 14V8L12 5H26V21H16V17L13 14ZM30 5H44L47 8V14H43L40 17V21H30Z" fill="#eef1e8"/>
    <path d="M2 17H11L13 19V24H43V19L45 17H54V32H2Z M6 35H12V38H6Z M44 35H50V38H44Z" fill="#d4d9d4"/>
    <path d="M14 27H43V30H14Z M8 13L20 9L14 12Z M35 25L40 24L36 26Z" fill="#333c41"/>
    <path d="M2 27H10V32H2Z" fill="#ef4b33"/>`

  // Behåll en enda SVG per plats. Utan stilarket visas originalet som vanligt.
  function variant(original,id) {
    return `<g class="paper-emblem">${original}</g>
      <g class="tick-emblem" stroke="none" display="none">${id===undefined ? sofa : badge(signs[id])}</g>`
  }

  return {variant}
})()
