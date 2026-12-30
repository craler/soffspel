// Three.js 0.160.1 (MIT) laddas lokalt först när värden öppnar TICK!
const TickBomb = (() => {
  const turn = Math.PI * 2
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

  function illustration(c, screen, state, cold) {
    const dark = '#1c1916'
    const ctx = c.getContext('2d')
    ctx.setTransform(c.width / 800, 0, 0, c.height / 800, 0, 0)
    ctx.clearRect(0, 0, 800, 800)
    const circle = (x, y, r, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.arc(x, y, r, 0, turn)
      ctx.fill()
    }
    const rect = (x, y, w, h, radius, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, radius)
      else ctx.rect(x, y, w, h)
      ctx.fill()
    }
    const metal = ctx.createLinearGradient(0, 180, 0, 750)
    const gold = ctx.createLinearGradient(375, 0, 558, 0)
    metal.addColorStop(0, '#aa9e86')
    metal.addColorStop(.35, '#635748')
    metal.addColorStop(.8, '#111113')
    metal.addColorStop(1, '#0f0d0b')
    gold.addColorStop(0, '#472f1c')
    gold.addColorStop(.3, '#dfb87b')
    gold.addColorStop(.6, '#956232')
    gold.addColorStop(1, '#301d0d')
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
    if (state.status === 'playing') flare(ctx, x, y, 86, 0)
    ctx.save()
    ctx.translate(459, 165)
    ctx.rotate(.21)
    ctx.translate(-459, -165)
    rect(420, 125, 78, 40, 16, dark)
    rect(375, 135, 168, 96, 17, gold)
    for (let i = 0; i < 10; i++) rect(382 + i * 16, 149, 7, 37, 3, '#320c0077')
    rect(356, 193, 205, 39, 18, dark)
    rect(356, 187, 205, 22, 10, gold)
    ctx.restore()
    ctx.save()
    ctx.translate(423, 772)
    ctx.scale(1, .075)
    const shade = ctx.createRadialGradient(0, 0, 30, 0, 0, 337)
    shade.addColorStop(0, '#000000f0')
    shade.addColorStop(1, '#00000000')
    circle(0, 0, 337, shade)
    ctx.restore()
    const shell = ctx.createRadialGradient(240, 318, 0, 400, 489, 285)
    shell.addColorStop(0, '#bc9d76')
    shell.addColorStop(.36, cold ? '#40444a' : '#54493f')
    shell.addColorStop(.8, cold ? '#1a2126' : '#1b1918')
    shell.addColorStop(.97, '#0e0e0f')
    shell.addColorStop(1, '#29282a')
    circle(400, 489, 288, metal)
    circle(400, 489, 284, shell)
    ctx.save()
    ctx.translate(400, 489)
    ctx.rotate(.026)
    ctx.translate(-400, -489)
    ctx.strokeStyle = dark
    ctx.lineWidth = 6
    for (const [y, w] of [[315, 220], [683, 205]]) {
      ctx.beginPath()
      ctx.moveTo(400 - w, y)
      ctx.quadraticCurveTo(400, y + 34, 400 + w, y)
      ctx.stroke()
      for (const dx of [-.8, -.33, .33, .8])
        circle(400 + w * dx, y + (y < 400 ? -11 : 36), 8, '#998268')
    }
    rect(154, 360, 492, 265, 48, dark)
    rect(161, 356, 478, 256, 46, metal)
    rect(166, 362, 468, 244, 44, '#1a1815')
    rect(193, 391, 414, 186, 16, dark)
    ctx.drawImage(screen, 201, 402, 398, 164)
    for (const x of [192, 608]) for (const y of [384, 582]) {
      circle(x, y, 12, dark)
      circle(x, y, 9, '#906036')
      rect(x - 6, y - 2, 12, 4, 2, dark)
    }
    for (let i = 0; i < 3; i++) {
      rect(295 + 72 * i, 644, 66, 31, 12, '#544d45')
      const on = i < Math.round(3 * state.progress)
      rect(301 + 72 * i, 650, 54, 19, 9, on ? '#45af79' : dark)
    }
    ctx.restore()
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

  function tableShadow(T, scene) {
    const c = canvas(512, 64)
    const ctx = c.getContext('2d')
    ctx.scale(8, 1)
    const shadow = ctx.createRadialGradient(31, 51, 2, 32, 32, 32)
    shadow.addColorStop(0, '#000000ff')
    shadow.addColorStop(.34, '#030201e3')
    shadow.addColorStop(.62, '#0f080598')
    shadow.addColorStop(1, '#100b0600')
    ctx.fillStyle = shadow
    ctx.fillRect(0, 0, 64, 64)
    const map = new T.CanvasTexture(c)
    const ground = new T.Mesh(new T.PlaneGeometry(2.57, .285),
      new T.MeshBasicMaterial({map, transparent: true, depthWrite: false}))
    ground.position.set(.09, -1.247, -1.2)
    scene.add(ground)
    return map
  }

  function build(T, surface, screen, context, cold) {
    const renderer = new T.WebGLRenderer({canvas: surface, context, antialias: true, alpha: true})
    const scene = new T.Scene()
    const grain = casting(T)
    const shadow = tableShadow(T, scene)
    scene.environment = studio(T, cold)
    const camera = new T.OrthographicCamera(-1.39, 1.39, 1.39, -1.39, .1, 15)
    camera.position.z = 6

    function light(color, strength, x, y, z) {
      const beam = new T.DirectionalLight(color, strength)
      beam.position.set(x, y, z)
      scene.add(beam)
    }
    light(0xffc789, cold ? 1.8 : 4.65, -4, 4, 1)
    light(cold ? 0xb2d9ec : 0xffead1, .84, 0, 3, 3)
    light(cold ? 0x85cbff : 0x8ac5cc, cold ? 4.1 : 2.15, 4, 2, -3)
    light(cold ? 0x93afbb : 0xf4943e, .46, -3, -6, -1)

    const group = (parent, x = 0, y = 0, z = 0) => {
      const node = new T.Group()
      parent.add(node)
      node.position.set(x, y, z)
      return node
    }
    const mesh = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const part = new T.Mesh(geometry, material)
      parent.add(part)
      part.position.set(x, y, z)
      return part
    }
    const cylinder = (parent, r, h, y, mat, sides = 48) =>
      mesh(parent, new T.CylinderGeometry(r, r, h, sides), mat, 0, y)
    const ring = (parent, r, tube, y, mat) => {
      const part = mesh(parent, new T.TorusGeometry(r, tube, 10, 80), mat, 0, y)
      part.rotation.x = Math.PI / 2
      return part
    }
    const plate = (parent, w, h, r, depth, bevel, z, mat) => {
      const shape = new T.Shape()
      const a = w / 2 - r, b = h / 2 - r
      shape.absarc(a, b, r, 0, turn / 4)
      shape.absarc(-a, b, r, turn / 4, turn / 2)
      shape.absarc(-a, -b, r, turn / 2, 3 * turn / 4)
      shape.absarc(a, -b, r, 3 * turn / 4, turn)
      return mesh(parent, new T.ExtrudeGeometry(shape, {
        depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 5
      }), mat, 0, 0, z)
    }
    const material = (color, roughness = .6, metalness = .52, relief = .001) =>
      new T.MeshStandardMaterial({color, roughness, metalness, envMapIntensity: 1.37,
        map: grain, bumpMap: grain, bumpScale: relief, roughnessMap: grain})
    const shell = material(0x48494a, .86, .67, .0037)
    const steel = material(0x393834, .72, .58, .0011)
    const brass = material(0xcd9a52, .6, .78)
    const copper = material(0x755337, .8)
    const trim = material(0x72685a, .72)
    const black = material(0x131414, 1, .12)
    const nickel = material(0x958877, .62, .76)
    // Baka in de mjuka kontaktskuggorna en gång utan extra renderingspass.
    const sphere = new T.SphereGeometry(1, 112, 80)
    const colors = []
    const p = sphere.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const underCap = x * Math.sin(.21) + y * Math.cos(.21)
      const frame = z > .38 ? Math.max(Math.abs(x) - .81, Math.abs(y + .01) - .42) : 1
      const shade = Math.min(1, Math.max(.18, Math.min(
        (.944 - underCap) * 11, (1 - Math.abs(x)) * 14, (frame + .015) * 12
      )))
      colors.push(shade, shade, shade)
    }
    sphere.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    shell.vertexColors = true
    const node = group(scene, 0, -.34)
    mesh(node, sphere, shell)

    // Höljet med falsar och nitar.
    for (const y of [-.67, .57]) {
      const radius = Math.sqrt(1 - y * y)
      ring(node, radius - .002, .015, y, black)
      ring(node, radius - .01, .008, y + Math.sign(y) * .016, steel)
    }
    for (const side of [-1, 1]) {
      for (const y of [.65, -.74]) {
        for (const a of [.39, 1.12]) {
          const pivot = group(node)
          pivot.rotation.order = 'YXZ'
          pivot.rotation.y = side * a
          pivot.rotation.x = -Math.asin(y)
          const rivet = mesh(pivot, new T.SphereGeometry(.041, 16, 8), nickel, 0, 0, 1)
          rivet.scale.z = .55
        }
      }
    }

    // Emaljskylt med varningssymbol som byts mot en bock vid vinst.
    const badge = group(node)
    badge.rotation.x = -.77
    const enamel = material(0xe4b54e, .82, .22)
    const triangle = new T.Shape()
    triangle.moveTo(0, .123)
    triangle.lineTo(-.12, -.071)
    triangle.lineTo(.12, -.071)
    triangle.closePath()
    mesh(badge, new T.ExtrudeGeometry(triangle, {
      depth: .012, bevelThickness: .009, bevelSize: .012, bevelSegments: 3
    }), enamel, 0, 0, .99)
    const exclamation = group(badge)
    plate(exclamation, .025, .074, .008, .003, .003, 1.01, black).position.y = .032
    mesh(exclamation, new T.SphereGeometry(.017, 12, 8), black, 0, -.046, 1.01)
    const check = group(badge, -.017, -.038, 0)
    check.rotation.z = -.79
    plate(check, .024, .081, .008, .003, .003, 1.01, black).position.y = .036
    plate(check, .052, .024, .008, .003, .003, 1.01, black).position.x = -.026

    // Mässingskragen sitter på sned. Tre olikfärgade trådar slingrar sig runt en kurva.
    const top = group(node)
    top.rotation.z = -.21
    cylinder(top, .385, .094, .965, black)
    ring(top, .357, .035, .99, brass)
    cylinder(top, .307, .15, 1.074, copper)
    for (let i = 0; i < 24; i++) {
      const pivot = group(top)
      pivot.rotation.y = i * turn / 24
      mesh(pivot, new T.BoxGeometry(.044, .103, .03), brass, 0, 1.077, .305)
    }
    ring(top, .301, .025, 1.145, brass)
    cylinder(top, .296, .036, 1.148, brass)
    cylinder(top, .135, .044, 1.175, black)
    ring(top, .111, .018, 1.193, nickel)

    const v = (x, y, z = 0) => new T.Vector3(x, y, z)
    const arc = new T.CubicBezierCurve3(v(0, 1.16), v(-.02, 1.64), v(.39, 1.325, .05), v(.636, 1.56, .06))
    const threads = [material(0xd0a76e, 1, .03, .003), material(0xc3ac88, 1, .02, .003), material(0x976f48, 1, .04, .003)]
    const sections = 160, sides = 8
    const wick = threads.map((thread, index) => {
      const points = []
      for (let i = 0; i <= sections; i++) {
        const t = i / sections
        const angle = turn * (6 * t + index / 3)
        const normal = arc.getTangentAt(t).cross(v(0, 0, 1)).normalize()
        const point = arc.getPointAt(t).addScaledVector(normal, .039 * Math.cos(angle))
        point.z += .039 * Math.sin(angle)
        points.push(point)
      }
      return mesh(top, new T.TubeGeometry(new T.CatmullRomCurve3(points), sections, .041, sides), thread)
    })
    // Små lösa fibrer följer flätans kurva och försvinner i takt med glöden.
    const hairs = []
    for (let i = 0; i < 720; i++) {
      const t = i / 720
      const a = i * 2.399
      const tangent = arc.getTangentAt(t)
      const normal = tangent.clone().cross(v(0, 0, 1)).normalize()
      const radial = normal.multiplyScalar(Math.cos(a)).add(v(0, 0, Math.sin(a)))
      const p = arc.getPointAt(t).addScaledVector(radial, .067)
      hairs.push(p, p.clone().addScaledVector(radial, .021 + .012 * Math.sin(i))
        .addScaledVector(tangent, .026 * Math.cos(i * 3.7)))
    }
    const fibers = new T.LineSegments(new T.BufferGeometry().setFromPoints(hairs),
      new T.LineBasicMaterial({color: 0xe9bf7e, transparent: true, opacity: .43, depthWrite: false}))
    top.add(fibers)
    const fire = group(top)
    mesh(fire, new T.SphereGeometry(.078, 16, 8), black)
    const spark = canvas(256, 256)
    const flash = new T.CanvasTexture(spark)
    flash.colorSpace = T.SRGBColorSpace
    flash.generateMipmaps = false
    flash.minFilter = T.LinearFilter
    const sparks = new T.Sprite(new T.SpriteMaterial({map: flash, depthWrite: false}))
    sparks.position.z = .13
    sparks.scale.setScalar(.69)
    fire.add(sparks)
    const flame = new T.PointLight(0xff952c, 1.5, 1.2)
    fire.add(flame)
    const warning = new T.PointLight(0xff3722, .5, 1.04)
    node.add(warning)
    warning.position.set(0, .51, 1.02)

    // Upphöjd frontpanel med försänkta spårskruvar och mörkt displayglas.
    const panel = group(node, 0, -.01, 0)
    plate(panel, 1.61, .836, .152, .33, .045, .55, black)
    plate(panel, 1.607, .829, .141, .043, .033, .907, trim)
    plate(panel, 1.57, .788, .124, .044, .038, .947, steel)
    plate(panel, 1.36, .572, .048, .019, .022, 1.024, black)
    const texture = new T.CanvasTexture(screen)
    texture.colorSpace = T.SRGBColorSpace
    mesh(panel, new T.PlaneGeometry(1.33, .545), new T.MeshBasicMaterial({map: texture}), 0, 0, 1.073)
    for (const x of [-.727, .727]) for (const y of [-.332, .332]) {
      const screw = group(panel, x, y, 1.03)
      screw.rotation.x = Math.PI / 2
      screw.rotation.y = (x + y) * 2
      cylinder(screw, .049, .012, 0, black)
      cylinder(screw, .039, .018, .012, brass, 16)
      ring(screw, .033, .006, .018, brass)
      mesh(screw, new T.BoxGeometry(.063, .004, .011), black, 0, .021)
    }

    const lamps = []
    for (const i of [-1, 0, 1]) {
      const mount = group(node)
      mount.rotation.order = 'YXZ'
      mount.rotation.y = i * .29
      mount.rotation.x = .594
      plate(mount, .194, .087, .035, .035, .011, .979, black)
      const lamp = material(0x47483d, .62, .26)
      plate(mount, .154, .05, .02, .006, .007, 1.021, lamp)
      lamps.push(lamp)
    }

    return {
      draw(time, state, changed) {
        const {status, progress, seconds} = state
        const playing = status === 'playing'
        const dt = Math.max(0, Math.min(1, time - state.tickAt))
        const pulse = playing ? Math.exp(-6 * dt) : 0
        node.rotation.x = .10 + .005 * Math.sin(time * 1.7)
        node.rotation.y = -.09 + .035 * Math.sin(time * 1.3)
        node.rotation.z = -.027 + .005 * Math.cos(time * 1.8)
        node.position.y = -.328
        // Minska ritlängden på alla tre trådarna. Gnistan följer den sista biten.
        const length = wickLength(seconds - (playing ? dt : 0))
        for (const part of wick) part.geometry.setDrawRange(0, 6 * sides * Math.floor(sections * length))
        fibers.geometry.setDrawRange(0, 2 * Math.floor(hairs.length / 2 * length))
        arc.getPointAt(length, fire.position)
        flame.intensity = .56 + pulse * .18 + .105 * Math.sin(time * 23)
        warning.intensity = .08 + pulse * (seconds <= 15 ? .35 : .085)
        if (playing) {
          const ctx = spark.getContext('2d')
          ctx.clearRect(0, 0, 256, 256)
          flare(ctx, 128, 128, 128, time)
          flash.needsUpdate = true
        }
        if (changed) {
          const won = status === 'won'
          flame.visible = sparks.visible = playing
          exclamation.visible = !won
          check.visible = won
          enamel.color.set(won ? 0x67ce92 : 0xe9aa48)
          warning.color.set(won ? 0x00ff95 : 0xff351f)
          texture.needsUpdate = true
          lamps.forEach((lamp, i) => {
            const lit = i < Math.round(progress * 3)
            lamp.emissive.set(lit ? 0x45af79 : 0x000000)
          })
        }
        renderer.render(scene, camera)
      },
      resize(side) {
        renderer.setSize(side, side, false)
      },
      destroy() {
        const materials = new Set()
        scene.traverse(part => {
          if (part.geometry && !part.isSprite) part.geometry.dispose()
          if (part.material) materials.add(part.material)
        })
        materials.forEach(m => m.dispose())
        scene.environment.dispose()
        grain.dispose()
        shadow.dispose()
        texture.dispose()
        flash.dispose()
        renderer.dispose()
        if (!context.isContextLost()) renderer.forceContextLoss()
      }
    }
  }

  function mount(container, look = 'verkstad') {
    const cold = look === 'valv'
    const screen = canvas(1024, 512)
    const flat = canvas(800, 800)
    const surface = canvas(1, 1)
    for (const c of [flat, surface]) {
      c.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;pointer-events:none'
      c.setAttribute('role', 'img')
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let state, model, stopped = false, frame, last = 0

    function redraw(changed = false) {
      cancelAnimationFrame(frame)
      if (!model) return illustration(flat, screen, state, cold)
      const animate = !motion.matches && state.status === 'playing'
      const now = performance.now()
      if (changed || now - last >= 1000 / 32) {
        model.draw(animate ? now / 1000 : 0, state, changed)
        last = now
      }
      if (animate) frame = requestAnimationFrame(() => redraw())
    }

    function update(seconds, status = 'playing', progress = 0) {
      if (stopped) return
      seconds = Math.max(0, Math.min(5999, Math.ceil(seconds) || 0))
      if (state?.seconds === seconds && state.status === status && state.progress === progress) return
      const tickAt = state?.seconds === seconds ? state.tickAt : performance.now() / 1000
      state = {seconds, status, progress, tickAt}
      const text = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
      const color = status === 'won' ? '#59c393' : seconds <= 15 ? '#ff2116' : '#ff3824'
      display(screen, text, color)
      for (const c of [flat, surface]) c.setAttribute('aria-label', 'Nedräkning ' + text)
      redraw(true)
    }

    function resize() {
      if (!model) return
      const side = Math.min(container.clientWidth, container.clientHeight) || container.clientWidth
      model.resize(Math.max(1, Math.min(1600, Math.round(side * devicePixelRatio))))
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
        const T = await import('./vendor/three.module.min.js')
        if (stopped) return
        const options = {alpha: true, antialias: true}
        const context = surface.getContext('webgl2', options) || surface.getContext('webgl', options)
        if (!context) return
        model = build(T, surface, screen, context, cold)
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
      destroy() {
        stopped = true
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
