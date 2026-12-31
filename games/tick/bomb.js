// Three.js 0.160.1 (MIT) laddas lokalt först när värden öppnar TICK!
const TickBomb = (() => {
  const turn = Math.PI * 2
  const rupture = .156, blastDuration = 2.6
  const pad = n => String(n).padStart(2, '0')
  const digits = ['012345', '12', '01643', '01623', '5612', '05623', '056423', '012', '0123456', '012356']

  function canvas(width, height) {
    const c = document.createElement('canvas')
    c.width = width
    c.height = height
    return c
  }

  // Samma sjusegmentsdisplay används på 3D-modellen och i reservvyn.
  function display(screen, text, color, lcd) {
    const ctx = screen.getContext('2d')
    ctx.setTransform(1, 0, 0, screen.height / 420, 0, 0)
    const glass = ctx.createLinearGradient(0, 0, 60, 400)
    glass.addColorStop(0, lcd ? '#a3a996' : '#241917')
    glass.addColorStop(.42, lcd ? '#d4d7b4' : '#110a08')
    glass.addColorStop(1, lcd ? '#acb299' : '#080504')
    ctx.fillStyle = glass
    ctx.fillRect(0, 0, 1024, 420)
    ctx.shadowColor = color
    // Separata glasfönster lämnar tunna mörka fogar mellan sifferparen.
    for(const x of [51,259,557,765]){
      ctx.fillStyle=lcd?'#272f1d05':'#ff42220b'
      ctx.fillRect(x+5,29,197,362)
      ctx.fillStyle=lcd?'#2a321e15':'#00000077'
      ctx.fillRect(x,19,4,383)
    }
    const segment = (x, y, angle, length, lit) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(-length, 0)
      ctx.lineTo(-length + 14, -15)
      ctx.lineTo(length - 14, -15)
      ctx.lineTo(length, 0)
      ctx.lineTo(length - 14, 15)
      ctx.lineTo(-length + 14, 15)
      ctx.closePath()
      ctx.shadowBlur = lit && !lcd ? 29 : 0
      ctx.fillStyle = lit ? color : lcd ? '#888e732e' : '#271312'
      ctx.fill()
      if (lit && !lcd) {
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
          ctx.arc(x, y, 18, 0, turn)
          ctx.shadowBlur = lcd ? 0 : 28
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
  const span = 3.36, bench = -.302 * span, pitch = .362
  // Klockan är placerad mot respektive hölje. Front och klockhöjd
  // anges från kroppens origo, lutningen är fast mot kameran.
  const layouts = [
    {foot:.661, x:.103,  clock:.533,front:.833, back:.768, yaw:.422, slope:-.473,roll:-.031, size:.722},
    {foot:.690, x:-.064, clock:.187,front:.838, back:.694, yaw:.43,  slope:-.16, roll:0,     size:.732},
    {foot:.864, x:-.163, clock:.248,front:.737, back:.659, yaw:.37,  slope:-.36, roll:-.025, size:.667},
    {foot:.508, x:-.117, clock:.759,front:.238, back:.123, yaw:.357, slope:-.62, roll:.047,  size:.736},
    {foot:.724, x:-.084, clock:.303,front:.853, back:.814, yaw:.483, slope:-.39, roll:.038,  size:.702}
  ]
  // Framsidan visas i trekvart och baksidan rakt mot spelarna. Använd
  // samma vinkel för ledtrådar, textalternativ, reservduk och 3D.
  const heading = (angle, layout) => angle + (layout?.yaw || 0) * (.5 + .5 * Math.cos(angle))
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
    const layout={...layouts[model]}
    const alternate=(seed&1)===0
    if(model===4 && alternate)Object.assign(layout,{x:.293,size:.644,roll:-.036})
    if(model!==1){
      layout.x+=.044*Math.sin(seed)
      layout.roll+=.043*Math.cos(seed*2.7)
    }
    const light=data.lighting||'normal'
    const beam=data.beam||[50,50]
    const tag=data.compartment
    const code=tag?tag.mark+'/'+tag.pair:''
    const reveal=!!code&&data.lit!==false
    const optics=[code,reveal,light,...beam].join('/')
    return {model, seed, layout, alternate, serial, count, colors, active, cut, module, arrow,
      tag,code,reveal,light,beam,optics,key: [model, seed, count, serial, ...colors].join('/')}
  }

  // Ett eget kabelknippe per omgång. Kablarna böjer ut från
  // klockan, delar upp sig och följer formen på sitt underlag.
  function cable(state, i) {
    const {model, count, seed} = state
    const {clock, x:offset, size, slope, roll, front} = state.layout
    const across = i / (count-1) * 2 - 1
    const bias = Math.sin((i+seed)*7.71)
    const spread = [.78,.745,.66,.85,.77][model] * (.76 + .03*count)
    const dx = across * size * (.29 + .043*count)
    const x = offset + dx + .34*size*Math.sin(roll)
    const top = clock - .338*size*Math.cos(slope) + Math.sin(roll)*dx
    const base = front - .338*size*Math.sin(slope) -.048
    const end = across*spread + [.018,0,-.079,0,.012][model]
    const bottom = [-.326,-.382,-.367,.124,-.368][model] + .021*bias
    const depth = [.745,.701,.551,.669,.682][model]
    const radius = count>5 ? .021 : .025
    function point(t, side=0) {
      // De fria ändarna dras isär medan fästpunkterna ligger stilla.
      const bend = Math.sin(Math.PI*t)
      // Dela upp knippet tidigt. Då kan den klippta änden sjunka
      // utan att täcka grannens siffra, även med åtta sladdar.
      const u = t*t*(3-2*t) + (model===3 ? 0 : .224*bend*bend)
      const wave = Math.sin(4.2*t+seed*.57+i*.8) * (count>5?.019:.063)
      const slack = (.013 + .034*bias) * bend
      const gap = side*bend
      const px = mix(x,end,u) + (wave + across*(count<=4?.119:.039))*bend + gap*.02*bias
      const arch = [.016,.028,.03,.073,.038][model]
      const opening = model===3 ? .068 : side<0 ? .05 : .076
      const py = mix(top,bottom+.056,t) - slack*.64 + gap*opening + arch*bend
      const pz = mix(base,depth+.029,t) + ([.111,.121,.121,.096,.102][model]+.025*bias+.019*Math.cos(i))*bend
        - gap*(model===3?.083:.024)
      return [px,py,pz]
    }
    return {x,top,base,end,bottom,depth,point,radius}
  }

  function recoil(age) {
    return age >= .56 ? 1 : 1 - Math.cos(age * 26) * Math.exp(-age * 9)
  }

  // Fältetikett. Tryck en siffra i taget för att bevara inledande nollor.
  function serialPlate(serial) {
    const c = canvas(1024,512)
    const ctx = c.getContext('2d')
    const paper = ctx.createLinearGradient(0,0,290,492)
    paper.addColorStop(0,'#e1dbca')
    paper.addColorStop(.33,'#f7f5eb')
    paper.addColorStop(1,'#d7d4ca')
    ctx.fillStyle=paper
    ctx.fillRect(0,0,1024,512)
    ctx.fillStyle=ctx.strokeStyle='#141617'
    ctx.lineWidth=7
    ctx.strokeRect(22,22,980,468)
    ctx.font='bold 67px Arial,sans-serif'
    ctx.fillText('SERIE NR',58,104)
    for (let x=447;x<958;) {
      const w=3 + x*7%11
      ctx.fillRect(x,54,w,62)
      x+=w+4+x%9
    }
    ctx.fillRect(28,137,970,5)
    ctx.textAlign='center'
    ctx.font='bold 360px Menlo,monospace'
    for(let i=0;i<3;i++)ctx.fillText(serial[i],231+281*i,441)
    for(let i=0;i<1400;i++){
      ctx.fillStyle=i%3?'#3e2e1217':'#ffffff26'
      ctx.fillRect(i*331%1024,i*i*47%513,2+i%8,2+i%3)
    }
    return c
  }

  function socket(ctx, x, y, radius, state, index) {
    const cut = !!(state.cut & 1<<index)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(radius/64,radius/64)
    ctx.fillStyle='#161514'
    ctx.fillRect(-64,-64,128,128)
    ctx.fillStyle=cut?'#253e34':state.active?'#fffdf3':'#c4c0af'
    ctx.fillRect(-59,-60,118,117)
    ctx.fillStyle=state.colors[index]
    ctx.fillRect(-59,42,118,15)
    ctx.font='bold 104px Arial,sans-serif'
    ctx.fillStyle=cut?'#aeffdb':'#131517'
    ctx.textAlign='center'
    if (cut){
      ctx.strokeStyle='#aff9cc'
      ctx.lineWidth=14
      ctx.beginPath()
      ctx.moveTo(-37,-6)
      ctx.lineTo(-13,19)
      ctx.lineTo(35,-33)
      ctx.stroke()
    }else ctx.fillText(String(index+1),0,26)
    ctx.restore()
  }

  function instrument(ctx, state) {
    const fail = state.status === 'lost', won = state.status === 'won'
    const color = won ? '#57f5ab' : fail ? '#ff4a26' : modules[state.module]
    ctx.save()
    ctx.fillStyle = '#0c1110'
    ctx.fillRect(0, 0, 128, 128)
    ctx.translate(64, 64)
    ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color
    ctx.shadowBlur = 4
    ctx.lineWidth = 9
    ctx.lineCap = 'square'
    ctx.lineJoin = 'bevel'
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
    else if (state.code) {
      // UV-läget döljer nästa instrument tills reservströmmen är tillbaka.
      ctx.strokeStyle=ctx.shadowColor='#9ceffa'
      ctx.lineWidth=7
      line(-38,24,17,-31,31,-16,-24,39,-38,24)
      line(-7,-8,8,7)
      for(let j=0;j<3;j++) line(25+12*j,-25+12*j,31+14*j,-46+14*j)
    }
    else if (state.light==='reserve'&&!state.arrow) {
      ctx.strokeStyle=ctx.shadowColor='#ff915e'
      ctx.lineWidth=8
      line(-42,37,0,-41,42,37,-42,37)
      line(0,-10,0,9)
      line(0,23,0,24)
    }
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

  // Samma ortografiska projektion för reservbilden och träffytorna i
  // närbild. Även efter en delvridning ligger träffytan på rätt sladd.
  function projection(a,foot,width) {
    const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(pitch),sp=Math.sin(pitch)
    const s=width/span
    return ([x,y,z])=>[width/2+s*(x*ca+z*sa),width/2+s*(-bench-(y+foot)*cp+(z*ca-x*sa)*sp)]
  }

  // Mitt på UV-remsan i fullt öppet läge, räknat i bildens andelar.
  // Samma mått som i buildDrawer. Höljenas klockor sitter olika högt.
  function drawerPoint(data){
    const {layout}=configuration(data)
    const {x,clock,front,roll,slope,size,foot}=layout
    const down=.655*size,depth=.291*size
    const y=-down*Math.cos(roll)
    const project=projection(heading(0,layout),foot,1)
    return project([x+down*Math.sin(roll),clock+y*Math.cos(slope)-depth*Math.sin(slope),
      front+y*Math.sin(slope)+depth*Math.cos(slope)])
  }

  function wireAt(event,container,state,a) {
    if(Math.cos(a)<.43)return -1
    const box=container.getBoundingClientRect()
    const size=Math.min(box.width,box.height)
    if(!size)return -1
    const x=event.clientX-box.left-(box.width-size)/2
    const y=event.clientY-box.top-(box.height-size)/2
    const project=projection(a,state.layout.foot,size)
    let hit=-1,nearest=Math.max(21,size*.034)
    for(let i=0;i<state.count;i++){
      const wire=cable(state,i)
      const measure=point=>{
        const [px,py]=project(point)
        const d=Math.hypot(x-px,y-py)
        if(d<nearest){hit=i;nearest=d}
      }
      measure([wire.end,wire.bottom-.023,wire.depth+.098])
      for(let j=1;j<=16;j++)measure(wire.point(j/16))
    }
    return hit
  }

  // Reservvyn delar bord, kameravinkel och kabelbanor med WebGL.
  // Små skärmar kan därför fortsätta spela även om grafikkontexten försvinner.
  function illustration(c,screen,frame,cold) {
    const {state,angle,reduced,now,age,stage}=frame
    const {model,seed,status,alternate}=state
    const {clock,foot,front,back,x:offset,size,slope,roll}=state.layout
    const ctx=c.getContext('2d')
    ctx.clearRect(0,0,800,800)
    if(status==='lost' && age>=rupture){
      wreck2D(ctx,screen,age,state)
      if(age<blastDuration)burst2D(ctx,age)
      return
    }
    const s=800/span
    const a=heading(angle,state.layout)
    const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(pitch),sp=Math.sin(pitch)
    const project=projection(a,foot,800)
    const wash=(x,y,z,top,bottom,w,h)=>{
      const g=ctx.createLinearGradient(...project([x-w/2,y+h/2,z]),...project([x+w/2,y-h/2,z]))
      g.addColorStop(0,top)
      g.addColorStop(1,bottom)
      return g
    }
    const polygon=(points,ink)=>{
      ctx.beginPath()
      for(const p of points)ctx.lineTo(...project(p))
      ctx.closePath()
      ctx.fillStyle=ink
      ctx.fill()
    }
    const box=(x,y,z,w,h,d,face,edge,top)=>{
      const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
      const end=sa>0?x0:x1,side=ca>0?z1:z0
      polygon([[end,y0,z0],[end,y0,z1],[end,y1,z1],[end,y1,z0]],wash(end,y,z,face,edge,0,h))
      polygon([[x0,y0,side],[x1,y0,side],[x1,y1,side],[x0,y1,side]],wash(x,y,side,face,edge,.18*w,h))
      polygon([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],wash(x,y1,z,top,face,w,0))
      line([[end,y1,z0],[end,y1,z1]],.007,'#fff6dc5e')
      line([[x0,y1,side],[x1,y1,side]],.008,'#fff4d855')
    }
    // Affin avbildning av en liten etikett, ett lock eller timerns glas.
    function face(x,y,z,vertical,draw){
      const o=project([x,y,z])
      const r=project([x+1,y,z])
      const b=project([x,y-Math.cos(vertical),z-Math.sin(vertical)])
      ctx.save()
      ctx.setTransform(r[0]-o[0],r[1]-o[1],b[0]-o[0],b[1]-o[1],...o)
      draw()
      ctx.restore()
    }
    function line(points,w,ink){
      ctx.beginPath()
      for(const point of points)ctx.lineTo(...project(point))
      ctx.lineWidth=w*s
      ctx.strokeStyle=ink
      ctx.stroke()
    }
    ctx.save()
    ctx.translate(400,400-s*bench)
    ctx.scale(s,s*sp)
    ctx.rotate(-a)
    ctx.scale(1.67,model===2?.89:1.21)
    const shade=ctx.createRadialGradient(0,0,.12,0,0,1)
    shade.addColorStop(0,'#000')
    shade.addColorStop(.64,'#090400c2')
    shade.addColorStop(1,'#06040000')
    ctx.fillStyle=shade
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
    ctx.save()
    const dark='#17191a',edge='#0d0e10',metal='#777974',green=cold||alternate?'#51585d':'#545441'
    ctx.lineJoin=ctx.lineCap='round'
    if(model===0){
      box(0,0,0,2.38,1.27,1.44,'#b48451','#96704c','#d6ae77')
      const base=ca>0?.73:-.73
      const end=sa>0?-1.196:1.196
      const tape=alternate?'#747474':'#1c1c1b'
      for(const dir of [-1,1]){
        line([[end,dir*.588,-.651],[end,dir*.081,0],[end,dir*.588,.651]],.012,'#68442b')
      }
      polygon([[end,.04,-.726],[end,.04,.726],[end,-.129,.726],[end,-.129,-.726]],tape)
      polygon([[-1.187,.04,base],[1.187,.04,base],[1.187,-.129,base],[-1.187,-.129,base]],tape)
      for(const x of [-.838,.807]){
        polygon([[x-.101,-.64,base],[x+.094,-.64,base],[x+.122,.64,base],[x-.091,.64,base]],tape)
        polygon([[x-.091,.64,base],[x+.122,.64,base],[x+.087,.64,-base],[x-.119,.64,-base]],tape)
        if(alternate)line([[x,-.643,base],[x+.044,.652,base],[x-.019,.651,-base]],.021,'#a9906c')
      }
      if(ca>=0)face(.04,0,.75,0,()=>{
        ctx.fillStyle=dark
        ctx.fillRect(-.604,-.225,1.21,.416)
        ctx.fillStyle='#882216'
        ctx.fillRect(-.53,-.154,1.052,.272)
        ctx.fillStyle='#926137'
        ctx.fillRect(-.551,-.179,1.101,.317*(1-clamp(stage-2,0,1)))
        for(const x of [-.644,.564]){
          ctx.save()
          ctx.translate(x,.026)
          ctx.rotate(Math.sign(x)*clamp(stage-(x<0?0:1),0,1)*1.5)
          ctx.fillStyle=tape
          ctx.fillRect(-.077,-.047,.161,.106)
          ctx.restore()
        }
      })
      face(.45,.651,-.162,-Math.PI/2,()=>{
        ctx.fillStyle='#efe5d2'
        ctx.fillRect(-.29,-.265,.58,.53)
        ctx.fillStyle='#49413a'
        for(let i=0;i<17;i++)ctx.fillRect(-.21+i*.023,-.18,.006+.003*(i%4),.15)
        for(let i=0;i<4;i++)ctx.fillRect(-.21,.03+i*.05,.29+.04*(i%3),.015)
      })
    }else if(model===1){
      box(0,-.114,0,2.42,1.132,1.30,green,'#313328','#282820')
      const lift=.12*stage
      box(0,.45+lift/2,0,2.286,lift,1.217,'#682b1d',edge,edge)
      box(0,.551+lift,0,2.46,.236,1.34,green,'#35392e','#666a52')
      for(let i=0;i<4;i++)box(-.85+i*.565,.679+lift,0,.1,.047,.99,green,'#41422f','#727657')
      if(alternate)line([[-.49,.645+lift,-.21],[-.457,.918+lift,-.201],
        [.458,.918+lift,-.201],[.491,.647+lift,-.21]],.077,dark)
      const sx=sa>0?-1.225:1.225
      line([[sx,.031,-.283],[sx,-.33,-.283],[sx,-.33,.283],[sx,.031,.283]],.067,dark)
      if(ca>0)for(const sign of [-1,1]){
        box(sign*.967,.25-stage*.043,.68,.197,.47,.12,dark,edge,metal)
        box(sign*.967,.251-stage*.048,.745,.137,.233,.025,metal,edge,'#9b9c89')
      }
    }else if(model===2){
      box(-.09,-.74,0,1.589,.241,1.115,dark,edge,metal)
      for(const x of [-.71,.56])box(x,-.58,0,.209,.38,1.071,dark,edge,metal)
      const contour=[[-1.535,.058],[-1.47,.205],[-1.287,.426],[-1.09,.55],[-.98,.59],[-.84,.62],[-.669,.629],[.59,.629],[.77,.57],[.92,.427],[1.08,.22],[1.416,.13]]
      for(let k=0;k<contour.length-1;k++){
        const i=sa>0?contour.length-k-2:k
        const [x0,r0]=contour[i], [x1,r1]=contour[i+1]
        const point=(x,r,t)=>[x,r*Math.sin(t),r*Math.cos(t)]
        for(let j=0;j<52;j++){
          const a=j*turn/52,b=(j+1)*turn/52
          if((ca*cp*Math.cos(a)+sp*Math.sin(a))*(x1-x0)+sa*cp*(r1-r0)<0)continue
          const v=26+16*Math.sin(a+.31)
          polygon([point(x0,r0,a),point(x1,r1,a),point(x1,r1,b),point(x0,r0,b)],
            'hsl('+(alternate?(i===4||i===7?'42,18%':'207,8%'):(i===4?'44,68%':'69,19%'))+','+(i===4?v+17:v)+'%)')
        }
      }
      const tail=1.219+.039*stage
      box(tail,0,0,.43,.98,.061,green,edge,metal)
      box(tail,0,0,.43,.059,.97,green,edge,metal)
      if(!alternate){
        for(const x of [tail-.135,tail+.194])line(Array.from({length:45},(_,i)=>
          [x,.519*Math.sin(turn*i/44),.519*Math.cos(turn*i/44)]),.034,green)
      }
      if(ca>0)box(-.048,-.761,.605,1.082,.159,.05+.08*clamp(stage-2,0,1),metal,edge,metal)
    }else{
      const brief=model===3
      const lidZ=-.725-stage*.027
      const shell=alternate?'#aba99d':'#343637'
      if(brief){
        box(0,-.274,0,2.43,.47,1.52,shell,edge,metal)
        if(ca>=0){
          box(0,.69,lidZ,2.445,1.411,.228,shell,dark,metal)
          face(0,.693,lidZ+.124,0,()=>{
            ctx.fillStyle=dark
            ctx.fillRect(-1.139,-.62,2.278,1.24)
            for(let j=0;j<8;j++)for(let i=0;i<14;i++){
              ctx.fillStyle=(i+j)%2?'#38393a':'#222525'
              ctx.beginPath()
              ctx.arc(-1.03+.159*i,-.531+.15*j,.071,0,turn)
              ctx.fill()
            }
          })
        }
      }
      const r=brief?.192:.262
      const rods=brief?(alternate?[[0,.401]]:[[0,0],[0,-.384],[0,.384],[.334,-.192],[.334,.192]]):
        [[0,0],[0,-.521],[0,.521],[.455,-.262],[.455,.262],[-.455,-.262],[-.455,.262]]
      if(brief&&alternate)box(0,.154,-.118,2.13,.651,.823,'#b1936b','#805435','#d7bb8c')
      const order=([y,z])=>ca*z*cp+sp*y
      rods.sort((a,b)=>order(a)-order(b))
      // En rulles projektion är en mantel mellan två ellipser. Stanna
      // tejpen vid bandkanten också när gaveln ligger närmast kameran.
      const radius=r*s, angle2D=Math.atan2(-sa*sp,ca)
      for(const [y,z] of rods){
        const w=brief?1.06:1.245+.032*Math.sin(seed+y*10+z)
        const length=s*w*Math.hypot(ca,sa*sp)
        const cap=Math.abs(sa)*cp*radius
        ctx.save()
        ctx.translate(...project([0,y,z]))
        ctx.rotate(angle2D)
        const gradient=ctx.createLinearGradient(0,-radius,0,radius)
        gradient.addColorStop(0,'#892215')
        gradient.addColorStop(.21,'#d64831')
        gradient.addColorStop(.48,'#b32a1e')
        gradient.addColorStop(.92,'#57130c')
        gradient.addColorStop(1,'#340b06')
        ctx.fillStyle=gradient
        ctx.fillRect(-length,-radius,length*2,2*radius)
        for(const sign of [-1,1]){
          ctx.fillStyle=gradient
          ctx.beginPath()
          ctx.ellipse(sign*length,0,cap,radius,0,0,turn)
          ctx.fill()
          const x=sign*length*.689
          ctx.fillStyle=dark
          ctx.fillRect(x-length*.08,-radius,Math.max(3,length*.159),radius*2)
          ctx.fillStyle='#ffffff2c'
          ctx.fillRect(x-length*.052,-radius,1.5,radius*2)
        }
        ctx.translate(sa>0?-length:length,0)
        ctx.scale(cap,radius)
        ctx.fillStyle='#942719'
        ctx.beginPath()
        ctx.arc(0,0,1,0,turn)
        ctx.fill()
        for(let i=0;i<7;i++){
          ctx.rotate(turn/7)
          ctx.fillStyle='#471210'
          ctx.beginPath()
          ctx.moveTo(0,0)
          ctx.lineTo(-.12,-.93)
          ctx.lineTo(.18,-.722)
          ctx.fill()
          ctx.strokeStyle='#e9764a'
          ctx.lineWidth=.024
          ctx.stroke()
        }
        ctx.restore()
      }
      if(brief&&ca<0)box(0,.69,lidZ,2.445,1.411,.228,shell,dark,metal)
      if(brief&&ca>=0){
        box(0,-.243,.715,2.437,.431,.135,shell,edge,metal)
        for(const x of [-.88,.88])box(x,-.206,.795,.195,.195,.066+stage*.023,metal,edge,'#91908b')
        line([[-.47,-.172,.768],[-.419,-.372,.899],[.413,-.372,.899],[.47,-.172,.768]],.084,dark)
      }
    }
    if(ca<0){
      face(model===2?-.203:0,model===3?.624:0,model===3?-.935:-back,0,()=>{
        ctx.scale(-1,1)
        ctx.drawImage(state.plate,-.605,-.3025,1.21,.605)
      })
    }else{
      for(let i=0;i<4;i++){
        const dx=(i-1.5)*.242
        const hue=['#d39131','#18191a','#194832','#ab3024'][(seed+i)%4]
        ctx.beginPath()
        ctx.moveTo(...project([offset+dx,clock+.135,front-.071]))
        ctx.bezierCurveTo(...project([offset+dx,clock+.776,front-.182]),
          ...project([dx*2.7,clock+.923,-.102]),...project([dx*2,.68,.118]))
        ctx.lineWidth=s*.032
        ctx.strokeStyle=hue
        ctx.stroke()
      }
      if(model===4&&alternate)face(-.674,.253,.878,-.25,()=>{
        ctx.fillStyle='#d2ccbb'
        ctx.strokeStyle=dark
        ctx.lineWidth=.051
        ctx.beginPath()
        ctx.arc(0,0,.32,0,turn)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle=dark
        for(let i=0;i<12;i++){
          ctx.rotate(turn/12)
          ctx.fillRect(-.012,-.279,.024,.062)
        }
        ctx.rotate(state.seconds*turn/60)
        ctx.fillStyle='#920e11'
        ctx.fillRect(-.011,-.251,.022,.294)
      })
      const icon=canvas(128,128)
      instrument(icon.getContext('2d'),state)
      face(offset,clock,front,slope,()=>{
        ctx.rotate(-roll)
        ctx.scale(size,size)
        ctx.fillStyle='#283e35'
        ctx.fillRect(-.8,-.375,1.8,.75)
        ctx.fillStyle=dark
        ctx.fillRect(-.71,-.313,1.426,.626)
        ctx.drawImage(screen,-.665,-.2725,1.33,.545)
        ctx.drawImage(icon,.731,-.14,.229,.229)
      })
      const routes=state.colors.map((_,i)=>cable(state,i))
      line(routes.map(w=>[w.end,w.bottom-.023,w.depth+.016]),.203,dark)
      state.colors.forEach((color,i)=>{
        const wire=routes[i]
        const cut=!!(state.cut&1<<i)
        const elapsed=reduced?Infinity:now-state.cutAt[i]
        for(const side of cut?[1,-1]:[0]){
          const path=Array.from({length:25},(_,k)=>wire.point(cut?(1-side)/4+k/48:k/24,cut?side*recoil(elapsed):0))
          line(path,wire.radius*2.7,'#100d0b')
          line(path,wire.radius*2,color)
          line(path,wire.radius*.43,'#ffffff50')
        }
        if(cut && elapsed<.32)flare(ctx,...project(wire.point(.5)),60,elapsed)
      })
      routes.forEach((wire,i)=>{
        const [x,y]=project([wire.end,wire.bottom-.023,wire.depth+.098])
        const r=s*(state.count>6?.081:.097)
        ctx.fillStyle='#0a0a0a'
        ctx.fillRect(x-r-2,y-r-2,2*r+4,2*r+4)
        socket(ctx,x,y,r,state,i)
      })
      const down=clamp((frame.extension-.25)/.75,0,1)
      if(down>0&&state.tag){
        if(!state.paper){
          state.paper=canvas(600,224)
          drawerLabel(state.paper,state.tag)
        }
        face(offset,clock,front,slope,()=>{
          ctx.rotate(-roll)
          ctx.scale(size,size)
          ctx.fillStyle=dark
          ctx.fillRect(-.636,.332,1.27,.079+down*.51)
          if(state.reveal)ctx.drawImage(state.paper,-.597,.412,1.194,.445*down)
          else{
            ctx.fillStyle='#171329'
            ctx.fillRect(-.597,.412,1.194,.445*down)
          }
          ctx.fillStyle=metal
          ctx.fillRect(-.611,.34,1.222,.05)
        })
      }
    }
    ctx.restore()
    if(status==='lost')burst2D(ctx,age)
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
    const {T, node, group, mesh, cylinder, black, tip} = kit
    const rows = 16, around = 12
    const tube = new T.CylinderGeometry(1, 1, 1, around, rows, true)
    mesh(node, tube, rubber)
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
        if (model===3) right.set(up.z,0,-up.x).normalize()
        else right.set(up.y,-up.x,0).normalize()
        out.crossVectors(right, up)
        for (let j = 0; j <= around; j++) {
          const index = i * (around + 1) + j
          const a = turn * j / around
          normal.copy(out).multiplyScalar(Math.cos(a)).addScaledVector(right, Math.sin(a))
          tube.attributes.normal.setXYZ(index, normal.x, normal.y, normal.z)
          normal.multiplyScalar(wire.radius).add(center)
          tube.attributes.position.setXYZ(index, normal.x, normal.y, normal.z)
        }
        if (side === 1 ? i === rows : i === 0) {
          cap.position.copy(center)
          cap.quaternion.setFromUnitVectors(axis, up.multiplyScalar(-side))
        }
      }
      tube.attributes.normal.needsUpdate = tube.attributes.position.needsUpdate = true
      tube.computeBoundingSphere()
    }
  }

  function buildWires(kit, state) {
    const {T,node,group,mesh,plate,cylinder,texture,repeat,black,nickel,steel} = kit
    const routes = state.colors.map((_, i) => cable(state, i))
    const {slope, roll} = state.layout
    // En gemensam list under de numrerade märkena. Den följer väskans
    // framkant, stödets gummi eller den tejpade sidan på paketet.
    const first=routes[0],last=routes.at(-1)
    const center=(first.end+last.end)/2
    const width=last.end-first.end+.324
    const angle=state.model===3?-.66:-.085
    const rail=group(node,center,(first.bottom+last.bottom)/2-.025,first.depth-.014)
    rail.rotation.x=angle
    const soft=state.model===0||state.model===4
    kit.shoe(rail,0,0,0,width,.205,.112,soft?kit.tape:kit.rubber)
    if(!soft)kit.pins(rail,[[-width/2+.043,0,.063],[width/2-.043,0,.063]],.69)
    repeat(node,state.count,(g,i)=>{
      const {x,top,base} = routes[i]
      g.position.set(x,top,base)
      g.rotation.set(slope,0,roll)
    },g=>{
      cylinder(g,.039,.096,.011,black,12)
      cylinder(g,.035,.021,-.021,nickel,12)
    })
    repeat(node,state.count,(g,i)=>{
      const {end,bottom,depth} = routes[i]
      g.position.set(end,bottom,depth)
      g.rotation.x = state.model===3 ? .47 : state.model===2||state.model===4 ? 1.87 : 1.55
    },g=>{
      cylinder(g,.048,.154,-.063,steel,8)
      cylinder(g,.052,.044,.014,black,16)
    })

    const spark = canvas(128, 128)
    flare(spark.getContext('2d'), 64, 64, 64, .4)
    const glint = texture(spark)
    const tip = new T.MeshStandardMaterial({color: 0xffc274, emissive: 0x7d3612, metalness: .48})
    const parts = {...kit, tip}
    const wires = state.colors.map((color, i) => {
      const wire = routes[i]
      const rubber = new T.MeshStandardMaterial({color, roughness:.39, metalness:.02,
        envMapIntensity:1.04, emissive:color})
      const topPiece = halfCable(parts, wire, state.model, 1, rubber)
      const bottomPiece = halfCable(parts, wire, state.model, -1, rubber)
      const label = canvas(128, 128)
      const map = texture(label)
      const size = state.count>6?.168:state.count>4?.183:.192
      const tag = group(node,wire.end,wire.bottom-.023,wire.depth+.098)
      tag.rotation.x = angle
      tag.rotation.z = .033*Math.sin(i+state.seed)
      plate(tag,size-.01,size-.01,.005,.088,.005,-.101,black)
      mesh(tag,new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map}))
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
        rubber.emissiveIntensity = cut ? .015 : state.active ? .113 : .026
        const appearance = +cut + 2 * state.active
        if (last !== appearance) {
          last = appearance
          tag.scale.set(state.active?1:.831,state.active?1:.845,1)
          socket(label.getContext('2d'), 64, 64, 64, state, i)
          map.needsUpdate = true
        }
      }
    })
    return frame => wires.forEach(update => update(frame))
  }

  // Ett litet plåtfack i klockans nederkant. Spärren fälls ut innan
  // den stansade remsan glider ner framför sladdarna, även på reservduken.
  function drawerLabel(card,tag){
    const c=card.getContext('2d')
    const stock=c.createLinearGradient(0,0,600,224)
    stock.addColorStop(0,'#18112d')
    stock.addColorStop(.54,'#362469')
    stock.addColorStop(1,'#1b103e')
    c.fillStyle=stock
    c.fillRect(0,0,600,224)
    c.save()
    c.strokeStyle='#cbb9ff'
    c.lineWidth=4
    c.strokeRect(12,11,576,202)
    c.fillStyle='#9f8bc1'
    for(let i=0;i<1050;i++){
      c.globalAlpha=.03+.11*(i%3)
      c.fillRect((157*i)%599,(113*i)%223,1+(i%7)*.8,1)
    }
    c.globalAlpha=1
    c.textAlign='center'
    c.shadowColor='#9b62ff'
    c.shadowBlur=14
    c.fillStyle='#ddaaff'
    c.font='900 41px monospace'
    c.fillText('UV',154,82)
    c.fillStyle='#f0ffff'
    c.shadowColor='#58d4ff'
    c.font='900 62px Arial'
    c.fillText(tag.mark.toUpperCase(),154,150,232)
    c.fillRect(287,35,3,155)
    c.font='900 198px monospace'
    c.fillText(tag.pair,438,180,254)
    c.restore()
  }

  function buildDrawer(kit,panel){
    const {T,mesh,group,steel,black,nickel,plate,texture}=kit
    const slide=group(panel,0,-.343,.009)
    const hinge=group(slide,0,-.008,.158)
    plate(slide,1.29,.061,.016,.155,.006,-.007,black)
    // Den nedvikta läppen går ut över kanten på slitsen.
    const flap=group(hinge,0,-.043,.003)
    plate(flap,1.232,.076,.008,.038,.004,0,steel)
    mesh(flap,new T.BoxGeometry(.291,.036,.012),nickel,0,0,.043)
    for(const dir of [-1,1]){
      // Två korta gejdrar överbryggar djupet mellan facket och klockan.
      mesh(slide,new T.BoxGeometry(.091,.081,.217),black,dir*.449,-.049,.135)
      mesh(slide,new T.BoxGeometry(.054,.103,.124),steel,dir*.449,-.059,.208)
      const pin=group(hinge,dir*.527,0,.011)
      pin.rotation.z=Math.PI/2
      kit.cylinder(pin,.03,.127,0,nickel,16)
    }
    const card=canvas(600,224),map=texture(card)
    const inner=group(slide,0,0,.104)
    const rim=group(inner)
    plate(rim,1.242,.496,.019,.048,.009,-.062,black)
    const ink=new T.MeshBasicMaterial({map})
    mesh(rim,new T.PlaneGeometry(1.194,.445),ink,0,0,-.002)
    for(const dir of [-1,1]){
      mesh(rim,new T.BoxGeometry(.037,.493,.045),nickel,dir*.613,.001,-.017)
      mesh(rim,new T.BoxGeometry(.129,.043,.039),steel,dir*.502,-.23,-.01)
    }
    let previous
    return ({state,extension})=>{
      const down=clamp((extension-.25)/.75,0,1)
      const lift=clamp(extension/.35,0,1)
      slide.visible=extension>0
      if(!slide.visible)return
      hinge.rotation.x=-lift*1.61
      inner.visible=down>0
      inner.position.z=.104+.18*down
      inner.position.y=-.062-.25*down
      rim.scale.y=Math.max(.001,down)
      if(state.code&&previous!==state.code){
        drawerLabel(card,state.tag)
        map.needsUpdate=true
        previous=state.code
      }
      ink.visible=state.reveal
    }
  }

  function buildPanel(kit, state, screen, serial) {
    const {T,node,plate,mesh,group,cylinder,black,nickel,steel,texture,repeat} = kit
    const {front,clock,back,x,size,slope,roll} = state.layout
    const panel = group(node,x,clock,front)
    panel.rotation.set(slope,0,roll)
    panel.scale.setScalar(size)
    kit.clock = panel
    const drawer=buildDrawer(kit,panel)
    // Matt klockhus på en tunn lackad skiva. Skyddsglaset fångar fönster-
    // reflexen utan att dämpa själva siffrorna när tiden håller på att gå ut.
    const {model}=state
    const bracket=group(panel,.107,0,0)
    const board=kit.dialFace(model)
    const casing=[kit.rubber,kit.olive,kit.steel,kit.plastic,kit.rubber][model]
    const thick=model===0||model===1
    const radius=thick?.053:.018
    plate(bracket,1.779,.729,radius,thick?.216:.132,.017,thick?-.373:-.289,casing)
    plate(bracket,1.787,.737,radius,.024,.006,-.155,board)
    if(thick){
      plate(bracket,1.796,.745,.049,.022,.005,-.251,black)
      // Knapprad på den lilla väckarklockan.
      for(const x of [-.54,-.267,.034]){
        mesh(panel,new T.BoxGeometry(.196,.049,.123),x<-.53?steel:black,x,.388,-.28)
      }
    }
    plate(panel,1.40,.597,.013,.105,.012,-.149,black)
    plate(panel,1.353,.56,.006,.02,.004,-.031,model===3?nickel:steel)
    mesh(panel,new T.PlaneGeometry(1.33,.545),new T.MeshBasicMaterial({map:screen}))
    const glass = new T.MeshStandardMaterial({color:0xb1bcbf,roughness:.21,metalness:.73,
      transparent:true,opacity:.078,depthWrite:false,envMapIntensity:1.8})
    mesh(panel,new T.PlaneGeometry(1.33,.545),glass,0,0,.001)
    repeat(bracket,4,(screw,i)=>{
      screw.position.set(i<2?-.838:.827,i%2?-.304:.304,-.117)
      screw.rotation.x=Math.PI/2
      screw.rotation.y=1.44*i+.23
    },screw=>{
      cylinder(screw,.044,.008,0,black,20)
      cylinder(screw,.035,.021,.013,nickel,6)
      mesh(screw,new T.BoxGeometry(.046,.006,.009),black,0,.023)
    })
    // En liten, infälld skärm byter motiv med steget och visar finalens pil.
    const block=group(panel,.855,.037,-.126)
    plate(block,.247,.257,.012,.079,.006,0,black)
    const icon=canvas(128,128)
    const map=texture(icon)
    mesh(block,new T.PlaneGeometry(.225,.225),new T.MeshBasicMaterial({map}),0,0,.089)
    const lights=[]
    for(let i=0;i<4;i++){
      const lamp=new T.MeshStandardMaterial({color:0x25231f,roughness:.4})
      mesh(block,new T.BoxGeometry(.041,.039,.048),lamp,(i-1.5)*.064,-.18,.042)
      lights.push(lamp)
    }
    const rear=group(kit.rearMount || node,state.model===2?-.203:0,[0,-.077,.003,.701,-.02][state.model],-back)
    rear.rotation.y=Math.PI
    rear.rotation.z=state.model%2===0?.025:0
    plate(rear,1.218,.61,.009,.062,.006,-.078,black)
    mesh(rear,new T.PlaneGeometry(1.21,.605),new T.MeshBasicMaterial({map:texture(serial)}))
    let last
    return frame=>{
      const {state}=frame
      drawer(frame)
      const key=state.status+state.module+state.progress+'/'+state.arrow+state.code+state.light
      if(key===last)return
      last=key
      instrument(icon.getContext('2d'),state)
      map.needsUpdate=true
      const ready=Math.round(state.progress*4)
      lights.forEach((lamp,i)=>lamp.emissive.set(i<ready?'#69dc93':
        i===ready&&state.status==='playing'?'#ff3e1a':'#000000'))
    }
  }

  function build(T, buildBody, surface, screen, context, cold, sheet) {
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
    const windowLight = light(0xffdfba, cold ? 1.8 : 3.62, -3.6, 4.7, 2.7)
    const fill=light(cold ? 0xb2d9ec : 0xfff1de, .853, 1, 1.5, 3)
    const rim=light(cold ? 0x85cbff : 0xc0e1f1, cold ? 4.1 : 3.46, 4, 2, -3)
    const torch=light(0x9d58ff,0,0,0,4)
    light(cold ? 0x93afbb : 0xf7a664, .47, -3, -6, -1)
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
      // UV från skivans verkliga mått. Framsidan får hela ytbilden
      // och på de smala gavlarna fortsätter den längs djupet.
      const {normal,position,uv} = geometry.attributes
      for(let i=0;i<position.count;i++){
        const x=position.getX(i), y=position.getY(i), z=position.getZ(i)
        if(Math.abs(normal.getZ(i))>.55)uv.setXY(i,x/w+.5,y/h+.5)
        else if(Math.abs(normal.getX(i))>.55)uv.setXY(i,z/depth,y/h+.5)
        else uv.setXY(i,x/w+.5,z/depth)
      }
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
          const light = 1+wear*(.22+.97*Math.sin(574*x-171*y)**6)
          colors.fill(light,i*3,i*3+3)
        }
        geometry.setAttribute('color',new T.BufferAttribute(colors,3))
      }
      return mesh(parent,geometry,mat,0,0,z)
    }
    const material = (color, roughness = .6, metalness = .52, relief = .001) =>
      new T.MeshStandardMaterial({color, roughness, metalness, envMapIntensity: 1.37,
        map: grain, bumpMap: grain, bumpScale: relief})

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
      const layout = state.layout
      const root = group(scene), table = group(root, 0, bench)
      const node = group(table, 0, layout.foot)
      // Skuggorna under sulorna roterar med modellen. Lampan på väggen
      // står still så den breda skuggan behåller sin riktning genom hela varvet.
      const spot = (parent, x, y, z, w, d, opacity) => {
        const mat = new T.MeshBasicMaterial({map: shadow, transparent: true, opacity,
          depthWrite: false, side: T.DoubleSide})
        mesh(parent, new T.PlaneGeometry(w, d), mat, x, y, z).rotation.x = -Math.PI / 2
      }
      spot(table,.157,-.012,-.19,2.998,2.239,.73)
      // Skarpa skuggor där föremålet vilar mot bordet. Kastskuggan
      // tonas ut vid dukens kant, även med portföljens lock uppfällt.
      if(renderer.shadowMap.enabled){
        const shade = new T.ShadowMaterial({opacity:.36,depthWrite:false})
        shade.onBeforeCompile=shader=>{
          shader.vertexShader='varying vec2 tile;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\n tile=position.xy;')
          shader.fragmentShader='varying vec2 tile;\n'+shader.fragmentShader.replace(
            '#include <tonemapping_fragment>', 'gl_FragColor.a *= 1.0-smoothstep(1.26,1.66,length(tile));')
        }
        const receiver=mesh(table,new T.PlaneGeometry(span,span),shade,0,-.006,0)
        receiver.rotation.x=-Math.PI/2
        receiver.receiveShadow=true
      }
      const contact=(x,z,w,d,a=.99)=>spot(node,x,-layout.foot-.001,z,w,d,a)
      const steel=material(0x50545a,.51,.61)
      const black=material(0x242526,.67,.085)
      const nickel=material(0xc9cbc5,.42,.71)
      const kit={T,node,loose:[],material,mesh,group,cylinder,plate,canvas,texture,repeat,
        black,steel,nickel,shadow,contact,sheet,layout}
      const body = buildBody(kit, state)
      const panel = buildPanel(kit, state, displayMap, state.plate)
      const wires = buildWires(kit, state)
      const warning = new T.PointLight(0xff3722, .17, .81)
      node.add(warning)
      warning.position.set(0, layout.clock + .34, layout.front + .092)
      return {key: state.key, root, table, node, kit, layout, body, panel, wires, warning}
    }

    return {
      draw(frame) {
        const {state, angle, stage} = frame
        if (device?.key !== state.key) device = assemble(state)
        const {layout, table, node, warning, body, wires, panel} = device
        const loss = state.status === 'lost'
        // Bord och kamera står stilla. Bara föremålet kan vridas i bordsplanet.
        table.rotation.x = pitch
        node.rotation.y = heading(angle, layout)
        const movingWire = !frame.reduced && state.cutAt.some(t=>frame.now-t<.58)
        const shadowKey = [angle,stage,frame.extension,state.cut,movingWire,loss].join('/')
        if (movingWire || shadowKey !== device.shadowKey) {
          renderer.shadowMap.needsUpdate = true
          device.shadowKey = shadowKey
        }
        const dark=state.light==='dark',reserve=state.light==='reserve'
        const alert=reserve||state.light==='danger'||state.light==='alert'
        const [x,y]=state.beam
        const reach=Math.exp(-(((x-50)/21)**2+((y-53)/35)**2))
        torch.intensity=dark?7.1*reach:state.light==='flood'?2.9:0
        torch.position.set((x-50)*.138,(50-y)*.12,3.8)
        windowLight.intensity=(cold?1.8:3.62)*(dark?.19:reserve?.36:1)
        fill.intensity=dark?.12:alert?1.31:.853
        fill.color.set(dark?0x674aff:alert?0xff5530:cold?0xb2d9ec:0xfff1de)
        rim.intensity=dark?1.57:cold?4.1:3.46
        rim.color.set(dark?0x9652ff:alert?0xff6743:cold?0x85cbff:0xc0e1f1)
        warning.intensity = reserve?.137:state.seconds <= 15 ? .078 : .024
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
    const {T, node, group, mesh, material, texture, black, steel, nickel} = kit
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
      mesh(clock, new T.SphereGeometry(.024,8,6),nickel,sign*1.08,.04,-.184)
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
        mesh(piece, new T.CylinderGeometry(.076,.076,.087,6), nickel)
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
  function rotation(container, motion, redraw, orientation, tap) {
    let drag, queued, angle = 0, target = 0, side = 0, locked = false
    function moveTo(a) {
      angle = a
      const next = Math.cos(orientation(a)) < 0 ? 1 : 0
      if (next === side) return
      side = next
      container.dispatchEvent(new CustomEvent('tickturn', {detail: side, bubbles: true}))
    }
    function glide(a) {
      cancelAnimationFrame(queued)
      queued = null
      target = a
      if (motion.matches) moveTo(a)
      redraw(true)
    }
    function press(event) {
      if (locked || drag || !event.isPrimary || event.button !== 0) return
      const width = container.getBoundingClientRect().width
      if (!width) return
      container.setPointerCapture(event.pointerId)
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY,
        time: event.timeStamp, speed: 0, angle, width}
      container.style.cursor = 'grabbing'
      target = angle
    }
    function move(event) {
      if (event.pointerId !== drag?.id) return
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y
      // Lås lodräta svep till sidrullning. Efter ett sidgrepp räknas bara x.
      if (!drag.axis && Math.max(Math.abs(dx),Math.abs(dy)) >= 4)
        drag.axis = Math.abs(dx) < Math.abs(dy)*.38 ? 'scroll' : 'turn'
      if (drag.axis!=='turn') return
      target = drag.angle + dx * turn * .89 / drag.width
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
      const still = angle === drag.angle
      const pressed = event.type==='pointerup' && !drag.axis &&
        Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6
      drag = null
      if (pressed) tap(event)
      if (still) return
      // Låt en exakt halvvridning landa utan att hastigheten skjuter förbi.
      const end = Math.abs(Math.sin(angle)) < .24 ? angle : angle + clamp(speed * 64, -.35, .35)
      const notch = Math.round(end / Math.PI) * Math.PI
      glide(Math.abs(end - notch) < .57 ? notch : end)
    }
    function level() {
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
      get side() { return side },
      get moving() { return angle !== target },
      level,
      lock(value) {
        if (value === locked) return
        locked = value
        if (locked) {
          level()
          target = angle
        }
        container.style.cursor = locked ? 'default' : 'grab'
      },
      step(elapsed, broken) {
        // Brisera från den sida som spelarna såg när tiden tog slut.
        if (broken) {
          target = 0
          moveTo(0)
          return
        }
        const settle = (value, goal) => motion.matches || Math.abs(goal - value) < .003
          ? goal : mix(value, goal, 1 - Math.exp(-elapsed * 13))
        moveTo(settle(angle, target))
      },
      turn(wanted) {
        if (locked) return
        level()
        const a = wanted === 1 ? Math.PI : 0
        glide(a + turn * Math.round((angle-a) / turn))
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

  // Bara spelvyer som faktiskt ritar 3D behöver materialbilden.
  let atlas
  function surfaces() {
    return atlas ??= new Promise(resolve => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => resolve(null)
      image.src = 'games/tick/ytor.jpg?v=ebac667808'
    })
  }

  function mount(container, look = 'bevisrum', tryWire) {
    const cold = look === 'valv'
    const screen = canvas(1024, 512)
    const flat = canvas(800, 800)
    const surface = canvas(1, 1)
    for (const c of [flat, surface]) {
      c.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;cursor:inherit;' +
        'touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none'
      c.setAttribute('role', 'img')
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let state, model, label, stopped = false, visible = true, frame, last = 0
    const orientation = a => heading(a, state?.layout)
    const spin = rotation(container, motion, redraw, orientation, event=>{
      if(!tryWire || !state || state.status!=='playing')return
      const index=wireAt(event,container,state,orientation(spin.angle))
      if(index!==-1)tryWire(index)
    })
    const renderFrame = () => redraw(false)

    // Läget följer spelets sparade etapp, inte antalet mottagna meddelanden.
    // Vid återanslutning visas rätt delar direkt utan att gamla öppningar spelas upp.
    function mechanism(now) {
      const u = clamp((now-state.openAt)/.82, 0, 1)
      return u===1 ? state.stage : mix(state.from, state.stage, u*u*(3-2*u))
    }

    function drawerProgress(now){
      const u=clamp((now-state.trayAt)/.76,0,1)
      return u===1?state.tray:mix(state.trayFrom,state.tray,u*u*(3-2*u))
    }
    function redraw(changed = false) {
      cancelAnimationFrame(frame)
      if (stopped || !state || !visible) return
      const now = performance.now() / 1000
      const playing = state.status === 'playing', reduced = motion.matches
      if (reduced && state.status === 'lost') state.settled = true
      const age = reduced || state.settled ? Infinity : now - state.statusAt
      const stage = reduced ? state.stage : mechanism(now)
      const extension=reduced?state.tray:drawerProgress(now)
      const opening = stage !== state.stage||extension!==state.tray
      const puff = state.puff && age<1.56
      const animate = !reduced && (opening || puff || (state.status === 'lost' && age < blastDuration) ||
        state.cutAt.some(t => now - t < .58))
      if (changed || !animate || now - last >= 1 / 32) {
        container.toggleAttribute('data-opening', opening)
        container.toggleAttribute('data-drawer', extension>0)
        container.toggleAttribute('data-puff', puff)
        spin.step(Math.min(.05, now - last), state.status === 'lost' && age >= rupture)
        // Visa den externa klockan innan modellen hamnar i profil.
        container.toggleAttribute('data-oblique', Math.cos(orientation(spin.angle)) < .68)
        const description = 'Nedräkning ' + state.text +
          (spin.side ? '. Serienummer ' + state.serial.split('').join(' ') :
            state.arrow && playing ? '. Pil åt ' + (state.arrow>0?'höger':'vänster') : '')
        if (description !== label) {
          label = description
          for (const c of [flat, surface]) c.setAttribute('aria-label', label)
        }
        const dt = reduced || !playing ? 0 : clamp(now - state.tickAt, 0, 1)
        const time = reduced ? 0 : playing ? now : state.statusAt
        const data = {state, stage, extension, puff, playing, reduced, angle: spin.angle, age, time, dt, now,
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
          state.cut === config.cut && state.module === config.module && state.active === config.active && state.arrow === config.arrow && state.optics===config.optics) return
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
      if (puff && !resume) container.dispatchEvent(new CustomEvent('tickpuff'))
      container.dataset.mechanism = String(stage)
      const cutAt = config.colors.map((_, i) => {
        const bit = 1 << i
        if (!same || !(config.cut & bit)) return -Infinity
        return state.cut & bit ? state.cutAt[i] : now
      })
      const tray=Number(!!config.code&&status==='playing')
      const keep=same&&state.tray===tray
      const trayFrom=keep?state.trayFrom:same?drawerProgress(now):tray
      const trayAt=keep?state.trayAt:same?now:-Infinity
      const plate = state?.serial === config.serial ? state.plate : serialPlate(config.serial)
      const text = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
      // Den grå fältväskan har en äldre LCD och flygbomben en
      // bärnstensfärgad display. Varning och vinst är gemensamma.
      const lcd = config.model===1 && config.alternate && status==='playing' && seconds>15
      const tint = lcd ? '#131812' : config.model===2 && !config.alternate ? '#ff9224' : '#ff422a'
      const color = status === 'won' ? '#65e2a5' : seconds <= 15 ? '#ff2116' : tint
      const displayKey = text + color
      if (state?.displayKey !== displayKey) display(screen, text, color, lcd)
      if (!same || state.progress !== progress || state.module !== config.module) spin.level()
      spin.lock(status === 'lost')
      const paper=same&&config.code===state.code?state.paper:null
      state = {...config, paper, seconds, status, progress, stage, tray, trayFrom, trayAt, openAt, from, puff, tickAt, statusAt, cutAt, plate, displayKey, text}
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
        const [T, {buildBody}, sheet] = await Promise.all([
          import('./vendor/three.module.min.js'), import('./bodies.js?v=71dd108d94'), surfaces()
        ])
        if (stopped) return
        const options = {alpha: true, antialias: true}
        const context = surface.getContext('webgl2', options) || surface.getContext('webgl', options)
        if (!context) return
        model = build(T, buildBody, surface, screen, context, cold, sheet)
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

  return {mount,drawerPoint}
})()
