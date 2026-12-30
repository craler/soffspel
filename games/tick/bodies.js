// Alla kroppar har samma fäste för klocka, kablage och statusinstrument.
// Geometrin skapas vid modellbyte. Bara rörliga delar uppdateras varje bildruta.
const turn = Math.PI * 2

export function buildBody(kit, state) {
  return [classic, safe, reactor, alarm][state.model](kit, state.seed)
}

function classic(kit, seed) {
  const {T, node, material, mesh, group, cylinder, ring, flare, canvas, texture, wickLength, repeat,
    brass, copper, black, steel, nickel} = kit
  const shell = material([0x48494a, 0x484642, 0x40464e][seed % 3], .86, .67, .0037)
  // Baka in de mjuka kontaktskuggorna en gång utan extra renderingspass.
  const sphere = new T.SphereGeometry(1, 112, 80)
  const colors = []
  const p = sphere.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const underCap = x * Math.sin(.21) + y * Math.cos(.21)
    const frame = z > .38 ? Math.max(Math.abs(x) - .81, Math.abs(y - .21) - .37) : 1
    const shade = Math.min(1, Math.max(.18, Math.min(
      (.944 - underCap) * 11, (1 - Math.abs(x)) * 14, (frame + .015) * 12
    )))
    colors.push(shade, shade, shade)
  }
  sphere.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  shell.vertexColors = true
  mesh(node, sphere, shell)

  // Höljet med falsar och nitar.
  for (const y of [-.72, .62]) {
    const radius = Math.sqrt(1 - y * y)
    ring(node, radius - .002, .015, y, black)
    ring(node, radius - .01, .008, y + Math.sign(y) * .016, steel)
  }
  for (const side of [-1, 1]) {
    for (const y of [.704, -.81]) {
      const pivot = group(node)
      pivot.rotation.order = 'YXZ'
      pivot.rotation.y = side * 1.16
      pivot.rotation.x = -Math.asin(y)
      const rivet = mesh(pivot, new T.SphereGeometry(.041, 16, 8), nickel, 0, 0, 1)
      rivet.scale.z = .55
    }
  }

  // Mässingskragen sitter på sned. Tre olikfärgade trådar slingrar sig runt en kurva.
  const top = group(node)
  top.rotation.z = -.205 - .013 * Math.sin(seed)
  kit.loose.push({part: top, pivot: 1.074, x: -.94, y: -.965, rx: .85, rz: .61, scale: .94})
  cylinder(top, .385, .094, .965, black)
  ring(top, .357, .035, .99, brass)
  cylinder(top, .307, .15, 1.074, copper)
  repeat(top, 24, (pivot, i) => { pivot.rotation.y = i * turn / 24 }, pivot => {
    mesh(pivot, new T.BoxGeometry(.044, .103, .03), brass, 0, 1.077, .305)
  })
  ring(top, .301, .025, 1.145, brass)
  cylinder(top, .296, .036, 1.148, brass)
  cylinder(top, .135, .044, 1.175, black)
  ring(top, .111, .018, 1.193, nickel)

  const v = (x, y, z = 0) => new T.Vector3(x, y, z)
  const arc = new T.CubicBezierCurve3(v(0, 1.16), v(-.02, 1.64), v(.39, 1.325 + Math.sin(seed * 1.21) * .045, .05), v(.6 + .04 * Math.cos(seed), 1.56, .06))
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
  const flash = texture(spark)
  flash.generateMipmaps = false
  flash.minFilter = T.LinearFilter
  const sparks = new T.Sprite(new T.SpriteMaterial({map: flash, depthWrite: false}))
  sparks.scale.setScalar(.69)
  fire.add(sparks)
  const flame = new T.PointLight(0xff952c, 1.5, 1.2)
  fire.add(flame)

  return ({seconds, playing, dt, pulse, time}) => {
    flame.visible = sparks.visible = playing
    // Minska ritlängden på alla tre trådarna. Gnistan följer den sista biten.
    const length = wickLength(seconds - (playing ? dt : 0))
    for (const part of wick) part.geometry.setDrawRange(0, 6 * sides * Math.floor(sections * length))
    fibers.geometry.setDrawRange(0, 2 * Math.floor(hairs.length / 2 * length))
    arc.getPointAt(length, fire.position)
    flame.intensity = .56 + pulse * .18 + .105 * Math.sin(time * 23)
    if (playing) {
      sparks.position.set(-.12 * Math.sin(node.rotation.y), 0, .12 * Math.cos(node.rotation.y))
      const ctx = spark.getContext('2d')
      ctx.clearRect(0, 0, 256, 256)
      flare(ctx, 128, 128, 128, time)
      flash.needsUpdate = true
    }
  }
}

// Svarvad låsratt med ett eget graderat hjul bakom systemlampan.
function lockWheel(kit, seed) {
  const {T, node, group, cylinder, ring, brass, black, nickel, mesh, canvas, texture} = kit
  const mount = group(node, 0, .731, .606)
  mount.rotation.x = Math.PI / 2
  kit.loose.push({part: mount, x: -.983, y: -1.02, rx: 1.19, rz: -.53})
  cylinder(mount, .242, .068, .04, black)
  ring(mount, .225, .014, .08, brass)
  const dial = group(mount)
  cylinder(dial, .214, .059, .099, nickel, 32)
  const dialFace = canvas(256, 256)
  const c = dialFace.getContext('2d')
  c.fillStyle = '#211d18'
  c.fillRect(0, 0, 256, 256)
  c.translate(128, 128)
  c.fillStyle = '#ffe4ba'
  c.font = 'bold 22px system-ui'
  c.textAlign = 'center'
  for (let i = 0; i < 50; i++) {
    c.fillRect(-2, -122, 4, i % 5 ? 10 : 18)
    if (!(i % 5)) c.fillText(i, 0, -83)
    c.rotate(turn / 50)
  }
  const face = mesh(dial, new T.CircleGeometry(.211, 64),
    new T.MeshBasicMaterial({map: texture(dialFace)}), 0, .131)
  face.rotation.x = -Math.PI / 2
  const point = mesh(mount, new T.ConeGeometry(.032, .065, 4),
    new T.MeshBasicMaterial({color: 0xff5322}), 0, .143, -.224)
  point.rotation.x = Math.PI / 2
  mesh(mount, new T.BoxGeometry(.061, .138, .046), black, 0, .061, -.226)
  const start = seed % 50 * turn / 50
  return ({time, playing, progress, seconds}) => {
    dial.rotation.y = start + progress * Math.PI + (playing ? Math.sin(time * .82) * .44 : seconds * .04)
  }
}

function footShadow({T, node, shadow}, x, y, z) {
  const spot = new T.Sprite(new T.SpriteMaterial({map: shadow, transparent: true, depthWrite: false}))
  spot.position.set(x, y, z)
  spot.scale.set(.51, .109, 1)
  node.add(spot)
}

function safe(kit, seed) {
  const {T, node, group, cylinder, ring, plate, mesh, material, brass, copper, black, steel, nickel} = kit
  const paint = material([0x28616a, 0x7d3123, 0x45513f, 0x394751][seed % 4], .71, .31)
  const rail = material(0x9b7855, .61, .73)
  // Dubbel dörr, tätningslist och genomgående skyddsbeslag.
  plate(node, 2.03, 1.91, .104, .94, .079, -.47, paint)
  plate(node, 1.97, 1.867, .102, .066, .029, .519, black)
  plate(node, 1.93, 1.83, .088, .035, .02, .557, rail)
  plate(node, 1.897, 1.793, .074, .036, .015, .571, paint)
  for (const side of [-1, 1]) {
    const x = side * .989
    for (const sign of [-1, 1]) {
      const corner = group(node, side * .94, sign * .878)
      plate(corner, .331, .28, .064, 1.047, .035, -.527, steel)
      plate(corner, .28, .25, .043, .048, .022, .541, rail)
      const bolt = group(node, x, sign * .912, .614)
      bolt.rotation.x = Math.PI / 2
      cylinder(bolt, .058, .026, 0, black)
      cylinder(bolt, .036, .027, .014, brass, 6)
      const hinge = group(node, x, sign * .402, .589)
      cylinder(hinge, .078, .38, 0, steel)
      for (const y of [-.176, 0, .176]) {
        cylinder(hinge, .085, .042, y, brass)
        ring(hinge, .079, .008, y + .021, nickel)
      }
      const foot = group(node, side * .734, -1.072, sign * .31)
      cylinder(foot, .126, .14, 0, black)
      cylinder(foot, .13, .023, .017, rail)
      footShadow(kit, side * .734, -1.136, sign * .31)
    }
    const bar = group(node, side * .488, 1, .013)
    cylinder(bar, .158, .081, .054, black)
    cylinder(bar, .135, .068, .088, brass)
    cylinder(bar, .071, .215, .185, nickel)
    mesh(bar, new T.SphereGeometry(.076, 18, 12), rail, 0, .284)
    const sidePanel = group(node, side * 1.073)
    sidePanel.rotation.y = side * Math.PI / 2
    plate(sidePanel, .863, 1.253, .045, .032, .016, .004, steel)
    plate(sidePanel, .819, 1.214, .03, .028, .009, .032, paint)
    for (let i = 0; i < 6; i++) {
      const slat = group(sidePanel, 0, .47 - i * .128)
      plate(slat, .67, .055, .019, .018, .003, .064, black)
      mesh(slat, new T.BoxGeometry(.675, .036, .081), rail, 0, .029, .104).rotation.x = .27
    }
    // Slitsarna och mässingsknopparna gör varianterna av skåpet lätta att skilja åt.
    for (let j = 0; j < 3 + seed % 3; j++) {
      const vent = group(node, side * (.625 + j * .051), .698)
      plate(vent, .024, .158, .011, .018, .003, .616, black)
    }
    const clasp = group(node, side * .852, 0, .672)
    mesh(clasp, new T.BoxGeometry(.061, 1.38, .073), copper)
    for (const y of [-.732, .521]) {
      const boss = group(clasp, 0, y)
      plate(boss, .126, .156, .024, .089, .014, -.052, brass)
      cylinder(boss, .059, .05, .01, rail)
    }
  }
  const grip = group(node, 0, 1.284, .013)
  grip.rotation.z = Math.PI / 2
  cylinder(grip, .075, .98, 0, nickel)
  cylinder(grip, .097, .703, 0, black)
  for (let i = -6; i <= 6; i++)
    ring(grip, .094, .009, .055 * i, Math.abs(i) === 6 ? brass : steel)
  return lockWheel(kit, seed)
}

function reactor(kit, seed) {
  const {T, node, group, cylinder, ring, plate, mesh, material, brass, copper, black, steel, nickel,
    canvas, texture, repeat} = kit
  const enamel = material([0xb66021, 0x23556c, 0x6d3925, 0x44484e][seed % 4], .72, .24)
  const hue = [0x27edff, 0xaaf342, 0x56ffae, 0x9587ff, 0xff9b27, 0xff6397][seed % 6]
  // Rörens insidor har lysande längsgående kärnor och sotade ändar.
  const core = canvas(256, 256)
  const c = core.getContext('2d')
  const grad = c.createLinearGradient(0, 0, 0, 256)
  for (const [stop, value] of [[0,'#000'],[.11,'#777'],[.28,'#ccc'],[.74,'#eee'],[.95,'#777'],[1,'#111']])
    grad.addColorStop(stop, value)
  c.fillStyle = grad
  c.fillRect(0,0,256,256)
  c.globalCompositeOperation = 'multiply'
  for (let i = 0; i < 8; i++) {
    const tube = c.createLinearGradient(i*32,0,i*32+32,0)
    for (const [stop, color] of [[0,'#242424'],[.18,'#777'],[.5,'white'],[.7,'#eee'],[1,'#242424']])
      tube.addColorStop(stop,color)
    c.fillStyle = tube
    c.fillRect(32*i,0,32,256)
  }
  const glow = new T.MeshStandardMaterial({color: 0x305b65, metalness: .34, roughness: .24,
    emissive: hue, emissiveMap: texture(core)})
  const glass = new T.MeshStandardMaterial({color: 0xa7cccd, metalness: .33, roughness: .12,
    transparent: true, opacity: .24, depthWrite: false, envMapIntensity: 2.4})
  // Mantel, fot och tak med svarvade kylflänsar.
  cylinder(node, .88, 2.177, 0, steel)
  cylinder(node, .896, 1.55, -.25, enamel)
  cylinder(node, .903, .464, .762, black)
  for (const y of [-1.093, -.999, .504, 1.008]) {
    cylinder(node, .948, .063, y, black)
    ring(node, .936, .025, y + .025, nickel)
  }
  for (let i = 0; i < 4; i++) {
    cylinder(node, .917 - .061 * i, .044, 1.06 + .052 * i, i%2 ? steel : copper)
  }
  cylinder(node, .695, .053, 1.234, black)
  ring(node, .545, .014, 1.264, nickel)
  cylinder(node, .466, .018, 1.268, enamel)
  ring(node, .347, .011, 1.277, glow)
  repeat(node, 8, (holder, i) => { holder.rotation.y = turn * i / 8 }, holder => {
    const pin = group(holder, 0, 1.269, .618)
    cylinder(pin, .034, .023, 0, brass, 6)
  })
  cylinder(node, .876, .087, -1.163, nickel)
  cylinder(node, .833, .058, -1.217, black)
  ring(node, .864, .016, -1.15, glow)
  const cage = group(node)
  const cells = 24 + 2 * (seed % 4)
  repeat(cage, cells, (arm, i) => { arm.rotation.y = turn * i / cells }, arm => {
    const tube = group(arm, 0, .756, .902)
    cylinder(tube, .057, .408, 0, glow, 12)
    cylinder(tube, .079, .403, 0, glass, 16)
    for (const y of [-.187, .187]) cylinder(tube, .08, .045, y, brass, 12)
  })
  // Sidocellerna sitter på separata ok utanför huvudcylindern.
  for (const side of [-1, 1]) {
    const tank = group(node, side * 1.032, -.075, .013)
    if (side < 0) kit.loose.push({part: tank, x: -.68, y: -.888, rx: .24, rz: 1.18, scale: .65})
    cylinder(tank, .152, 1.405, 0, black)
    cylinder(tank, .16, 1.305, 0, glow)
    cylinder(tank, .185, 1.313, 0, glass)
    for (const y of [-.78, .78]) {
      cylinder(tank, .193, .214, y, enamel)
      cylinder(tank, .12, .357, y, nickel)
      ring(tank, .184, .024, y * .858, brass)
      ring(tank, .184, .019, y * 1.1, steel)
    }
    for (const y of [-.383, .383]) {
      cylinder(tank, .19, .053, y, steel)
      ring(tank, .183, .016, y, nickel)
    }
    for (const x of [-.109, .112]) {
      const brace = group(tank, x, 0, .152)
      cylinder(brace, .021, 1.423, 0, nickel, 10)
    }
    const guard = group(node, side * .818, -.211, .545)
    plate(guard, .075, 1.298, .022, .106, .016, -.087, brass)
  }
  const instrument = group(node, 0, .736, .95)
  const bridge = group(node, 0, .736)
  plate(bridge, 1.214, .197, .085, .394, .013, .609, nickel)
  plate(bridge, 1.184, .169, .065, .032, .011, .993, black)
  instrument.rotation.x = Math.PI / 2
  cylinder(instrument, .233, .183, 0, black)
  ring(instrument, .215, .021, .097, nickel)
  for (let i = 0; i < 20; i++) {
    const pivot = group(instrument)
    pivot.rotation.y = turn * i / 20
    mesh(pivot, new T.BoxGeometry(.013, .011, .035), i < 4 ? brass : glow, 0, .097, .174)
  }
  const needle = group(instrument)
  mesh(needle, new T.BoxGeometry(.024, .015, .06),
    new T.MeshBasicMaterial({color: 0xff4127}), 0, .109, .171)
  return ({time, seconds, status, pulse, dt}) => {
    cage.rotation.y = time * .106
    glow.emissiveIntensity = status === 'lost' ? .06 : 1.13 + pulse * .45
    needle.rotation.y = (seconds - dt) * turn / 60 + .055 * pulse
  }
}

// Väckarklockans mässingsklockor, lyftögla och hammare är egna solider.
// En lätt stöt på hammaren ersätter ett blinkande larm de sista sekunderna.
function alarm(kit, seed) {
  const {T, node, group, cylinder, ring, mesh, material, brass, black, nickel, steel, repeat} = kit
  const patina = material([0x345149, 0x592f21, 0x3f4350, 0x501e11][seed%4], .74, .44)
  const polished = new T.MeshStandardMaterial({color: [0xd07f44,0xd99054,0xc88948][seed%3],
    metalness: .8, roughness: .275, envMapIntensity: 1.77})
  const dial = group(node)
  dial.rotation.x = Math.PI / 2
  cylinder(dial, 1.03, .527, 0, polished, 96)
  cylinder(dial, 1.031, .128, -.041, patina, 96)
  for (const z of [-.244, .245]) {
    ring(dial, 1.015, .048, z, polished)
    ring(dial, 1.027, .014, z*.46, brass)
  }
  cylinder(dial, 1.014, .116, -.283, patina, 80)
  ring(dial, .975, .022, -.349, brass)
  cylinder(dial, .989, .1, .282, black, 80)
  cylinder(dial, .956, .034, .334, patina, 96)
  ring(dial, .968, .042, .369, polished)
  ring(dial, .876, .009, .356, brass)
  // Timstreck runt urtavlan och ett par skruvar på bakstycket.
  const cream = new T.MeshStandardMaterial({color: 0xfce6b5, roughness: .47,
    emissive: 0x765030, emissiveIntensity: .46})
  repeat(dial, 12, (hand, i) => { hand.rotation.y = turn * i / 12 }, hand => {
    mesh(hand, new T.BoxGeometry(.042, .016, .068), cream, 0, .356, -.907)
    for (let i = 1; i < 5; i++) {
      const minute = group(hand)
      minute.rotation.y = turn * i / 60
      mesh(minute, new T.BoxGeometry(.015, .016, .033), cream, 0, .356, -.907)
    }
  })
  repeat(dial, 6, (hand, i) => { hand.rotation.y = turn * i / 6 }, hand => {
    const pin = group(hand, 0, 0, .84)
    cylinder(pin, .046, .032, -.345, brass, 8)
    mesh(pin, new T.BoxGeometry(.061, .015, .01), black, 0, -.362)
  })
  const ear = group(node, 0, .989)
  mesh(ear, new T.TorusGeometry(.302, .028, 10, 56, Math.PI), nickel)
  const striker = group(node, 0, .997)
  cylinder(striker, .021, .185, .091, nickel, 12)
  const mallet = group(striker, 0, .179)
  mallet.rotation.z = Math.PI / 2
  cylinder(mallet, .049, .231, 0, steel)
  for (const y of [-.112, .112]) cylinder(mallet, .061, .028, y, brass)

  const rim = [[.01,.021],[.389,.021],[.409,.049],[.416,.062],[.39,.071],
    [.375,.114],[.346,.168],[.304,.219],[.263,.25],[.181,.289],
    [.118,.304],[.052,.31],[0,.31]].map(p=>new T.Vector2(...p))
  const bells = [-1,1].map(side => {
    const leg = group(node, .607*side, -.784, .021)
    leg.rotation.z = side * .446
    cylinder(leg, .08, .356, -.166, polished)
    cylinder(leg, .096, .054, -.342, brass)
    cylinder(leg, .094, .046, -.379, black)
    footShadow(kit, .776 * side, -1.145, .021)
    const arm = group(node, .582*side, .808)
    cylinder(arm,.06,.42,.032,nickel)
    const bell = group(arm, side * .06, .147)
    kit.loose.push({part: bell, x: .884 * side, y: -.978, rx: -.3, rz: side * .79})
    bell.rotation.z = -side * .412
    mesh(bell, new T.LatheGeometry(rim,64), polished)
    ring(bell, .407, .018, .046, brass)
    cylinder(bell, .399, .051, .012, black)
    cylinder(bell, .069, .044, .318, black)
    cylinder(bell, .051, .051, .346, brass, 8)
    return bell
  })
  return ({time, playing, seconds, pulse}) => {
    const ringing = playing && seconds <= 15
    striker.rotation.z = ringing ? .64 * Math.sin(time*15) : .15 * pulse
    bells.forEach((bell,i)=>{
      bell.rotation.z = (i ? -1 : 1) * (.412 + (ringing ? .033 * Math.sin(time*23) : 0))
    })
  }
}
