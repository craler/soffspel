// Three.js 0.160.1 (MIT) laddas lokalt först när värden öppnar TICK!
const TickBomb = (() => {
  const turn = Math.PI * 2
  const rupture = .156, blastDuration = 2.6
  const pad = n => String(n).padStart(2, '0')
  const wickLength = seconds => Math.max(.12, Math.min(1, .12 + .88 * seconds / 30))
  const digits = ['012345', '12', '01643', '01623', '5612', '05623', '056423', '012', '0123456', '012356']

  function canvas(width, height) {
    const c = document.createElement('canvas')
    c.width = width
    c.height = height
    return c
  }

  // Samma sjusegmentsdisplay används på 3D-modellen och i reservvyn.
  function display(screen, text, color) {
    const ctx = screen.getContext('2d')
    ctx.setTransform(1, 0, 0, screen.height / 420, 0, 0)
    const glass = ctx.createLinearGradient(0, 0, 60, 400)
    glass.addColorStop(0, '#241917')
    glass.addColorStop(.42, '#110a08')
    glass.addColorStop(1, '#080504')
    ctx.fillStyle = glass
    ctx.fillRect(0, 0, 1024, 420)
    ctx.shadowColor = color
    const segment = (x, y, angle, length, lit) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(-length, 0)
      ctx.lineTo(-length + 19, -20)
      ctx.lineTo(length - 19, -20)
      ctx.lineTo(length, 0)
      ctx.lineTo(length - 19, 20)
      ctx.lineTo(-length + 19, 20)
      ctx.closePath()
      ctx.shadowBlur = lit ? 29 : 0
      ctx.fillStyle = lit ? color : '#271312'
      ctx.fill()
      if (lit) {
        ctx.shadowBlur = 9
        ctx.strokeStyle = '#ffbf8f77'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      ctx.restore()
    }
    for (const [i, x] of [155, 363, 512, 661, 869].entries()) {
      if (i === 2) {
        for (const y of [145, 275]) {
          ctx.beginPath()
          ctx.arc(x, y, 24, 0, turn)
          ctx.shadowBlur = 28
          ctx.fillStyle = color
          ctx.fill()
        }
        ctx.shadowBlur = 0
        continue
      }
      const on = n => digits[+text[i]].includes(n)
      segment(x, 68, 0, 66, on(0))
      segment(x + 71, 139, Math.PI / 2, 66, on(1))
      segment(x + 71, 281, Math.PI / 2, 66, on(2))
      segment(x, 352, 0, 66, on(3))
      segment(x - 71, 281, Math.PI / 2, 66, on(4))
      segment(x - 71, 139, Math.PI / 2, 66, on(5))
      segment(x, 210, 0, 66, on(6))
    }
    ctx.fillStyle = '#fff4d40e'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(1024, 0)
    ctx.lineTo(0, 230)
    ctx.fill()
  }

  function flare(ctx, x, y, r, time) {
    const color = '#ff820d'
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, '#fff')
    glow.addColorStop(.07, '#ffffbc')
    glow.addColorStop(.18, color)
    glow.addColorStop(.6, color + '42')
    glow.addColorStop(1, color + '00')
    ctx.fillStyle = glow
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r, r)
    for (let i = 0; i < 62; i++) {
      const age = (time * (1.7 + i % 4 * .42) + i * .381) % 1
      const a = i * 2.4 + time * .24
      const d = age * (.53 + .32 * Math.sin(i * 1.17))
      const vx = Math.cos(a), vy = Math.sin(a)
      const endX = d * vx, endY = d * vy + .13 * age * age
      const streak = Math.min(d, .03 + .11 * (1 - age))
      ctx.globalAlpha = 1 - age ** 2
      ctx.strokeStyle = i % 3 ? '#ffe9a7' : '#ffae36'
      ctx.lineWidth = i % 4 ? .009 : .018
      ctx.beginPath()
      ctx.moveTo(endX - vx * streak, endY - (vy + .18 * age) * streak)
      ctx.lineTo(endX, endY)
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.fillRect(endX, endY, .017, .017)
    }
    ctx.restore()
  }


  // Kabelnumren går från vänster till höger. Spelreglerna skickar index från noll.
  const palette = ['#f64235', '#36a5ff', '#ffd33e', '#30d58b', '#cb81fc', '#ff8e31', '#f8f2de', '#ff64b7']
  const modules = {timers: '#ffac48', radar: '#69ec90', pairs: '#ca9cff',
    mirror:'#a2e8ff',shadow:'#e6c6ff',prism:'#ff95c0',scope:'#8cffb0',
    film:'#ffe89f',grid:'#ff887b',focus:'#75daff',
    balance:'#ffd679',bolts:'#ffb27b',rings:'#97f7ed',coolant:'#79e6ff',
    belts:'#eeb277',lockpick:'#fae094',springs:'#b0ecab',
    pulse:'#ffb5a0',relay:'#ffd452',binary:'#8ef5be',antenna:'#b6c4ff',
    patch:'#ffb470',stamp:'#ffdb95',echo:'#89deff',
    cascade:'#fada61',rotor:'#ffd1a0',slider:'#90d5fd',trace:'#89efc3',
    maze:'#a8dafa',crane:'#f6c37c',rover:'#ffb777',sonar:'#88f4ce',
    tune:'#95f2cf',sluice:'#97dbfe',tape:'#ffd290',ratchet:'#ffce7e',
    pressure: '#ffca76', gears: '#b3f5fd', fuses: '#ffa450', punch: '#ffe6ad', radio: '#d8aaff',
    route: '#a2f5c2', signal: '#4bcdf9', switches: '#ffd258', safe: '#fff3d4', wires: '#ff8145'}
  // Samma utsnitt för hela varvet. Origo på bordet är gemensamt för alla
  // modeller, även med öppna luckor. Måttet foot är höjden till fästets centrum.
  const span = 3.04, bench = -.385 * span, pitch = .114
  const layouts = [
    {foot: 1.056, clock: .204, front: 1.074, back: 1.038, instrument: .762, dial: .802, yaw: -.065},
    {foot: 1.142, clock: .068, front: .859, back: .687, instrument: .731, dial: .927, yaw: -.16},
    {foot: 1.246, clock: .063, front: 1.034, back: .998, instrument: .736, dial: 1.08, yaw: .068},
    {foot: 1.18, clock: .172, front: .667, back: .489, instrument: .708, dial: .497, yaw: -.11},
    {foot: 1.074, clock: .064, front: 1.005, back: .954, instrument: .754, dial: 1.049, yaw: -.154}
  ]
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
  const mix = (a, b, t) => a + (b - a) * t

  function configuration(data = {}) {
    const count = clamp(Math.trunc(data.count) || 4, 2, 8)
    const model = Number.isInteger(data.model) && layouts[data.model] ? data.model : 0
    const serial = /^\d{3}$/.test(data.serial) ? String(data.serial) : '000'
    const seed = data.seed & 65535
    const colors = palette.slice(0, count).map((value, i) => {
      const color = data.colors?.[i]
      return /^#[0-9a-f]{6}$/i.test(color) ? color : value
    })
    const active = !!data.active
    const module = Object.hasOwn(modules, data.module) ? data.module : active ? 'wires' : 'timers'
    const arrow = module === 'wires' && (data.arrow === 1 || data.arrow === -1) ? data.arrow : 0
    const cut = colors.reduce((mask, _, i) => data.cut?.includes(i) ? mask | (1 << i) : mask, 0)
    return {model, seed, serial, count, colors, active, cut, module, arrow, key: [model, seed, count, serial, ...colors].join('/')}
  }

  function surfaceAt(model, x, y) {
    if (model === 1) return .622
    if (model === 3) return .364
    if (model === 4) return .853
    if (model === 2) {
      const drum = .896 ** 2 - x*x
      const tank = .185 ** 2 - (Math.abs(x)-1.032) ** 2
      return Math.sqrt(Math.max(0, drum, tank)) + .014
    }
    return Math.sqrt(Math.max(.01, 1 - y*y - x*x))
  }

  // Kablarnas fästen sitter i det fasta chassit, också när locken åker åt sidan.
  function cable(state, i) {
    const {model, count, seed} = state
    const {clock, front} = layouts[model]
    const ratio = 2 * i / (count - 1) - 1
    const sign = Math.sign(ratio)
    const x = ratio * (model === 3 ? Math.min(.73, .39 + count * .07) :
      Math.min(.729, .07 + (count - 1) * (model === 2 ? .14 : .18)))
    let top = clock - .466, bottom = -.844 + .17 * x*x
    let end = x * .812, base = front
    if (model === 1) {
      end = sign * (.13 + .62 * Math.abs(ratio))
      bottom = -.839
    } else if (model === 2) {
      end = sign * (Math.abs(ratio) === 1 ? 1.03 : .275 + .59 * Math.abs(ratio))
      bottom = -.936 + .194 * ratio * ratio
    } else if (model === 3) {
      base = .49
      top = -.836 + .392 * x*x
      bottom = -.273
      end = .757 * x
    } else if (model === 4) {
      bottom = -.824 + .062 * (i%2)
      end = x*.932
    }
    const depth = surfaceAt(model, end, bottom) + (model === 1 || model === 3 ? .086 : 0)
    const phase = seed * 1.137 + i * 1.58
    const sway = (.032 + .008 * (8 - count)) * Math.cos(phase)
    const bend = .032 * Math.sin(seed * .13 + i * .53)

    // En gemensam kurva för hel kabel. Efter klipp fjädrar ändarna isär
    // medan den första biten vid respektive metallfäste ligger still.
    function point(t, side = 0) {
      const pull = side * Math.pow(1 - Math.abs(2 * t - 1), 2)
      const u = t - pull * (model === 2 ? .199 : .165)
      const rise = Math.sin(u * Math.PI)
      const slack = sway * rise + bend * Math.sin(turn * u)
      let px = mix(x, end, u) + slack
      let py = mix(top, bottom, u)
      if (model === 1) px += sign * .085 * rise
      if (model === 2) {
        px = mix(x, end, u*u*(3-2*u)) + .5 * slack
        py -= .084 * rise
      }
      if (model === 3) px -= ratio * .068 * rise + .3 * slack
      if (model === 4) px += .052 * Math.sin(turn*u) - .36*slack
      px += (count > 6 ? .02 : .034) * pull
      // På kronometern går kabeln bakom siffran och in mot urtavlan.
      const arch = model === 1 ? rise * rise : model === 4 ? .71 * rise : rise
      const pz = model === 3 ? .452 + .165 * rise * rise
        : mix(base + .024, depth + .043, u) + (.19 + .041 * Math.cos(phase)) * arch
      const lift = model === 3 || model === 4 ? .049 : .092
      return [px, py, Math.max(pz, surfaceAt(model, px, py) + .04) + lift * Math.abs(pull)]
    }
    return {x, end, top, bottom, depth, base, point, radius: count > 6 ? .035 : .041}
  }

  function recoil(age) {
    return age >= .56 ? 1 : 1 - Math.cos(age * 26) * Math.exp(-age * 9)
  }

  // Sliten mässingsskylt. Varje siffra trycks separat så även inledande nollor syns.
  function serialPlate(serial) {
    const c = canvas(1024, 512)
    const ctx = c.getContext('2d')
    const brass = ctx.createLinearGradient(0, 0, 970, 440)
    for (const [offset, color] of [[0,'#a7804d'], [.27,'#f1d59f'], [.58,'#c7a36f'], [.87,'#f0d7a7'], [1,'#b48445']])
      brass.addColorStop(offset, color)
    ctx.fillStyle = brass
    ctx.fillRect(0, 0, 1024, 512)
    ctx.strokeStyle = ctx.fillStyle = '#2c2116'
    ctx.lineWidth = 6
    ctx.strokeRect(17, 17, 990, 478)
    ctx.fillRect(17, 127, 990, 5)
    ctx.textAlign = 'center'
    ctx.font = 'bold 67px Arial,sans-serif'
    ctx.fillText('S E R I E N R', 512, 97)
    for (const x of [70, 789]) {
      for (let i = 0; i < 4; i++) {
        const p = x + 47 * i
        ctx.beginPath()
        ctx.moveTo(p, 103)
        ctx.lineTo(p + 28, 42)
        ctx.lineTo(p + 52, 42)
        ctx.lineTo(p + 24, 103)
        ctx.fill()
      }
    }
    ctx.font = '900 398px Arial,sans-serif'
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#fff6db'
      ctx.fillText(serial[i], 220 + 296 * i, 460)
      ctx.fillStyle = '#19160f'
      ctx.fillText(serial[i], 216 + 296 * i, 454)
    }
    for (let i = 0; i < 8600; i++) {
      ctx.fillStyle = i % 3 ? '#1d170f37' : '#fff3d038'
      ctx.fillRect((i * 239 % 8191) / 8, (i * i * 41 % 8191) / 16, i % 32 ? 3 : 38, 1.5)
    }
    return c
  }

  function socket(ctx, x, y, radius, state, index) {
    const color = state.colors[index]
    const cut = state.cut & (1 << index)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(radius / 64, radius / 64)
    for (const [r, fill] of [[64, '#171411'], [60, cut ? '#68ecad' : color],
      [51, state.active && !cut ? color : '#141619']]) {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, turn)
      ctx.fill()
    }
    const glass = ctx.createLinearGradient(-7,-57,0,57)
    glass.addColorStop(0,'#fff8cd88')
    glass.addColorStop(.24,'#ffffff0d')
    glass.addColorStop(.48,'#ffffff00')
    glass.addColorStop(.89,'#14080116')
    glass.addColorStop(1,'#0805047a')
    ctx.fillStyle = glass
    ctx.fill()
    ctx.fillStyle = cut ? '#8df9c4' : state.active ? '#0a0a09' : '#fffaf0'
    ctx.textAlign = 'center'
    ctx.font = '900 89px Arial,sans-serif'
    ctx.fillText(String(index + 1), 0, 32)
    ctx.restore()
  }

  // Systemlampan i centrum av instrumentet byter både symbol och färg.
  function instrument(ctx, state) {
    const fail = state.status === 'lost', won = state.status === 'won'
    const color = won ? '#57f5ab' : fail ? '#ff4a26' : modules[state.module]
    ctx.save()
    ctx.fillStyle = '#0c1110'
    ctx.fillRect(0, 0, 128, 128)
    ctx.translate(64, 64)
    ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color
    ctx.shadowBlur = 12
    ctx.lineWidth = 9
    ctx.lineCap = ctx.lineJoin = 'round'
    const line = (...points) => {
      ctx.beginPath()
      for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1])
      ctx.stroke()
    }
    const circle = (x, y, r) => {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, turn)
      ctx.stroke()
    }
    if (won) line(-33,0, -8,24, 34,-23)
    else if (fail) { line(-23,-23,23,23); line(-23,23,23,-23) }
    else if (state.arrow) {
      ctx.scale(state.arrow,1)
      ctx.strokeStyle = ctx.shadowColor = '#ffc24e'
      ctx.lineWidth = 18
      line(-44,0,42,0)
      line(9,-34,43,0,9,34)
      ctx.strokeStyle = '#fff6db'
      ctx.lineWidth = 9
      line(-44,0,42,0)
      line(9,-34,43,0,9,34)
    }
    else switch (state.module) {
      case 'mirror':
        line(0,-39,0,39)
        for(const s of [-1,1]) line(18*s,-21,37*s,-21,18*s,21)
        break
      case 'shadow':
        circle(-22,0,16); line(-6,0,37,0,37,17); line(19,0,19,10); break
      case 'prism':
        line(0,-37,37,26,-37,26,0,-37); line(-40,0,-6,0,29,-17); break
      case 'scope':
        line(-39,21,-24,21,-24,-20,-6,-20,-6,21,10,21,10,-20,28,-20,28,21,39,21); break
      case 'film':
        ctx.strokeRect(-38,-26,76,52)
        for(const x of [-25,24]) for(const y of [-12,12]) ctx.fillRect(x-4,y-4,8,8)
        line(-7,-12,9,0,-7,12,-7,-12); break
      case 'grid':
        for (const p of [-14,14]) { line(-38,p,38,p); line(p,-38,p,38) }
        break
      case 'focus':
        circle(-7,-9,26); line(12,10,34,32); line(-17,-9,3,-9); break
      case 'balance':
        line(0,-37,0,31); line(-12,31,12,31); line(-36,-21,36,-21)
        for(const x of [-25,25]) line(x,-18,x-11,13,x+11,13,x,-18)
        break
      case 'bolts':
        line(-18,-31,18,-31,36,0,18,31,-18,31,-36,0,-18,-31); circle(0,0,11); break
      case 'rings':
        circle(0,0,36);circle(0,0,17);line(0,-36,0,-19);line(17,0,36,0);break
      case 'coolant':
        line(0,-38,-25,2,-23,20,-11,32,11,32,23,20,25,2,0,-38);line(-10,11,-6,18);break
      case 'belts':
        circle(-21,14,16);circle(21,-14,16);line(-30,1,12,-27);line(-12,27,30,-1);break
      case 'lockpick':
        for (const [i,y] of [1,-20,10].entries()) line(i*24-24,-32,i*24-24,y,i*24-14,y)
        line(-34,30,34,30);break
      case 'springs':
        line(0,-40,0,-32,23,-25,-23,-10,23,6,-23,22,0,31,0,38);break
      case 'pulse':
        line(-39,18,-32,18,-32,-18,-21,-18,-21,18,-3,18,-3,-18,32,-18,32,18,39,18);break
      case 'relay':
        circle(-28,12,8);circle(28,12,8);line(-20,6,16,-24);break
      case 'binary':
        ctx.font='900 48px monospace';ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillText('01',0,0);break
      case 'antenna':
        line(-21,33,0,-14,21,33);circle(0,-18,9)
        for(const s of [-1,1]) line(25*s,-35,33*s,-17,28*s,-7)
        break
      case 'patch':
        circle(-29,-20,8);circle(29,20,8);line(-29,-12,-29,6,29,-5,29,12);break
      case 'stamp':
        line(-29,30,-29,11,-9,6,-9,-28,9,-28,9,6,29,11,29,30,-29,30);break
      case 'cascade':
        for(const x of [-25,0,25])for(const y of [-14,14])circle(x,y,7)
        break
      case 'rotor':
        circle(0,0,31); line(-9,-12,22,10,-16,16); break
      case 'slider':
        ctx.strokeRect(-29,-29,21,21);ctx.strokeRect(7,-29,21,21);ctx.strokeRect(-29,7,21,21);break
      case 'trace':
        line(-32,-26,2,-26,2,22,32,22);circle(-33,-26,6);circle(32,22,6);break
      case 'maze':
        line(-31,12,-31,-29,29,-29,29,30,-15,30,-15,-7,9,-7,9,10);break
      case 'crane':
        line(-30,-31,30,-31);line(0,-29,0,0,18,8,18,24,3,33,-16,25,-17,13);break
      case 'rover':
        line(-28,29,-8,0,-18,-24,18,-19,30,-4);line(-30,30,7,30);circle(-8,0,7);break
      case 'sonar':
        circle(0,0,34);circle(-12,10,5);line(0,0,8,-30);line(0,0,29,-10);break
      case 'tune':
        line(-37,2,-26,2,-14,-30,4,30,17,-14,25,2,37,2);break
      case 'sluice':
        line(-27,-27,-27,28,27,28,27,-27);line(-23,0,20,0);break
      case 'tape':
        circle(-19,-8,13);circle(19,-8,13);line(-21,6,21,6);line(-25,25,25,25);break
      case 'ratchet':
        line(-30,22,30,22);line(0,18,17,-31);circle(0,13,9);break
      case 'echo':
        for(const x of [-31,-9,13]) line(x,-24,x+18,0,x,24)
        break
      case 'timers': circle(0,0,37); line(0,-22,0,0,16,9); break
      case 'radar': circle(0,0,38); circle(0,0,16); line(0,0,29,-29); break
      case 'pressure':
        ctx.beginPath()
        ctx.arc(0,10,39,Math.PI*.82,Math.PI*2.18)
        ctx.stroke()
        line(-18,24,18,-8)
        circle(0,9,5)
        break
      case 'gears':
        circle(0,0,29)
        circle(0,0,8)
        for (let i=0;i<8;i++) { line(0,30,0,41); ctx.rotate(turn/8) }
        break
      case 'fuses':
        line(-34,28,-24,11,0,11,13,-13)
        for (let i=0;i<5;i++) {
          const a = i * turn / 5
          line(13+18*Math.cos(a),-13+18*Math.sin(a),13+28*Math.cos(a),-13+28*Math.sin(a))
        }
        break
      case 'punch':
        line(-37,-28,18,-28,37,-9,37,28,-37,28,-37,-28)
        for (const [x,y] of [[-21,-9],[0,-9],[-21,9],[20,9]]) ctx.fillRect(x-5,y-5,10,10)
        break
      case 'radio':
        ctx.fillRect(-6,-6,12,12)
        for (const r of [22,39]) for (const a of [0,Math.PI]) {
          ctx.beginPath()
          ctx.arc(0,0,r,a-.79,a+.79)
          ctx.stroke()
        }
        break
      case 'route': line(-33,32,-33,-2,0,-2,0,-29,32,-29); circle(32,-29,6); break
      case 'signal': line(-41,2,-23,2,-11,-31,9,31,20,2,41,2); break
      case 'pairs': circle(-17,-9,21); circle(17,9,21); break
      case 'safe': ctx.strokeRect(-25,-4,50,37); line(-15,-4,-15,-28,15,-28,15,-4); break
      case 'switches':
        for (const i of [-1,0,1]) {
          line(24*i,-28,24*i,28)
          line(24*i-8,i ? -10 : 10,24*i+8,i ? -10 : 10)
        }
        break
      case 'wires': circle(-21,22,12); circle(21,22,12); line(-14,12,24,-33); line(14,12,-24,-33)
    }
    ctx.restore()
  }

  // Filvisning och TV-skärmar utan fungerande WebGL. I detta läge ritas
  // sidbytet med två vyer och samma läsbara klocka, kabelfärger och skylt.
  function illustration(c, screen, frame, cold) {
    const {state, angle, reduced, now, age, stage} = frame
    const {model, seed, status, seconds} = state
    const {clock, dial, foot, front, instrument: center} = layouts[model]
    const ctx = c.getContext('2d')
    const s = 800 / 2.78
    const dark = '#151516', gold = '#c59d62'
    const rect = (x, y, w, h, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
      else ctx.rect(x, y, w, h)
      ctx.fill()
    }
    const circle = (x, y, r, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, turn)
      ctx.fill()
    }
    const metal = (x, w, stops) => {
      const grad = ctx.createLinearGradient(x, 0, x + w, 0)
      stops.forEach((value,i) => grad.addColorStop(i / (stops.length-1),value))
      return grad
    }
    ctx.clearRect(0,0,800,800)
    if (status === 'lost' && age >= rupture) {
      wreck2D(ctx,screen,age,state)
      if (age < blastDuration) burst2D(ctx,age)
      return
    }
    ctx.save()
    ctx.translate(421, 708)
    ctx.scale(1, .111)
    const shade = ctx.createRadialGradient(0, 0, 30, 0, 0, 337)
    shade.addColorStop(0, '#000000f0')
    shade.addColorStop(.55, '#070304c9')
    shade.addColorStop(1, '#00000000')
    circle(0, 0, 337, shade)
    ctx.restore()
    ctx.save()
    ctx.translate(400, 708 - 800*foot/span)
    ctx.scale(2.78/span,2.78/span)
    const reveal = clamp(stage-2,0,1), safe = clamp(stage-3,0,1)
    const back = Math.cos(angle) < 0
    const width = Math.abs(Math.cos(angle))
    const steel = metal(-302,604,['#302a25','#a68a62','#514534','#151310','#323538','#68737b','#211d1a'])
    const casing = metal(-280,560,['#181718','#514034','#292925','#141516',cold?'#263948':'#232526'])
    const copper = metal(-302,604,['#79412b','#e6a668','#974519','#814532','#ca8053'])
    const release = side=>clamp(stage-(side<0?0:1),0,1)
    const enamel = safe===1 ? '#408963' : '#a0592a'
    const lever = (x,y,side)=>{
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(-side*release(side)*1.37)
      rect(-13,-12,26,68,7,dark)
      rect(-9,-7,18,57,4,'#864027')
      rect(-14,32,28,12,4,gold)
      circle(0,0,9,'#a18c6f')
      ctx.restore()
    }
    if (model === 0) {
      ctx.save()
      ctx.scale(Math.cos(angle), 1)
      ctx.translate(-400,-489)
      const cap = ctx.createLinearGradient(375, 0, 558, 0)
      cap.addColorStop(0, '#472f1c')
      cap.addColorStop(.3, '#dfb87b')
      cap.addColorStop(.6, '#956232')
      cap.addColorStop(1, '#301d0d')
      ctx.lineCap = 'butt'
      ctx.beginPath()
      let x, y
      for (let i = 0; i <= 50; i++) {
        const t = wickLength(state.seconds) * i / 50, u = 1 - t
        x = 460*u**3 + 3*470*u*u*t + 3*570*u*t*t + 658*t**3
        y = 163*u**3 + 3*166*u*t*t + 115*t**3
        ctx.lineTo(x, y)
      }
      for (const [width, stroke] of [[40, dark], [31, '#735336'], [30, '#b99465']]) {
        ctx.lineWidth = width
        ctx.strokeStyle = stroke
        if (width === 30) ctx.setLineDash([9, 13])
        ctx.stroke()
      }
      ctx.setLineDash([])
      if (state.status === 'playing') flare(ctx, x, y, 86, frame.time)
      ctx.save()
      ctx.translate(459, 165)
      ctx.rotate(.21)
      ctx.translate(-459, -165)
      rect(420, 125, 78, 40, 16, dark)
      rect(375, 135, 168, 96, 17, cap)
      for (let i = 0; i < 10; i++) rect(382 + i * 16, 149, 7, 37, 3, '#320c0077')
      rect(356, 193, 205, 39, 18, dark)
      rect(356, 187, 205, 22, 10, cap)
      ctx.restore()
      ctx.restore()
      const shell = ctx.createRadialGradient(-160,-156,0,0,0,285)
      shell.addColorStop(0,'#bc9d76')
      shell.addColorStop(.36,cold ? '#40444a' : '#54493f')
      shell.addColorStop(.84,'#141316')
      shell.addColorStop(1,'#282726')
      circle(0,0,288,steel)
      circle(0,0,284,shell)
      for (const [cy, w] of [[-170,224],[207,194]]) {
        ctx.beginPath()
        ctx.moveTo(-w,cy)
        ctx.quadraticCurveTo(0,cy+18,w,cy)
        ctx.strokeStyle = dark
        ctx.lineWidth = 6
        ctx.stroke()
      }
      rect(-173,252,346,52,15,dark)
      rect(-186,244,372,31,9,steel)
      for (let x=-153;x<=153;x+=34) rect(x-9,248,18,22,3,'#997552')
      for (const side of [-1,1]) {
        const x = side*(286+21*width)
        const slide = side*(46*reveal+15*safe)
        rect(x-41,-77,82,218,40,steel)
        rect(x-32,-69,64,202,31,enamel)
        for(let j=0;j<7;j++) rect(x-32,j*26-51,64,9,3,dark)
        rect(x-38+slide,-58,76,178,33,dark)
        rect(x-31+slide,-51,62,164,26,steel)
        lever(x+slide,7,side)
      }
    } else if (model === 1) {
      ctx.scale(.62 + .38 * width,1)
      for (const x of [-219,219]) rect(x-32,302,64,31,9,dark)
      rect(-157,-376,314,112,23,steel)
      rect(-122,-340,244,76,15,dark)
      for (let i=-5;i<=5;i++) rect(i*19-3,-377,6,40,2,dark)
      rect(-302,-277,604,593,39,steel)
      rect(-281,-260,562,548,31,dark)
      rect(-269,-247,538,523,20,['#444530','#393c2c','#4f432f','#344245'][seed%4])
      for (const x of [-281,281]) for (const side of [-1,1]) {
        rect(x-22,side*129-51,44,102,12,metal(x-22,44,['#191b1d','#9e7149','#241d15']))
        for (const dy of [-43,0,37]) rect(x-24,side*129+dy,48,9,3,gold)
        rect(x-48,side*248-39,96,86,17,steel)
        circle(x,side*248,19,dark)
        circle(x,side*248,12,gold)
      }
      if (!back) for (const side of [-1,1]) {
        for(let j=0;j<5;j++) rect(side*(87+32*j)-12,-252,24,90,7,enamel)
        const x=side*(159+81*reveal+19*safe)
        rect(x-77,-266,154,109,8,casing)
        for(let i=0;i<6;i++) rect(x-57+i*21,-244,10,64,3,dark)
        const hinge = side*(257+52*release(side))
        rect(hinge-19,-119,38,304,9,steel)
        lever(hinge,-41,side)
      }
    } else if (model === 2) {
      const glow = safe===1 ? '#468466' : ['#976337','#47615b','#783b27','#636c68'][seed%4]
      rect(-261,-317,522,675,43,casing)
      rect(-231,-327-21*reveal-11*safe,462,70,21,steel)
      for (let i = -7; i <= 7; i++) {
        const x = i * 33
        rect(x-11,-270,22,109,9,metal(x-11,22,[dark,glow,glow,dark]))
        rect(x-13,-270,26,10,3,copper)
        rect(x-13,-170,26,10,3,copper)
      }
      for (const cy of [-315,-293,-157,283,318])
        rect(-276,cy,552,21,10,steel)
      for (const x of [-299,299]) {
        rect(x-46,-236,92,513,23,metal(x-45,90,[dark,'#976532',dark]))
        rect(x-45,-163,90,365,7,metal(x-45,90,[dark,glow,'#ffffff95',glow,dark]))
        for (const cy of [-165,-100,103,193]) rect(x-48,cy,96,15,6,steel)
        lever(x,-75,Math.sign(x))
      }
      for (const side of [-1,1]) {
        const w = 212-72*release(side)-98*reveal-38*safe
        const x = side<0?-274:274-w
        rect(x,-268,w,103,4,'#211914c7')
        for(let i=0;i<w;i+=17) rect(x+i,-268,6,103,2,'#76624e')
      }
    } else if (model===3) {
      ctx.scale(.54 + .46 * width,1)
      circle(0,-177,188,copper)
      circle(0,-177,171,dark)
      rect(-28,-342,56,81,5,enamel)
      rect(-52,-308-27*reveal-11*safe,104,30,7,copper)
      rect(-326,274,652,59,15,'#48271d')
      rect(-326,301,652,8,3,copper)
      for (const side of [-1,1]) {
        rect(side*246-49,329,98,11,4,dark)
        rect(side*309-24,-45,48,325,15,copper)
        rect(side*310-12,41,24,201,10,dark)
        rect(side*315-47,-55,94,105,14,steel)
      }
      circle(0,0,301,copper)
      circle(0,0,278,dark)
      for (let i=0;i<60;i++) {
        ctx.rotate(turn/60)
        rect(-3,-264,6,i%5 ? 12 : 25,2,gold)
      }
      if (!back) for(const side of [-1,1]) {
        const x = side*147
        circle(x,-169,42,gold)
        circle(x,-169,33,dark)
        for(let j=0;j<8;j++){
          const a=j*turn/8+stage
          circle(x+23*Math.cos(a),-169+23*Math.sin(a),7,gold)
        }
        const door=x+side*(72*release(side)+26*reveal)
        circle(door,-169,44,copper)
        circle(door,-169,32,casing)
        rect(door-14,-174,28,9,1,gold)
      }
    } else {
      ctx.scale(.76+.24*width,1)
      for(let j=-2;j<=2;j++) {
        const y=j*113-58
        const red=ctx.createLinearGradient(0,y,0,y+119)
        for (const [k,v] of [[0,'#781b10'],[.24,'#ed5a33'],[.6,'#ad2c19'],[1,'#46150d']]) red.addColorStop(k,v)
        rect(-322,y,644,119,24,red)
        for (const side of [-1,1]) {
          rect(side*306-5,y+5,10,108,5,'#87301b')
          for(let k=0;k<8;k++) rect(side*303-5,y+7+12*k,13,4,0,'#ffb58077')
        }
      }
      for (const side of [-1,1]) {
        rect(side*243-47,262,94,47,7,dark)
        rect(side*257-24,-290,48,586,10,casing)
        for(let j=0;j<32;j++) for(const x of [-15,15])
          rect(side*257+x,-282+j*18,3,9,1,gold)
        rect(side*264-27,-60,54,112,11,steel)
        lever(side*264,-29,side)
        if(!back) {
          rect(side*184-29,-187,58,52,5,enamel)
          rect(side*(184+58*reveal)-29,-187,58,52,5,casing)
        }
      }
    }

    ctx.save()
    ctx.translate(Math.sin(angle) * (back?-1:1) * 144,0)
    ctx.scale(Math.max(.01,width),1)
    if (back) {
      rect(-209,-111,418,237,19,dark)
      rect(-202,-104,404,217,14,steel)
      ctx.drawImage(state.plate,-182,-85,364,182)
    } else {
      const cy = s*(.096*dial-center)
      circle(0,cy,model ? 62 : 44,steel)
      if(model===4) {
        circle(0,cy,90,gold)
        circle(0,cy,82,'#f4dfb9')
        ctx.save()
        ctx.translate(0,cy)
        for(let i=0;i<60;i++) {
          ctx.rotate(turn/60)
          rect(-2,-79,4,i%5 ? 7 : 16,0,dark)
        }
        ctx.rotate(seconds*turn/60)
        rect(-4,-76,8,68,2,'#9b211b')
        ctx.restore()
      }
      if (model === 1 || model === 2) {
        circle(0,cy,57,dark)
        ctx.save()
        ctx.translate(0,cy)
        for (let i=0;i<36;i++) {
          ctx.rotate(turn/36)
          rect(-2,-54,4,i%3 ? 6 : 12,1,i%12===0 ? gold : '#cbbda3')
        }
        ctx.restore()
      }
      circle(0,cy,38,dark)
      ctx.save()
      ctx.translate(-33,cy-33)
      ctx.scale(66/128,66/128)
      ctx.beginPath()
      ctx.arc(64,64,64,0,turn)
      ctx.clip()
      instrument(ctx,state)
      ctx.restore()
      const lights = model===3 ? [-91,-56,56,91] : [-150,-106,106,150]
      for (const [j,x] of lights.entries()) {
        rect(x-16,cy-10,32,23,8,dark)
        rect(x-12,cy-6,24,15,6,j < Math.round(4*state.progress) ? '#59efb9'
          : status === 'playing' && j === Math.round(4*state.progress) ? modules[state.module] : '#342e24')
      }
      const py = s*(.096*front-clock)
      rect(-243,py-108,486,222,39,dark)
      rect(-238,py-106,476,211,37,steel)
      rect(-232,py-97,464,195,31,'#1a1815')
      rect(-198,py-85,396,170,11,dark)
      ctx.drawImage(screen,-191,py-79,382,158)
      for (const x of [-214,214]) for (const offset of [-73,73]) {
        circle(x,py+offset,11,gold)
        rect(x-7,py+offset-2,14,4,2,dark)
      }
      ctx.lineCap = 'round'
      const first = cable(state, 0)
      const w = s * Math.abs(model === 3 ? first.end : first.x)
      const bar = s * (model === 3 ? .096 * first.depth - first.bottom : .096 * first.base - first.top)
      rect(-w-24,bar-20,2*w+48,38,12,model === 3 ? copper : steel)
      if (model === 1) for (const x of [-130,130]) rect(x-104,243,208,37,8,copper)
      state.colors.forEach((color,i) => {
        const wire = cable(state,i)
        const cut = state.cut & (1 << i)
        const elapsed = reduced ? Infinity : now - state.cutAt[i]
        const open = cut ? recoil(elapsed) : 0
        const point = (t,side) => {
          const [x,y,z] = wire.point(t,side*open)
          return [s*x,s*(.096*z-y)]
        }
        const [x,y] = point(0,0)
        const [bx,by] = point(1,0)
        circle(bx,by,22,dark)
        circle(bx,by,18,gold)
        for (const side of cut ? [-1,1] : [0]) {
          ctx.beginPath()
          for (let k=0;k<=16;k++) ctx.lineTo(...point(cut ? (1-side)/4+k/32 : k/16,side))
          for (const [w, stroke] of [[33,'#04030460'],[26,'#0e0b0c'],[21,color],[5,'#fff6']]) {
            ctx.lineWidth = w
            ctx.strokeStyle = stroke
            ctx.stroke()
          }
          if (cut) circle(...point(.5,side),5,'#ffc075')
        }
        if (cut && elapsed < .32) flare(ctx,...point(.5,0),60,elapsed)
        socket(ctx,x,y,29,state,i)
      })
    }
    ctx.restore()
    ctx.restore()
    if (status === 'lost') burst2D(ctx,age)
    if (frame.puff) {
      ctx.save()
      ctx.translate(400,400)
      ctx.scale(800/span,800/span)
      ctx.globalCompositeOperation = 'screen'
      for (let i=0;i<5;i++) {
        const cloud = steam(i,age)
        if (!cloud) continue
        ctx.globalAlpha = cloud.alpha
        ctx.drawImage(cloudMaps()[1],cloud.x-cloud.r,-cloud.y-cloud.r,2*cloud.r,2*cloud.r)
      }
      ctx.restore()
    }
  }

  // Repad svartlack och porig gjutjärnsyta. En enda gråskaletextur står för
  // pigment, glans och relief. Samma struktur vid varje omgång.
  function casting(T) {
    const c = canvas(1024, 1024)
    const ctx = c.getContext('2d')
    let seed = 127
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
    const noise = canvas(1024, 1024)
    const n = noise.getContext('2d')
    const pixels = n.createImageData(1024, 1024)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = 255 * random()
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
      pixels.data[i + 3] = 255
    }
    n.putImageData(pixels, 0, 0)
    for (const [size, weight] of [[16, 1], [64, .5], [256, .35], [1024, .45]]) {
      ctx.globalAlpha = weight
      ctx.drawImage(noise, 0, 0, size, size, 0, 0, 1024, 1024)
    }
    ctx.lineWidth = .7
    for (let i = 0; i < 3500; i++) {
      const x = 1024 * random(), y = 1024 * random()
      const d = 2 + 34 * Math.pow(random(), 18)
      ctx.strokeStyle = i % 2 ? '#f5f5f5' : '#090909'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + d, y + d * (random() - .5))
      ctx.stroke()
    }
    const texture = new T.CanvasTexture(c)
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    texture.repeat.set(2, 1)
    return texture
  }

  // Ett varmt fönster till vänster och ett kallare kantljus bakifrån.
  function studio(T, cold) {
    const sky = canvas(512, 256)
    const ctx = sky.getContext('2d')
    const ground = ctx.createLinearGradient(0, 0, 0, 256)
    for (const [stop, color] of [[0, cold ? '#8dabb5' : '#9a8872'], [.45, cold ? '#253844' : '#483c33'],
      [.66, '#191716'], [1, cold ? '#1e2b30' : '#28180c']])
      ground.addColorStop(stop, color)
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, 512, 256)
    for (const x of [3, 35, 67]) {
      ctx.fillStyle = '#ffdda9'
      ctx.fillRect(x, 35, 28, 64)
      ctx.fillRect(x, 102, 28, 21)
    }
    ctx.fillStyle = cold ? '#99d6ff' : '#b4d7d9'
    ctx.fillRect(226, 29, cold ? 65 : 22, 107)
    ctx.fillStyle = '#a48266'
    ctx.fillRect(350, 60, 83, 10)
    const environment = new T.CanvasTexture(sky)
    environment.colorSpace = T.SRGBColorSpace
    environment.mapping = T.EquirectangularReflectionMapping
    return environment
  }

  // Mjuk ocklusion under varje fot och diffus kastskugga åt höger. En delad
  // textur i bordsplanet ger rätt perspektiv utan en andra rendering av scenen.
  function tableShadow(T) {
    const c = canvas(256, 256)
    const ctx = c.getContext('2d')
    const shadow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    shadow.addColorStop(0, '#040201ff')
    shadow.addColorStop(.44, '#060402ee')
    shadow.addColorStop(.69, '#0805048c')
    shadow.addColorStop(.84, '#0b09072f')
    shadow.addColorStop(1, '#100b0600')
    ctx.fillStyle = shadow
    ctx.fillRect(0, 0, 256, 256)
    return new T.CanvasTexture(c)
  }

  // Halvorna behåller sin geometri och delar tangent vid mitten. Vid ett
  // klipp flyttas enbart hörnen i den kabeln, med samma fjäderkurva i reservvyn.
  function halfCable(kit, wire, model, side, rubber) {
    const {T, node, group, mesh, cylinder, black, tip, shade} = kit
    const rows = 16, around = 12
    const tube = new T.CylinderGeometry(1, 1, 1, around, rows, true)
    const shadow = new T.PlaneGeometry(1, 1, 4, rows)
    const colors = []
    for (let i = 0; i <= rows; i++) {
      for (const alpha of [0,.28,.59,.28,0]) colors.push(0,0,0,alpha)
    }
    shadow.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
    mesh(node, tube, rubber)
    mesh(node, shadow, shade)
    const cap = group(node)
    cylinder(cap, wire.radius, .009, 0, black, around)
    cylinder(cap, wire.radius * .46, .025, .014, tip, 8)
    const normal = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3()
    const out = new T.Vector3(), center = new T.Vector3()
    const axis = new T.Vector3(0,1,0)
    const path = t => {
      const start = wire.point(t)
      const end = wire.point(t, side)
      return start.map((p, i) => mix(p, end[i], last))
    }
    let last = -1
    return (open) => {
      if (open === last) return
      last = open
      cap.visible = open > .05
      for (let i = 0; i <= rows; i++) {
        const t = (side === 1 ? 0 : .5) + .5 * i / rows
        center.fromArray(path(t))
        up.fromArray(path(t - .001)).sub(normal.fromArray(path(t + .001))).normalize()
        right.set(up.y, -up.x, 0).normalize()
        out.crossVectors(right, up)
        for (let j = 0; j <= around; j++) {
          const index = i * (around + 1) + j
          const a = turn * j / around
          normal.copy(out).multiplyScalar(Math.cos(a)).addScaledVector(right, Math.sin(a))
          tube.attributes.normal.setXYZ(index, normal.x, normal.y, normal.z)
          normal.multiplyScalar(wire.radius).add(center)
          tube.attributes.position.setXYZ(index, normal.x, normal.y, normal.z)
        }
        // Kontaktskuggan följer höljet, inte sladdens avstånd från kameran.
        for (let j = 0; j <= 4; j++) {
          const x = center.x + .028 + wire.radius * (j - 2)
          const y = center.y - .033
          const z = surfaceAt(model, x, y) + .008
          shadow.attributes.position.setXYZ(i * 5 + j, x, y, z)
        }
        if (side === 1 ? i === rows : i === 0) {
          cap.position.copy(center)
          cap.quaternion.setFromUnitVectors(axis, up.multiplyScalar(-side))
        }
      }
      tube.attributes.normal.needsUpdate = tube.attributes.position.needsUpdate = true
      shadow.attributes.position.needsUpdate = true
      tube.computeBoundingSphere()
      shadow.computeBoundingSphere()
    }
  }

  function buildWires(kit, state) {
    const {T, node, mesh, group, plate, cylinder, ring, texture, brass, black, nickel, steel, repeat} = kit
    const routes = state.colors.map((_, i) => cable(state, i))
    const first = routes[0]
    if (state.model !== 3) {
      const rail = group(node, 0, first.top + .032, first.base)
      const width = Math.abs(first.x) * 2 + .159
      plate(rail, width, .15, .043, .392, .021, -.382, steel)
      plate(rail, width, .126, .035, .039, .017, .015, black)
    } else {
      const rail = group(node, 0, first.bottom, first.depth)
      plate(rail, Math.abs(first.end)*2+.14, .086, .022, .093, .015, -.085, brass)
    }
    if (state.model === 1) {
      for (const sign of [-1, 1]) {
        const base = group(node, .454 * sign, first.bottom)
        plate(base, .737, .113, .034, .084, .019, .603, brass)
        plate(base, .698, .075, .021, .051, .012, .657, black)
      }
    }
    repeat(node, state.count, (part, i) => {
      const {end, bottom, depth} = routes[i]
      part.position.set(end, bottom, depth)
      part.rotation.x = state.model === 3 ? 1.84 : 1.093
    }, socketBase => {
      cylinder(socketBase, .078, .104, 0, black, 8)
      cylinder(socketBase, .072, .065, .035, nickel, 8)
      ring(socketBase, .054, .012, .067, brass)
      cylinder(socketBase, .045, .023, .074, black, 14)
    })
    repeat(node, state.count, (part, i) => {
      const {x, top, base} = routes[i]
      part.position.set(x, top, base)
      part.rotation.x = Math.PI / 2
    }, socketHead => {
      cylinder(socketHead, .105, .21, -.018, black, 24)
      cylinder(socketHead, .103, .061, .096, brass, 24)
      ring(socketHead, .099, .008, .127, nickel)
    })

    const spark = canvas(128, 128)
    flare(spark.getContext('2d'), 64, 64, 64, .4)
    const glint = texture(spark)
    const tip = new T.MeshStandardMaterial({color: 0xffc274, emissive: 0x7d3612, metalness: .48})
    const shade = new T.MeshBasicMaterial({transparent: true, vertexColors: true, depthWrite: false, side: T.DoubleSide})
    const parts = {...kit, tip, shade}
    const wires = state.colors.map((color, i) => {
      const wire = routes[i]
      const {x, top, base} = wire
      const rubber = new T.MeshPhysicalMaterial({color, roughness: .34, metalness: .042,
        clearcoat: .57, clearcoatRoughness: .24, envMapIntensity: 1.36, emissive: color})
      const topPiece = halfCable(parts, wire, state.model, 1, rubber)
      const bottomPiece = halfCable(parts, wire, state.model, -1, rubber)
      const label = canvas(128, 128)
      const map = texture(label)
      mesh(node, new T.CircleGeometry(.098, 32), new T.MeshBasicMaterial({map}), x, top, base + .132)
      const spray = new T.Sprite(new T.SpriteMaterial({map: glint, depthWrite: false}))
      spray.position.fromArray(wire.point(.5))
      spray.position.z += .137
      node.add(spray)
      let last
      return ({state, now, reduced}) => {
        const cut = !!(state.cut & (1 << i))
        const age = reduced ? Infinity : now - state.cutAt[i]
        const open = cut ? recoil(age) : 0
        topPiece(open)
        bottomPiece(open)
        spray.visible = cut && age < .32
        if (spray.visible) {
          spray.material.opacity = 1 - age / .32
          spray.scale.setScalar(.17 + age * 1.15)
        }
        rubber.emissiveIntensity = cut ? .045 : state.active ? .28 : .13
        const appearance = +cut + 2 * state.active
        if (last !== appearance) {
          last = appearance
          socket(label.getContext('2d'), 64, 64, 64, state, i)
          map.needsUpdate = true
        }
      }
    })
    return frame => wires.forEach(update => update(frame))
  }

  function buildPanel(kit, state, screen, serial) {
    const {T, node, plate, mesh, group, cylinder, ring, brass, black, nickel, trim, steel, material, texture, repeat} = kit
    const {front, clock, instrument: y, dial, back} = layouts[state.model]

    // Klockan, kontrollamporna och serienumret sitter på samma vridbara kropp.
    const panel = group(node, 0, clock, front)
    kit.clock = panel
    plate(panel, 1.6, .69, .114, .31, .038, -.47, black)
    plate(panel, 1.6, .679, .117, .038, .034, -.158, trim)
    plate(panel, 1.564, .644, .094, .046, .033, -.115, steel)
    plate(panel, 1.36, .558, .03, .014, .014, -.038, black)
    mesh(panel, new T.PlaneGeometry(1.33, .545), new T.MeshBasicMaterial({map: screen}))
    // Rumsreflexen förskjuts över skyddsglaset när kroppen vrids, utan att
    // ändra ljuset i själva siffrorna.
    const glass = new T.MeshStandardMaterial({color:0xb1bcbf,roughness:.165,metalness:.73,
      transparent:true,opacity:.103,depthWrite:false,envMapIntensity:2.1})
    mesh(panel,new T.PlaneGeometry(1.33,.545),glass,0,0,.001)
    const rear = group(node, 0, .04, -back)
    rear.rotation.y = Math.PI
    plate(rear, 1.454, .812, .077, .31, .043, -.43, black)
    plate(rear, 1.403, .773, .06, .063, .035, -.112, brass)
    plate(rear, 1.306, .666, .024, .023, .009, -.039, black)
    mesh(rear, new T.PlaneGeometry(1.268, .634), new T.MeshBasicMaterial({map: texture(serial)}))
    for (const [holder, x, y, z] of [[panel, .739, .255, -.032], [rear, .674, .337, -.009]]) {
      repeat(holder, 4, (screw, i) => {
        const side = i < 2 ? -1 : 1, sign = i % 2 ? -1 : 1
        screw.position.set(side * x, sign * y, z)
        screw.rotation.x = Math.PI / 2
        screw.rotation.y = side * sign * .663
      }, screw => {
        cylinder(screw, .047, .012, 0, black)
        cylinder(screw, .038, .018, .012, nickel, 12)
        ring(screw, .031, .006, .018, brass)
        mesh(screw, new T.BoxGeometry(.061, .004, .011), black, 0, .021)
      })
    }
    const gauge = group(node, 0, y, dial)
    gauge.rotation.x = Math.PI / 2
    cylinder(gauge, .147, .125, -.086, black)
    ring(gauge, .128, .018, -.01, brass)
    const icon = canvas(128, 128)
    const map = texture(icon)
    mesh(node, new T.CircleGeometry(.116, 40), new T.MeshBasicMaterial({map}), 0, y, dial + .006)
    const lights = []
    for (const index of [-2,-1,1,2]) {
      const x = Math.sign(index) * (state.model===3 ? .073 + .117*Math.abs(index) : .231 + .145*Math.abs(index))
      const mount = group(node, x, y - .018, [Math.sqrt(Math.max(.01, 1 - x*x - (y-.018)**2)), .831, 1.027, .475, .955][state.model])
      if (state.model === 3) mount.scale.x = .795
      if (state.model === 0) {
        mount.rotation.y = x * .87
        mount.rotation.x = -.52
      }
      plate(mount, .106, .076, .031, .044, .014, -.019, black)
      const lamp = material(0x534736, .52, .26)
      plate(mount, .089, .052, .019, .01, .008, .038, lamp)
      lights.push(lamp)
    }
    let last
    return ({state}) => {
      const key = state.status + state.module + state.progress + '/' + state.arrow
      if (key === last) return
      last = key
      instrument(icon.getContext('2d'), state)
      map.needsUpdate = true
      const ready = Math.round(state.progress * 4)
      lights.forEach((lamp, i) => lamp.emissive.set(i < ready ? '#59efb9'
        : i === ready && state.status === 'playing' ? modules[state.module] : '#000000'))
    }
  }

  function build(T, buildBody, surface, screen, context, cold) {
    const renderer = new T.WebGLRenderer({canvas: surface, context, antialias: true, alpha: true})
    const scene = new T.Scene()
    const grain = casting(T)
    const shadow = tableShadow(T)
    scene.environment = studio(T, cold)
    const camera = new T.OrthographicCamera(-span/2, span/2, span/2, -span/2, .1, 15)
    camera.position.z = 6

    function light(color, strength, x, y, z) {
      const beam = new T.DirectionalLight(color, strength)
      beam.position.set(x, y, z)
      scene.add(beam)
      return beam
    }
    const windowLight = light(0xffcb98, cold ? 1.8 : 4.08, -4, 4, 2.2)
    light(cold ? 0xb2d9ec : 0xffead1, 1.05, 0, 3, 3)
    light(cold ? 0x85cbff : 0x8ac5cc, cold ? 4.1 : 2.15, 4, 2, -3)
    light(cold ? 0x93afbb : 0xf4943e, .46, -3, -6, -1)
    // Riktiga skuggor under beslag, luckor och sladdar. Spara skuggkartan
    // så länge ingenting har vridits, låsts upp eller klippts.
    renderer.shadowMap.enabled = renderer.capabilities.isWebGL2
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.type = T.PCFShadowMap
    windowLight.castShadow = true
    const cast = windowLight.shadow
    cast.mapSize.set(1024,1024)
    cast.bias = -.00032
    cast.normalBias = .008
    cast.radius = 2.15
    Object.assign(cast.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:12})
    cast.camera.updateProjectionMatrix()

    const group = (parent, x = 0, y = 0, z = 0) => {
      const node = new T.Group()
      parent.add(node)
      node.position.set(x, y, z)
      return node
    }
    const mesh = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const part = new T.Mesh(geometry, material)
      part.castShadow = !material.transparent && !material.isMeshBasicMaterial
      part.receiveShadow = !!material.isMeshStandardMaterial
      parent.add(part)
      part.position.set(x, y, z)
      return part
    }
    // Likadana beslag får dela både geometri och ritanrop. Vid äldre WebGL
    // används vanliga objekt med samma placering i stället för instanser.
    const instancing = renderer.capabilities.isWebGL2 || renderer.extensions.has('ANGLE_instanced_arrays')
    function repeat(parent, count, place, make) {
      if (!instancing) {
        for (let i = 0; i < count; i++) {
          const part = group(parent)
          place(part, i)
          make(part)
        }
        return
      }
      const source = new T.Group()
      make(source)
      source.updateMatrixWorld()
      const copies = Array.from({length: count}, (_, i) => {
        const part = new T.Object3D()
        place(part, i)
        part.updateMatrix()
        return part.matrix
      })
      const transform = new T.Matrix4()
      source.traverse(part => {
        if (!part.isMesh) return
        const batch = new T.InstancedMesh(part.geometry, part.material, count)
        batch.castShadow = part.castShadow
        batch.receiveShadow = part.receiveShadow
        copies.forEach((matrix, i) => batch.setMatrixAt(i, transform.multiplyMatrices(matrix, part.matrixWorld)))
        parent.add(batch)
      })
    }
    const cylinder = (parent, r, h, y, mat, sides = r < .1 ? 24 : 48) =>
      mesh(parent, new T.CylinderGeometry(r, r, h, sides), mat, 0, y)
    const ring = (parent, r, tube, y, mat) => {
      const part = mesh(parent, new T.TorusGeometry(r, tube, r < .2 ? 8 : 10,
        r < .2 ? 32 : r < .6 ? 56 : 80), mat, 0, y)
      part.rotation.x = Math.PI / 2
      return part
    }
    const finishes = new WeakMap()
    const plate = (parent, w, h, r, depth, bevel, z, mat) => {
      const shape = new T.Shape()
      const a = w / 2 - r, b = h / 2 - r
      shape.absarc(a, b, r, 0, turn / 4)
      shape.absarc(-a, b, r, turn / 4, turn / 2)
      shape.absarc(-a, -b, r, turn / 2, 3 * turn / 4)
      shape.absarc(a, -b, r, 3 * turn / 4, turn)
      const geometry = new T.ExtrudeGeometry(shape, {
        depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: r < .05 ? 3 : 6
      })
      if (w>.26 && bevel>.007) {
        // Kantslitaget följer fasningarna och sitter kvar när plåten roterar.
        // Samma ytbehandling delas av alla plåtar av samma metall.
        if (!finishes.has(mat)) {
          const worn = mat.clone()
          worn.vertexColors = true
          finishes.set(mat,worn)
        }
        mat = finishes.get(mat)
        const {normal,position} = geometry.attributes
        const colors = new Float32Array(position.count*3)
        for (let i=0;i<position.count;i++) {
          const x = position.getX(i), y = position.getY(i)
          const edge = Math.abs(normal.getZ(i))
          const wear = 1-Math.abs(2*edge-1)
          const light = 1+wear*(.69+1.53*Math.sin(574*x-171*y)**6)
          colors.fill(light,i*3,i*3+3)
        }
        geometry.setAttribute('color',new T.BufferAttribute(colors,3))
      }
      return mesh(parent,geometry,mat,0,0,z)
    }
    const material = (color, roughness = .6, metalness = .52, relief = .001) =>
      new T.MeshStandardMaterial({color, roughness, metalness, envMapIntensity: 1.37,
        map: grain, bumpMap: grain, bumpScale: relief, roughnessMap: grain})

    const texture = c => {
      const t = new T.CanvasTexture(c)
      t.colorSpace = T.SRGBColorSpace
      return t
    }
    const displayMap = texture(screen)
    let displayKey

    let device

    function release(root) {
      const materials = new Set(), maps = new Set(), geometries = new Set()
      root.traverse(part => {
        if (part.isInstancedMesh) part.dispose()
        if (part.geometry && !part.isSprite) geometries.add(part.geometry)
        if (part.material) materials.add(part.material)
      })
      geometries.forEach(geometry => geometry.dispose())
      for (const mat of materials) {
        if (mat.map && mat.map !== displayMap && mat.map !== grain && mat.map !== shadow) maps.add(mat.map)
        if (mat.emissiveMap) maps.add(mat.emissiveMap)
        mat.dispose()
      }
      maps.forEach(t => t.dispose())
    }

    // Behåll GPU-kontext, ljussättning och klocka även när nästa runda byter kropp.
    function assemble(state) {
      if (device) {
        scene.remove(device.root)
        release(device.root)
      }
      const layout = layouts[state.model]
      const root = group(scene), table = group(root, 0, bench)
      const node = group(table, 0, layout.foot)
      // Skuggorna under sulorna roterar med modellen. Lampan på väggen
      // står still så den breda skuggan behåller sin riktning genom hela varvet.
      const spot = (parent, x, y, z, w, d, opacity) => {
        const mat = new T.MeshBasicMaterial({map: shadow, transparent: true, opacity,
          depthWrite: false, side: T.DoubleSide})
        mesh(parent, new T.PlaneGeometry(w, d), mat, x, y, z).rotation.x = -Math.PI / 2
      }
      spot(table, .194, -.005, -.248, 2.636, 2.028, .69)
      spot(table, 0, -.004, 0, 2.47, 2.028, .76)
      const contact = (x, z, w, d) => spot(node, x, -layout.foot, z, w, d, .99)

      const steel = material(0x393834, .72, .58, .0011)
      const brass = material(0xcd9a52, .6, .78)
      const copper = material(0x755337, .8)
      const trim = material(0x72685a, .72)
      const black = material(0x131414, 1, .12)
      const nickel = material(0x958877, .62, .76)

      const kit = {T, node, loose: [], material, mesh, group, cylinder, plate, ring, flare, canvas, texture, repeat,
        wickLength, brass, copper, black, steel, nickel, trim, shadow, contact}
      const body = buildBody(kit, state)
      const panel = buildPanel(kit, state, displayMap, state.plate)
      const wires = buildWires(kit, state)
      const warning = new T.PointLight(0xff3722, .5, 1.04)
      node.add(warning)
      warning.position.set(0, layout.clock + .34, layout.front + .092)
      return {key: state.key, root, table, node, kit, layout, body, panel, wires, warning}
    }

    return {
      draw(frame) {
        const {state, angle, tilt, stage} = frame
        if (device?.key !== state.key) device = assemble(state)
        const {layout, table, node, warning, body, wires, panel} = device
        const loss = state.status === 'lost'
        // Ingen automatisk kamerarörelse. Båda axlarna passerar kontaktpunkten.
        table.rotation.x = pitch + tilt
        node.rotation.y = angle + layout.yaw * (.5 + .5 * Math.cos(angle))
        const movingWire = !frame.reduced && state.cutAt.some(t=>frame.now-t<.58)
        const shadowKey = [tilt,angle,stage,state.cut,movingWire,loss].join('/')
        if (movingWire || shadowKey !== device.shadowKey) {
          renderer.shadowMap.needsUpdate = true
          device.shadowKey = shadowKey
        }
        warning.intensity = state.seconds <= 15 ? .164 : .067
        warning.color.set(state.status === 'won' ? 0x00ff95 : 0xff351f)
        if (displayKey !== state.displayKey) {
          displayKey = state.displayKey
          displayMap.needsUpdate = true
        }
        body(frame)
        panel(frame)
        wires(frame)
        if (loss && !device.blast) device.blast = buildBlast(device.kit, device.root, state)
        device.blast?.(frame)
        table.visible = node.visible
        if (frame.puff && !device.vapour) {
          const map = texture(cloudMaps()[1])
          device.vapour = Array.from({length:5},()=>{
            const sprite = new T.Sprite(new T.SpriteMaterial({map, blending:T.AdditiveBlending, depthWrite:false}))
            device.root.add(sprite)
            return sprite
          })
        }
        device.vapour?.forEach((sprite,i)=>{
          const cloud = frame.puff && steam(i,frame.age)
          sprite.visible = !!cloud
          if (!cloud) return
          sprite.position.set(cloud.x,cloud.y,1.53)
          sprite.scale.setScalar(2*cloud.r)
          sprite.material.opacity = cloud.alpha
          sprite.material.rotation = cloud.rotation
        })
        renderer.render(scene, camera)
      },
      resize(side) {
        renderer.setSize(side, side, false)
      },
      destroy() {
        release(scene)
        cast.dispose()
        scene.environment.dispose()
        grain.dispose()
        shadow.dispose()
        displayMap.dispose()
        renderer.dispose()
        if (!context.isContextLost()) renderer.forceContextLoss()
      }
    }
  }

  // Varm gas och sot får samma ojämna kanter i WebGL och reservvyn.
  // Två små texturer, ritade lokalt en gång när de först behövs.
  let clouds
  function cloudMaps() {
    if (clouds) return clouds
    const n = 192
    const noise = canvas(n, n), field = noise.getContext('2d')
    for (const cell of [5, 11, 23, 47, 95]) {
      const tile = canvas(cell, cell)
      const ctx = tile.getContext('2d')
      const pixels = ctx.createImageData(cell, cell)
      for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i] = Math.random() * 255
        pixels.data[i + 3] = 255
      }
      ctx.putImageData(pixels, 0, 0)
      field.globalAlpha = cell === 5 ? 1 : Math.sqrt(2.5 / cell)
      field.drawImage(tile, 0, 0, n, n)
    }
    const mask = field.getImageData(0, 0, n, n).data
    clouds = [
      [[104,22,4],[214,47,5],[255,110,7],[255,190,43],[255,235,142],[255,249,211]],
      [[30,24,24],[56,45,41],[83,73,66],[132,115,98],[187,163,138]]
    ].map((stops, smoke) => {
      const texture = canvas(n, n), c = texture.getContext('2d')
      const image = c.createImageData(n, n)
      for (let i = 0; i < n*n; i++) {
        const x = (2 * (i % n) + 1) / n - 1
        const y = (2 * Math.floor(i / n) + 1) / n - 1
        const grit = mask[i * 4] / 255 - .5
        const edge = 1 - Math.hypot(x, y)
        const density = edge + grit * .81
        const v = smoke ? .49 + grit * 1.65 - x * .17 - y * .21 : density + grit * .65 + .04
        const p = clamp(v, 0, .999) * (stops.length - 1)
        const index = Math.floor(p)
        for (let k = 0; k < 3; k++)
          image.data[4*i+k] = mix(stops[index][k], stops[index+1][k], p-index)
        image.data[4*i+3] = 255 * clamp(edge * 5, 0, 1) * clamp(density * 4, 0, 1)
      }
      c.putImageData(image, 0, 0)
      return texture
    })
    return clouds
  }

  // Enstaka lyckade rundor avslutas med en liten pysning från ett öppet lock.
  function steam(i,age) {
    const t = (age-.18-i*.069)/1.04
    if (t<=0 || t>=1) return null
    return {x:.63+.103*Math.sin(i*2.39+2*t)*t+.134*t, y:.55+.665*t,
      r:.052+.217*t, alpha:.68*Math.sin(t**.62*Math.PI), rotation:i+t*(i%2?.91:-.77)}
  }

  // Gasen expanderar i flera riktningar. Röken stiger långsammare.
  const hotCount = 26, cloudCount = 45
  function plume(i, age) {
    const smoke = i >= hotCount
    const a = i * 2.4
    const t = age - (smoke ? .465 + i % 5 * .051 : i * .005)
    if (t <= 0) return null
    const length = smoke ? 1.40 + i % 5 * .13 : .96 + i % 4 * .083
    const life = t / length
    if (life >= 1) return null
    const amount = 1 - (1 - Math.min(1, t / (smoke ? .67 : .234))) ** 3
    const spread = i === 0 ? 0 : (.615 + .334 * Math.sin(i * 5.26)) * amount
    const size = i === 0 ? 2.765 : smoke ? 1.68 - spread * .46 : 2.01 - spread * .74
    const opacity = smoke ? .82 * Math.sin(Math.PI * life ** .65) : clamp((1 - life) * 2.15, 0, 1)
    const x = spread * Math.cos(a) + .09 * Math.sin(t * 3 + a) * life
    const y = spread * Math.sin(a) + (smoke ? life * .86 : life * life * .41)
    const room = 1.39 - Math.max(Math.abs(x),Math.abs(y))
    if (room <= 0) return null
    return {
      x, y,
      z: (smoke ? .38 : .79) + .86 * Math.cos(i * 1.3) * amount,
      size: Math.min(size * amount, 2 * room),
      alpha: opacity,
      rotation: a + (i % 2 ? .98 : -.82) * life
    }
  }

  // En bit följer en kastbana, studsar en gång och blir kvar på bänken.
  function flight(age, speed, floor) {
    const gravity = 12
    const impact = (speed + Math.sqrt(speed * speed - 2 * gravity * floor)) / gravity
    const t = Math.max(0, age - .106)
    const v = (gravity * impact - speed) * .23
    const after = Math.min(t - impact, 2 * v / gravity)
    const y = t < impact ? t * (speed - .5 * gravity * t) : floor + after * (v - .5 * gravity * after)
    return {y, u: clamp(t / impact, 0, 1), spin: Math.min(t, impact + 2 * v / gravity)}
  }

  function debris(i, age) {
    const {y, u, spin} = flight(age, 2.48 + 2.42 * Math.sin(i * 7.25), -1.134 + .026 * Math.cos(i))
    const distance = (i % 2 ? 1 : -1) * (.2 + .941 * (i % 7) / 6)
    return {x: distance * (1 - (1 - u) ** 2), y, z: .89 * Math.cos(i * 1.86),
      angle: spin * (i % 2 ? 1 : -1) * (4 + i % 7)}
  }

  function glassCracks() {
    const c = canvas(512, 210), ctx = c.getContext('2d')
    const shade = ctx.createLinearGradient(0, 0, 0, 210)
    shade.addColorStop(0, '#0f0b0cf5')
    shade.addColorStop(.24, '#190c0526')
    shade.addColorStop(.7, '#22110b00')
    shade.addColorStop(1, '#000b')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 512, 210)
    for (const [x, y, sign] of [[22,33,1],[484,165,-1],[350,2,1]]) {
      for (let j = 0; j < 5; j++) {
        ctx.beginPath()
        ctx.moveTo(x,y)
        for (let k = 1; k < 6; k++) {
          const a = (j - 2) * .82 + .094 * Math.sin(k * 53 + j)
          const r = sign * k * (j % 2 ? 10 : 24)
          ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
        }
        ctx.lineWidth = 3
        ctx.strokeStyle = '#0906079c'
        ctx.stroke()
        ctx.lineWidth = 1
        ctx.strokeStyle = '#f9c4a99e'
        ctx.stroke()
      }
    }
    return c
  }

  function wreck2D(ctx, screen, age, state) {
    ctx.save()
    ctx.translate(400,359)
    ctx.scale(800/2.78,800/2.78)
    ctx.save()
    ctx.translate(0,1.255)
    ctx.scale(1,.097)
    const shadow = ctx.createRadialGradient(0,0,0,0,0,1.32)
    shadow.addColorStop(0,'#000')
    shadow.addColorStop(.55,'#000a')
    shadow.addColorStop(1,'#0000')
    ctx.fillStyle = shadow
    ctx.fillRect(-1.32,-1.32,2.64,2.64)
    ctx.restore()
    for (let i = 0; i < 21; i++) {
      const p = debris(i, age)
      ctx.save()
      ctx.translate(p.x,-p.y)
      ctx.rotate(p.angle)
      ctx.fillStyle = i % 4 ? '#25211c' : '#aa6d2d'
      ctx.strokeStyle = '#58432c'
      ctx.lineWidth = .015
      ctx.fillRect(-.14,-.058,.28,.116)
      ctx.strokeRect(-.14,-.058,.28,.116)
      ctx.restore()
    }
    const {y,u} = flight(age,2.1,-.825)
    ctx.save()
    ctx.translate(0,-y)
    ctx.rotate(.17*u)
    ctx.fillStyle = '#161412'
    ctx.strokeStyle = '#87603d'
    ctx.lineWidth = .043
    ctx.fillRect(-.8,-.35,1.6,.7)
    ctx.strokeRect(-.8,-.35,1.6,.7)
    ctx.drawImage(screen,-.67,-.275,1.34,.55)
    state.cracks ??= glassCracks()
    ctx.drawImage(state.cracks,-.67,-.275,1.34,.55)
    ctx.restore()
    ctx.restore()
  }

  function burst2D(ctx, age) {
    ctx.save()
    ctx.translate(400,400)
    ctx.scale(800/2.78,800/2.78)
    const maps = cloudMaps()
    for (let i = 0; i < cloudCount; i++) {
      const p = plume(i,age)
      if (!p) continue
      ctx.save()
      ctx.translate(p.x,-p.y)
      ctx.rotate(p.rotation)
      ctx.globalAlpha = p.alpha
      ctx.drawImage(maps[+(i>=hotCount)],-p.size/2,-p.size/2,p.size,p.size)
      ctx.restore()
    }
    if (age < .73) {
      ctx.globalAlpha = 1-age/.73
      flare(ctx,0,0,1.36,age)
    }
    ctx.restore()
  }

  // Tidspanelen och modellens egna beslag blir kvar efter smällen. Delarna
  // delar material och geometri med den hela modellen tills rundan stängs.
  function buildBlast(kit, parent, state) {
    const {T, node, group, mesh, material, texture, brass, black, steel, nickel} = kit
    const effect = group(parent)
    effect.scale.setScalar(span / 2.78)
    const remains = group(effect)
    remains.position.y = .142
    const lamp = new T.PointLight(0xff742b, 1, 3.2)
    effect.add(lamp)
    const clock = kit.clock.clone()
    remains.add(clock)
    const cracks = new T.MeshBasicMaterial({map: texture(glassCracks()), transparent: true, depthWrite: false})
    mesh(clock, new T.PlaneGeometry(1.33,.545), cracks, 0, 0, .002)
    const contact = new T.SpriteMaterial({map: kit.shadow, depthWrite: false})
    const scorch = new T.Sprite(contact)
    scorch.position.set(0, -1.222, -1.12)
    scorch.scale.set(2.40,.27,1)
    remains.add(scorch)
    // Kortare avbrutna kablar följer panelens rotation.
    for (const sign of [-1,1]) {
      const shade = new T.Sprite(contact)
      shade.position.set(sign*.88,-1.238,-1.11)
      shade.scale.set(.938,.196,1)
      remains.add(shade)
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(sign*.61,.099,-.187), new T.Vector3(sign*.78,.25,-.155),
        new T.Vector3(sign*.987,.302,-.21), new T.Vector3(sign*1.08,.04,-.184)
      ])
      mesh(clock, new T.TubeGeometry(curve,19,.028,8),material(state.colors[sign<0?0:1],.82,.06))
      mesh(clock, new T.SphereGeometry(.024,8,6),brass,sign*1.08,.04,-.184)
    }

    const loose = kit.loose.map(spec => {
      const part = spec.part.clone()
      part.position.set(0, -(spec.pivot || 0), 0)
      part.rotation.set(0,0,0)
      const holder = group(remains)
      holder.scale.setScalar(spec.scale || 1)
      holder.add(part)
      return {...spec, holder}
    })
    const burnt = material(0x302722,.96,.46)
    const bits = Array.from({length: 32}, (_,i) => {
      const piece = group(remains)
      if (i%4 === 0) {
        const shell = new T.BoxGeometry(.326,.182,.028,5,2)
        const p = shell.attributes.position
        for (let j = 0; j < p.count; j++)
          p.setZ(j,p.getZ(j) + 1.94 * p.getX(j)**2 + .76 * p.getY(j)**2)
        shell.computeVertexNormals()
        mesh(piece,shell,burnt)
      } else if (i%4 === 1) {
        mesh(piece, new T.CylinderGeometry(.076,.076,.087,6), brass)
        mesh(piece, new T.CylinderGeometry(.036,.036,.164,10), black, 0,-.077)
      } else if (i%4 === 2) {
        mesh(piece, new T.TorusGeometry(.098,.027,6,16,4.9), nickel)
      } else {
        mesh(piece, new T.BoxGeometry(.257,.064,.186),steel)
        mesh(piece, new T.BoxGeometry(.23,.015,.11),black,0,.033)
      }
      return piece
    })

    const fumes = []
    const trail = new T.BufferGeometry()
    const vertices = new T.BufferAttribute(new Float32Array(112 * 9), 3)
    trail.setAttribute('position', vertices)
    const embers = mesh(effect, trail, new T.MeshBasicMaterial({
      color:0xffe185,transparent:true,depthWrite:false,side:T.DoubleSide
    }))
    embers.frustumCulled = false
    embers.renderOrder = 2
    function makeFumes() {
      const maps = cloudMaps().map(texture)
      for (let i=0;i<cloudCount;i++) {
        const material = new T.SpriteMaterial({map: maps[+(i>=hotCount)], depthWrite:false})
        const cloud = new T.Sprite(material)
        effect.add(cloud)
        fumes.push(cloud)
      }
    }
    // En sammanhängande varm tryckvåg med mörkare mitt. Inga upprepade blixtar.
    const halo = canvas(256,256)
    const ctx = halo.getContext('2d')
    const gradient = ctx.createRadialGradient(128,128,0,128,128,128)
    for (const [stop,color] of [[0,'#ffb86700'],[.56,'#ffa33c22'],[.73,'#ffb66c80'],
      [.81,'#ffe7addf'],[.86,'#fff6b8fc'],[.89,'#ffb7418e'],[1,'#ff941100']]) gradient.addColorStop(stop,color)
    ctx.fillStyle = gradient
    ctx.fillRect(0,0,256,256)
    const wave = new T.Sprite(new T.SpriteMaterial({map:texture(halo),blending:T.AdditiveBlending,depthWrite:false}))
    wave.position.z = 1.8
    effect.add(wave)

    return ({age, status}) => {
      effect.visible = status === 'lost'
      remains.visible = lamp.visible = effect.visible && age >= rupture
      node.visible = !remains.visible
      if (!effect.visible) return
      wave.visible = age<.5
      if (wave.visible) {
        wave.scale.setScalar(2.77*(1-(1-age/.5)**4))
        wave.material.opacity = .81*(1-age/.5)
      }
      if (!fumes.length && age < blastDuration) makeFumes()
      contact.opacity = .84 * clamp((age - .42) * 2.4, 0, 1)
      lamp.position.set(0, Math.max(-.99, -.98*age), 1.54)
      lamp.intensity = .21 + 8.6 * Math.min(1, age/.13) * Math.max(0,1-age/1.61) ** 2

      const {y,u} = flight(age,2.1,-.825)
      clock.position.set(.055*u,y,.999)
      clock.rotation.set(.16*u, .64*Math.sin(u*Math.PI), -.17*u)
      loose.forEach(({holder,x,y,rx,rz},i) => {
        const path = flight(age, 3.68-i*.64, y)
        holder.position.set(x*(1-(1-path.u)**2),path.y,.18)
        holder.rotation.set(rx + (1-path.u)*4, (1-path.u)*5, rz+(1-path.u)*Math.sign(x)*turn)
      })
      bits.forEach((piece,i) => {
        const p = debris(i,age)
        piece.position.set(p.x,p.y,p.z)
        piece.rotation.set(p.angle*.46, p.angle*.77, p.angle)
      })
      fumes.forEach((cloud,i) => {
        const p = plume(i,age)
        cloud.visible = !!p
        if (!p) return
        cloud.position.set(p.x,p.y,p.z)
        cloud.scale.setScalar(p.size)
        cloud.material.rotation = p.rotation
        cloud.material.opacity = p.alpha
      })
      embers.visible = age < 1.37
      if (embers.visible) {
        for (let i=0; i<vertices.count/3; i++) {
          const t = Math.max(0,age-.041*(i%9))
          const a = i * 2.399
          const vx = Math.cos(a), vy = Math.sin(a)
          const r = (1-Math.exp(-t*3.1)) * (1.1 + (i%7)*.235)
          const x = vx*r, y = vy*r - 1.94*t*t
          const z = .8 + Math.sin(i*1.367)
          const w = .014 * clamp((r-.32)*3,0,1) * clamp(1-t,0,1) *
            clamp((1.36-Math.max(Math.abs(x),Math.abs(y)))*6,0,1)
          vertices.setXYZ(3*i, x-vy*w,y+vx*w,z)
          vertices.setXYZ(3*i+1, x+vy*w,y-vx*w,z)
          vertices.setXYZ(3*i+2, x-vx*w*19,y-(vy-1.6*t)*w*19,z)
        }
        vertices.needsUpdate = true
      }
    }
  }


  // Mus och pekskärm använder samma vinkel. Användaren kan även välja sida direkt.
  function rotation(container, motion, redraw) {
    let drag, queued, angle = 0, target = 0, side = 0, tilt = 0, targetTilt = 0, locked = false
    function moveTo(a) {
      angle = a
      const next = Math.cos(a) < 0 ? 1 : 0
      if (next === side) return
      side = next
      container.dispatchEvent(new CustomEvent('tickturn', {detail: side, bubbles: true}))
    }
    function glide(a, pitch) {
      cancelAnimationFrame(queued)
      queued = null
      target = a
      targetTilt = pitch
      if (motion.matches) {
        moveTo(a)
        tilt = pitch
      }
      redraw(true)
    }
    function press(event) {
      if (locked || drag || !event.isPrimary || event.button !== 0) return
      const width = container.getBoundingClientRect().width
      if (!width) return
      container.setPointerCapture(event.pointerId)
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY,
        time: event.timeStamp, speed: 0, angle, tilt, width}
      container.style.cursor = 'grabbing'
      target = angle
      targetTilt = tilt
    }
    function move(event) {
      if (event.pointerId !== drag?.id) return
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y
      // Filtrera små avvikelser vid raka svep. Diagonala drag har båda axlarna.
      const axis = (a, b) => Math.sign(a) * Math.max(0, Math.abs(a) - Math.min(9, Math.abs(b) * .18))
      target = drag.angle + axis(dx, dy) * turn * .89 / drag.width
      targetTilt = tilt = clamp(drag.tilt + axis(dy, dx) * .69 / drag.width, -.255, .161)
      const dt = Math.max(8, event.timeStamp - drag.time)
      drag.speed = mix(drag.speed, (target - angle) / dt, .64)
      drag.time = event.timeStamp
      moveTo(target)
      if (!queued) queued = requestAnimationFrame(() => {
        queued = null
        redraw(true)
      })
    }
    function lift(event) {
      if (event.pointerId !== drag?.id) return
      container.style.cursor = 'grab'
      const speed = event.timeStamp - drag.time < 84 && !motion.matches ? drag.speed : 0
      const verticalOnly = angle === drag.angle
      drag = null
      if (verticalOnly) return glide(angle, tilt)
      // Låt en exakt halvvridning landa utan att hastigheten skjuter förbi.
      const end = Math.abs(Math.sin(angle)) < .24 ? angle : angle + clamp(speed * 64, -.35, .35)
      const notch = Math.round(end / Math.PI) * Math.PI
      glide(Math.abs(end - notch) < .57 ? notch : end, tilt)
    }
    function level() {
      targetTilt = 0
      if (!drag) return
      const id = drag.id
      drag = null
      container.style.cursor = 'grab'
      if (container.hasPointerCapture(id)) container.releasePointerCapture(id)
    }
    const events = {pointerdown: press, pointermove: move, pointerup: lift,
      pointercancel: lift, lostpointercapture: lift}
    for (const [name, handler] of Object.entries(events)) container.addEventListener(name, handler)
    container.style.cursor = 'grab'
    return {
      get angle() { return angle },
      get tilt() { return tilt },
      get side() { return side },
      get moving() { return angle !== target || tilt !== targetTilt },
      level,
      lock(value) {
        if (value === locked) return
        locked = value
        if (locked) {
          level()
          target = angle
          targetTilt = tilt
        }
        container.style.cursor = locked ? 'default' : 'grab'
      },
      step(elapsed, broken) {
        // Brisera från den sida som spelarna såg när tiden tog slut.
        if (broken) {
          target = targetTilt = tilt = 0
          moveTo(0)
          return
        }
        const settle = (value, goal) => motion.matches || Math.abs(goal - value) < .003
          ? goal : mix(value, goal, 1 - Math.exp(-elapsed * 13))
        tilt = settle(tilt, targetTilt)
        moveTo(settle(angle, target))
      },
      turn(wanted) {
        if (locked) return
        level()
        const a = wanted === 1 ? Math.PI : 0
        glide(a + turn * Math.round((angle-a) / turn), 0)
      },
      destroy() {
        cancelAnimationFrame(queued)
        for (const [name, handler] of Object.entries(events)) container.removeEventListener(name, handler)
        level()
        container.removeAttribute('data-oblique')
        container.style.cursor = ''
      }
    }
  }

  function mount(container, look = 'verkstad') {
    const cold = look === 'valv'
    const screen = canvas(1024, 512)
    const flat = canvas(800, 800)
    const surface = canvas(1, 1)
    for (const c of [flat, surface]) {
      c.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;cursor:inherit;' +
        'touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none'
      c.setAttribute('role', 'img')
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const spin = rotation(container, motion, redraw)
    let state, model, label, stopped = false, visible = true, frame, last = 0
    const renderFrame = () => redraw(false)

    // Läget följer spelets sparade etapp, inte antalet mottagna meddelanden.
    // Vid återanslutning visas rätt delar direkt utan att gamla öppningar spelas upp.
    function mechanism(now) {
      const u = clamp((now-state.openAt)/.82, 0, 1)
      return u===1 ? state.stage : mix(state.from, state.stage, u*u*(3-2*u))
    }

    function redraw(changed = false) {
      cancelAnimationFrame(frame)
      if (stopped || !state || !visible) return
      const now = performance.now() / 1000
      const playing = state.status === 'playing', reduced = motion.matches
      if (reduced && state.status === 'lost') state.settled = true
      const age = reduced || state.settled ? Infinity : now - state.statusAt
      const stage = reduced ? state.stage : mechanism(now)
      const opening = stage !== state.stage
      const puff = state.puff && age<1.56
      const animate = !reduced && ((model && playing && state.model===0) || opening || puff || (state.status === 'lost' && age < blastDuration) ||
        state.cutAt.some(t => now - t < .58))
      if (changed || !animate || now - last >= 1 / 32) {
        container.toggleAttribute('data-opening', opening)
        container.toggleAttribute('data-puff', puff)
        spin.step(Math.min(.05, now - last), state.status === 'lost' && age >= rupture)
        // Visa den externa klockan innan modellen hamnar i profil.
        const tilt = model ? spin.tilt : 0
        container.toggleAttribute('data-oblique', Math.cos(spin.angle) * Math.cos(tilt) < .68)
        const description = 'Nedräkning ' + state.text +
          (spin.side ? '. Serienummer ' + state.serial.split('').join(' ') :
            state.arrow && playing ? '. Pil åt ' + (state.arrow>0?'höger':'vänster') : '')
        if (description !== label) {
          label = description
          for (const c of [flat, surface]) c.setAttribute('aria-label', label)
        }
        const dt = reduced || !playing ? 0 : clamp(now - state.tickAt, 0, 1)
        const time = reduced ? 0 : playing ? now : state.statusAt
        const data = {state, stage, puff, playing, reduced, angle: spin.angle, tilt, age, time, dt, now,
          seconds: state.seconds, progress: state.progress, status: state.status}
        if (model) model.draw(data)
        else illustration(flat, screen, data, cold)
        last = now
      }
      if (animate || spin.moving) frame = requestAnimationFrame(renderFrame)
    }

    function update(seconds, status = 'playing', progress = 0, data) {
      if (stopped) return
      seconds = status === 'lost' ? 0 : clamp(Math.ceil(seconds) || 0, 0, 5999)
      const config = configuration(data)
      const same = state?.key === config.key
      if (same && state.seconds === seconds && state.status === status && state.progress === progress &&
          state.cut === config.cut && state.module === config.module && state.active === config.active && state.arrow === config.arrow) return
      const now = performance.now() / 1000
      const tickAt = state?.seconds === seconds ? state.tickAt : now
      const statusAt = same && state.status === status ? state.statusAt : now
      const stage = status === 'won' ? 4 : clamp(Math.round(progress*4), 0, 3)
      const resume = same && state.stage === stage && state.status === status
      const unlock = same && state.status === 'playing' && state.seconds > 0 && stage === state.stage+1 &&
        !motion.matches && status !== 'lost'
      const from = resume ? state.from : unlock ? mechanism(now) : stage
      const openAt = resume ? state.openAt : unlock ? now : -Infinity
      const puff = resume ? state.puff : same && status==='won' && state.status==='playing' &&
        state.seconds>0 && config.seed%4===1 && !motion.matches
      container.dataset.mechanism = String(stage)
      const cutAt = config.colors.map((_, i) => {
        const bit = 1 << i
        if (!same || !(config.cut & bit)) return -Infinity
        return state.cut & bit ? state.cutAt[i] : now
      })
      const plate = state?.serial === config.serial ? state.plate : serialPlate(config.serial)
      const text = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
      const color = status === 'won' ? '#59c393' : seconds <= 15 ? '#ff2116' : '#ff3824'
      const displayKey = text + color
      if (state?.displayKey !== displayKey) display(screen, text, color)
      if (!same || state.progress !== progress || state.module !== config.module) spin.level()
      spin.lock(status === 'lost')
      state = {...config, seconds, status, progress, stage, openAt, from, puff, tickAt, statusAt, cutAt, plate, displayKey, text}
      redraw(true)
    }

    function resize() {
      const side = Math.min(container.clientWidth, container.clientHeight) || container.clientWidth
      visible = side > 0
      if (visible && model) model.resize(clamp(Math.round(side * devicePixelRatio), 1, 1600))
      redraw(true)
    }

    function fallback() {
      if (stopped) return
      model?.destroy()
      model = null
      surface.replaceWith(flat)
      redraw(true)
    }

    async function start() {
      if (location.protocol === 'file:' || !window.WebGLRenderingContext) return
      try {
        const [T, {buildBody}] = await Promise.all([import('./vendor/three.module.min.js'), import('./bodies.js?v=5ce265a584')])
        if (stopped) return
        const options = {alpha: true, antialias: true}
        const context = surface.getContext('webgl2', options) || surface.getContext('webgl', options)
        if (!context) return
        model = build(T, buildBody, surface, screen, context, cold)
        surface.addEventListener('webglcontextlost', fallback, {once: true})
        resize()
        flat.replaceWith(surface)
      } catch {
        fallback()
      }
    }

    container.append(flat)
    const observer = window.ResizeObserver && new ResizeObserver(resize)
    if (observer) observer.observe(container)
    else window.addEventListener('resize', resize)
    motion.addEventListener?.('change', resize)
    update(0)
    start()
    return {
      update,
      turn(side) { if (!stopped) spin.turn(side) },
      get side() { return spin.side },
      destroy() {
        if (stopped) return
        stopped = true
        spin.destroy()
        container.removeAttribute('data-mechanism')
        container.removeAttribute('data-opening')
        container.removeAttribute('data-puff')
        if (observer) observer.disconnect()
        else window.removeEventListener('resize', resize)
        motion.removeEventListener?.('change', resize)
        cancelAnimationFrame(frame)
        surface.removeEventListener('webglcontextlost', fallback)
        model?.destroy()
        model = null
        flat.remove()
        surface.remove()
      }
    }
  }

  return {mount}
})()
