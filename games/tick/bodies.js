// Alla kroppar har samma fäste för klocka, kablage och statusinstrument.
// Geometrin skapas vid modellbyte. Bara rörliga delar uppdateras varje bildruta.
const turn = Math.PI * 2

export function buildBody(kit, state) {
  return [iron, fieldCase, vessel, chronometer, dynamite][state.model](kit, state.seed)
}

const travel = (stage, n) => Math.min(1, Math.max(0, stage - n))

// Slagna nitar, en emaljerad typskylt och gallret förekommer på flera modeller.
// Inga tal på typskylten som kan förväxlas med den gemensamma serienummerplåten.
function stud({T, group, cylinder, mesh, nickel, black}, parent, x, y, z, size = .05) {
  const bolt = group(parent, x, y, z)
  bolt.rotation.x = Math.PI / 2
  cylinder(bolt, size*1.3, .012, 0, black, 16)
  cylinder(bolt, size, .027, .013, nickel, 8)
  mesh(bolt, new T.BoxGeometry(size*1.46, .007, size*.24), black, 0, .027).rotation.y = .52
}

function badge({T, group, mesh, plate, canvas, texture, brass}, parent, y, z, title) {
  const holder = group(parent, 0, y, z)
  if (z < 0) holder.rotation.y = Math.PI
  const face = canvas(512, 96)
  const c = face.getContext('2d')
  c.fillStyle = '#262421'
  c.fillRect(0, 0, 512, 96)
  c.fillStyle = c.strokeStyle = '#debf89'
  c.lineWidth = 3
  c.strokeRect(7, 7, 498, 82)
  c.font = 'bold 53px Arial, sans-serif'
  c.textAlign = 'center'
  c.fillText(title.toUpperCase(), 256, 66, 394)
  for (const x of [30, 482]) {
    c.beginPath()
    c.arc(x, 48, 9, 0, turn)
    c.fill()
  }
  c.fillStyle = '#171610a6'
  for (let i=0;i<650;i++) c.fillRect((i*i*113)%509,(i*71)%95,i%23?3:26,1.6)
  plate(holder, .81, .152, .013, .113, .01, -.121, brass)
  mesh(holder, new T.PlaneGeometry(.795,.148), new T.MeshBasicMaterial({map:texture(face)}), 0,0,.005)
}

function gauze({T, canvas, texture}, across, high) {
  const cloth = canvas(64,64)
  const ctx = cloth.getContext('2d')
  for (const [width,color] of [[16,'#292824'],[10,'#735e43'],[4,'#ad9878']]) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (let i=-1;i<=1;i++) {
      ctx.moveTo(64*i,0); ctx.lineTo(64*i+64,64)
      ctx.moveTo(64*i,64); ctx.lineTo(64*i+64,0)
    }
    ctx.stroke()
  }
  const map = texture(cloth)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(across,high)
  return new T.MeshStandardMaterial({map,metalness:.52,roughness:.62,side:T.DoubleSide,alphaTest:.45})
}

// Ett ledat spärrbleck för vart och ett av de två första låsen.
function catchArm(kit, parent, x, y, z, finish) {
  const {group, plate, black, brass} = kit
  const lever = group(parent, x, y, z)
  const stem = group(lever, 0, -.092)
  plate(stem,.109,.316,.035,.043,.012,0,black)
  plate(stem,.088,.296,.024,.024,.009,.048,finish)
  plate(group(lever,0,-.184),.119,.047,.015,.029,.008,.075,brass)
  stud(kit,lever,0,0,.082,.038)
  return lever
}

function iron(kit, seed) {
  const {T, node, material, mesh, group, cylinder, ring, flare, canvas, texture, wickLength, repeat,
    brass, copper, black, steel, nickel, contact} = kit
  const shell = material([0x3e4242, 0x443f38, 0x41444a][seed % 3], .9, .65, .0065)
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
  const oxide = material(0x72583e, .75, .68, .003)
  const red = material(0xab4226,.79,.34,.0027)
  // En bred gummisula tar upp tyngden. Den runda kroppen vilar i en fläns.
  contact(0,0,1.74,1.74)
  cylinder(node,.605,.083,-1.0145,black)
  cylinder(node,.641,.084,-.943,steel)
  ring(node,.632,.021,-.976,nickel)
  ring(node,.645,.028,-.906,oxide)
  cylinder(node,.554,.123,-.835,black)
  repeat(node,24,(arm,i)=>{arm.rotation.y=i*turn/24},arm=>{
    mesh(arm,new T.BoxGeometry(.061,.083,.061),oxide,0,-.94,.628)
  })
  badge(kit,node,-.596,-.863,'Gjutjärnet')

  // Höljet med falsar och nitar.
  for (const y of [-.67, .62]) {
    const radius = Math.sqrt(1 - y * y)
    ring(node, radius - .002, .015, y, black)
    ring(node, radius - .01, .008, y + Math.sign(y) * .016, steel)
  }
  repeat(node,14,(pivot,i)=>{
    pivot.rotation.order = 'YXZ'
    pivot.rotation.y = (.5+i)*turn/14
    pivot.rotation.x = -.619
  }, pivot=>stud(kit,pivot,0,0,.99,.034))
  // Två skydd över de fiktiva trummorna glider isär när det tredje låset öppnas.
  const windows = [-1,1].map(side=>{
    const port = group(node,side*.934,-.082,.166)
    port.rotation.y = side*1.09
    const hub = group(port)
    hub.rotation.x = Math.PI/2
    cylinder(hub,.421,.124,0,black)
    ring(hub,.391,.038,.058,oxide)
    ring(hub,.328,.017,.071,nickel)
    const core = material(0xac4624,.6,.44)
    cylinder(hub,.3,.087,.033,core)
    ring(hub,.209,.029,.086,brass)
    cylinder(hub,.122,.057,.091,black)
    mesh(port,new T.CircleGeometry(.319,48),gauze(kit,7,7),0,0,.13)
    for (const y of [-.157,.157])
      mesh(port,new T.BoxGeometry(.423,.031,.042),nickel,side*.283,y,.126)
    const hatch = group(port,-side*.009,0,.153)
    hatch.rotation.x = Math.PI/2
    cylinder(hatch,.325,.061,0,steel)
    ring(hatch,.304,.016,.026,oxide)
    const cap = group(port,0,0,.187)
    const arm = catchArm(kit,cap,0,.09,0,red)
    return (stage)=>{
      const open = travel(stage,2)
      arm.rotation.z = -side*travel(stage,side<0?0:1)*1.8
      cap.position.x = hatch.position.x = side*(.289*open+.106*travel(stage,3))
      core.emissive.set(stage>=4?0x328c69:0xbf5024)
      core.emissiveIntensity = open*.52
    }
  })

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
  const arc = new T.CubicBezierCurve3(v(0, 1.16), v(-.02, 1.57), v(.35, 1.258 + Math.sin(seed * 1.21) * .032, .05), v(.55 + .032 * Math.cos(seed), 1.43, .06))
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
  sparks.scale.setScalar(.54)
  fire.add(sparks)
  const flame = new T.PointLight(0xff952c, 1.5, 1.2)
  fire.add(flame)

  return ({seconds, playing, dt, time, stage}) => {
    windows.forEach(open=>open(stage))
    flame.visible = sparks.visible = playing
    // Minska ritlängden på alla tre trådarna. Gnistan följer den sista biten.
    const length = wickLength(seconds - (playing ? dt : 0))
    for (const part of wick) part.geometry.setDrawRange(0, 6 * sides * Math.floor(sections * length))
    fibers.geometry.setDrawRange(0, 2 * Math.floor(hairs.length / 2 * length))
    arc.getPointAt(length, fire.position)
    flame.intensity = .57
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
  const mount = group(node, 0, .731, .747)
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
  return stage => { dial.rotation.y = start + stage * Math.PI/2 }
}

function fieldCase(kit, seed) {
  const {T, node, group, cylinder, ring, plate, mesh, material, brass, copper, black, steel, nickel, repeat, contact} = kit
  const paint = material([0x666d4e, 0x464d42, 0x686044, 0x405655][seed % 4], .89, .34, .0029)
  const rail = material(0x8c7c60, .65, .71,.002)
  const lever = material(0xbe5026,.82,.39,.002)
  const rubber = material(0x211c16,.98,.08,.005)
  const lamp = material(0xa55327,.36,.33)
  const doors = []
  contact(0,0,2.944,1.58)
  // Dubbel dörr, tätningslist och genomgående skyddsbeslag.
  plate(node, 2.03, 1.91, .104, .94, .079, -.47, paint)
  plate(node, 1.97, 1.867, .102, .066, .029, .519, black)
  plate(node, 1.93, 1.83, .088, .035, .02, .557, rail)
  plate(node, 1.897, 1.793, .074, .036, .015, .571, paint)
  badge(kit,node,-.68,-.592,'Fältväskan')
  // Fast instrumentbrygga. Två skjutluckor löper bakom den utan att
  // skymma etappens ikon, lysdioderna eller den stora displayen.
  plate(group(node,0,.718),1.166,.119,.052,.066,.006,.764,steel)
  plate(group(node,0,.718),1.729,.437,.056,.046,.017,.599,black)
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
      cylinder(foot, .153, .14, 0, rubber)
      cylinder(foot, .158, .027, .017, rail)
      contact(side*.734,sign*.31,.551,.551)
    }
    const bar = group(node, side * .488, 1, .013)
    cylinder(bar, .158, .081, .054, black)
    cylinder(bar, .135, .068, .088, brass)
    cylinder(bar, .071, .215, .185, nickel)
    mesh(bar, new T.SphereGeometry(.076, 18, 12), rail, 0, .284)
    const sidePanel = group(node, side * 1.048)
    sidePanel.rotation.y = side * Math.PI / 2
    plate(sidePanel, .863, 1.253, .045, .032, .016, .004, steel)
    plate(sidePanel, .819, 1.214, .03, .028, .009, .032, paint)
    for (let i = 0; i < 7; i++) {
      const slat = group(sidePanel, 0, .47 - i * .128)
      plate(slat, .67, .055, .019, .018, .003, .064, black)
      mesh(slat, new T.BoxGeometry(.675, .036, .081), steel, 0, .029, .104).rotation.x = .27
    }
    // Smala sidoluckor med gångjärn samt en egen arm som måste frigöras först.
    const hinge = group(node,side*.995,-.097,.654)
    const wing = group(hinge, -side*.092)
    plate(wing,.146,1.126,.04,.055,.014,0,rail)
    plate(wing,.128,1.088,.025,.017,.008,.062,paint)
    const arm = catchArm(kit,wing,0,.232,.093,lever)
    repeat(wing,5,(piece,i)=>{piece.position.y=-.445+i*.059},piece=>{
      mesh(piece,new T.BoxGeometry(.096,.028,.034),copper,0,0,.09)
    })
    // Den synliga kärnan är ett stiliserat instrument med glaskapslar.
    const bay = group(node,side*.52,.718,.67)
    repeat(bay,5,(part,i)=>{part.position.x=(i-2)*.108},part=>{
      cylinder(part,.043,.346,0,lamp)
      for (const y of [-.145,.145]) ring(part,.043,.011,y,brass)
    })
    const cover = group(node,side*.541,.721,.727)
    plate(cover,.552,.395,.039,.034,.013,-.012,rail)
    plate(cover,.538,.381,.031,.023,.008,.017,paint)
    repeat(cover,6,(part,i)=>{part.position.x=-.19+i*.076},part=>{
      plate(part,.033,.266,.016,.009,.002,.048,black)
    })
    doors.push(stage=>{
      const release = travel(stage,side<0?0:1)
      arm.rotation.z = side*release*1.41
      hinge.rotation.y = side*Math.max(0,release-.49)*4.34
      cover.position.x = side*(.541+.31*travel(stage,2)+.066*travel(stage,3))
    })
    const ridge = group(node,side*.894,0,-.565)
    plate(ridge,.124,1.676,.042,.054,.014,-.042,steel)
    plate(ridge,.072,1.481,.018,.019,.009,-.071,paint)
  }
  const grip = group(node, 0, 1.284, .013)
  grip.rotation.z = Math.PI / 2
  cylinder(grip, .075, .98, 0, nickel)
  cylinder(grip, .097, .703, 0, rubber)
  for (let i = -6; i <= 6; i++)
    ring(grip, .094, .009, .055 * i, Math.abs(i) === 6 ? brass : steel)
  const dial = lockWheel(kit,seed)
  return ({stage})=>{
    dial(stage)
    doors.forEach(open=>open(stage))
    lamp.emissive.set(stage>=4?0x4a966c:0xb75619)
    lamp.emissiveIntensity = .45*travel(stage,2)
  }
}

function vessel(kit, seed) {
  const {T, node, group, cylinder, ring, plate, mesh, material, brass, copper, black, steel, nickel,
    canvas, texture, repeat, contact} = kit
  const enamel = material([0x9e4b21, 0x405e65, 0x713620, 0x535652][seed % 4], .84, .39,.0027)
  const hue = [0xb3723a,0x59716c,0x954324,0x697774][seed%4]
  const oxide = material(0x876846,.72,.72,.003)
  const guards = []
  contact(0,0,2.305,2.305)
  badge(kit,node,-.712,-.923,'Tryckkärlet')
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
  const glow = new T.MeshStandardMaterial({color: 0x533822, metalness: .4, roughness: .33,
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
  const vent = cylinder(node,.714,.153,1.001,glow)
  const cap = group(node)
  cylinder(cap,.885,.061,1.066,oxide)
  ring(cap,.825,.021,1.097,nickel)
  cylinder(cap,.705,.049,1.119,black)
  ring(cap,.559,.017,1.143,nickel)
  cylinder(cap,.526,.034,1.136,enamel)
  ring(cap,.346,.016,1.146,brass)
  repeat(cap,12,(holder,i)=>{ holder.rotation.y = turn*i/12 },holder=>{
    const pin = group(holder,0,1.1,.756)
    cylinder(pin,.045,.033,0,nickel,6)
    cylinder(pin,.023,.042,0,black,8)
  })
  cylinder(node, .876, .087, -1.163, nickel)
  cylinder(node, .833, .058, -1.217, black)
  ring(node, .864, .016, -1.15, oxide)
  const cage = group(node)
  const cells = 24 + 2 * (seed % 3)
  repeat(cage, cells, (arm, i) => { arm.rotation.y = turn * i / cells }, arm => {
    const tube = group(arm, 0, .756, .902)
    cylinder(tube, .057, .408, 0, glow, 12)
    cylinder(tube, .079, .403, 0, glass, 16)
    for (const y of [-.187, .187]) cylinder(tube, .08, .045, y, oxide, 12)
  })
  const net = gauze(kit,11,4)
  const safety = material(0x994426,.78,.28)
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
    for (const y of [-.43,-.344,.382]) {
      cylinder(tank, .19, .053, y, steel)
      ring(tank, .183, .016, y, nickel)
    }
    for (const x of [-.109, .112]) {
      const brace = group(tank, x, 0, .152)
      cylinder(brace, .021, 1.423, 0, nickel, 10)
    }
    const guard = group(node, side * .818, -.211, .545)
    plate(guard, .075, 1.298, .022, .106, .016, -.087, oxide)
    // Avläsningsstreck i skyddsglasets ytterkant.
    repeat(tank,12,(mark,i)=>{mark.position.y=-.298+i*.057},mark=>{
      mesh(mark,new T.BoxGeometry(.089,.013,.008),nickel,side*.051,0,.186)
    })
    for (const y of [-.55,.55]) stud(kit,guard,0,y,.041,.028)
    const handle = catchArm(kit,tank,0,.386,.216,safety)
    // Gallren löper runt manteln på var sin skena. I slutläget når de
    // olika radierna runt baksidan utan att skära genom varandra.
    const guardRail = group(node,0,.756)
    const start = side<0?-1.512:.16
    const radius = side<0?.992:1.021
    mesh(guardRail,new T.CylinderGeometry(radius,radius,.422,24,1,true,start,1.352),net)
    for (const y of [-.211,.211])
      mesh(guardRail,new T.CylinderGeometry(radius+.009,radius+.009,.05,24,1,true,start,1.352),nickel,0,y)
    for (const a of [start,start+.676,start+1.352]) {
      const support = group(guardRail,Math.sin(a)*radius,0,Math.cos(a)*radius)
      cylinder(support,.029,.459,0,oxide)
    }
    guards.push(stage=>{
      const lifted = travel(stage,side<0?0:1)
      handle.rotation.z = side*lifted*1.52
      guardRail.rotation.y = side*(.49*lifted+.67*travel(stage,2)+.32*travel(stage,3))
    })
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
  return ({seconds, status, stage}) => {
    guards.forEach(open=>open(stage))
    cap.position.y = .076*travel(stage,2)+.039*travel(stage,3)
    vent.position.y = 1.001+cap.position.y
    glow.emissive.set(stage>=4?0x60937b:hue)
    glow.emissiveIntensity = status==='lost' ? .06 : .325+.27*travel(stage,2)
    needle.rotation.y = seconds*turn/60
  }
}

// Marin kronometer. Två gångjärnsförsedda glaslock skyddar var sitt
// urverk och en tredje lucka lyfter upp kronan mellan bärbygelns fästen.
function chronometer(kit, seed) {
  const {T,node,group,cylinder,ring,plate,mesh,material,brass,black,nickel,steel,repeat,contact} = kit
  const patina = material([0x345149,0x592f21,0x3f4350,0x501e11][seed%4],.82,.48,.0026)
  const bronze = material([0xbc8150,0xcd8944,0xb77b4b][seed%3],.53,.81,.0011)
  const mahogany = material(0x653123,.82,.22,.003)
  const dial = group(node)
  dial.rotation.x = Math.PI/2
  cylinder(dial,1.03,.527,0,bronze,96)
  cylinder(dial,1.031,.235,-.041,patina,96)
  for (const z of [-.244,.245]) {
    ring(dial,1.015,.048,z,bronze)
    ring(dial,1.027,.014,z*.55,brass)
  }
  cylinder(dial,1.014,.116,-.283,patina,80)
  ring(dial,.975,.022,-.349,brass)
  cylinder(dial,.989,.1,.282,black,80)
  cylinder(dial,.956,.034,.334,patina,96)
  ring(dial,.968,.042,.369,bronze)
  ring(dial,.876,.009,.356,brass)
  badge(kit,node,-.596,-.412,'Kronometern')

  // Graverad minutskala och mässingsbeslag kring det mörka glaset.
  const cream = material(0xffdfae,.57,.27)
  cream.emissive.set(0x644d31)
  repeat(dial,12,(hand,i)=>{ hand.rotation.y=turn*i/12 },hand=>{
    mesh(hand,new T.BoxGeometry(.042,.016,.068),cream,0,.356,-.907)
    for (let i=1;i<5;i++) {
      const minute = group(hand)
      minute.rotation.y=turn*i/60
      mesh(minute,new T.BoxGeometry(.015,.016,.033),cream,0,.356,-.907)
    }
  })
  repeat(dial,8,(hand,i)=>{ hand.rotation.y=turn*i/8 },hand=>{
    const pin = group(hand,0,0,.84)
    cylinder(pin,.046,.032,-.345,brass,8)
    mesh(pin,new T.BoxGeometry(.061,.015,.01),black,0,-.362)
  })

  // En bred sockel av trä, mässing och gummi bär hela instrumentet.
  contact(0,0,2.88,1.56)
  const stand = group(node,0,-1.05)
  plate(stand,2.228,.157,.058,.761,.029,-.381,mahogany)
  plate(stand,2.215,.039,.012,.787,.013,-.393,bronze)
  const coverGlass = new T.MeshStandardMaterial({color:0xb6dfdf,metalness:.5,roughness:.16,
    opacity:.24,transparent:true,depthWrite:false,envMapIntensity:2.4})
  const wheels = []
  for (const side of [-1,1]) {
    const base = group(node,side*.886,-1.146)
    plate(base,.342,.046,.018,.665,.011,-.332,black)
    contact(side*.886,0,.752,1.052)
    const upright = group(node,side*1.061,-.447)
    plate(upright,.126,1.128,.054,.352,.021,-.176,bronze)
    plate(upright,.052,.864,.024,.021,.011,.197,patina)
    const trunnion = group(node,side*1.069,.029)
    trunnion.rotation.z = -side*Math.PI/2
    cylinder(trunnion,.166,.318,0,steel)
    cylinder(trunnion,.21,.128,.082,bronze)
    ring(trunnion,.188,.021,.14,brass)
    cylinder(trunnion,.128,.087,.148,black)
    cylinder(trunnion,.098,.126,.159,nickel,8)

    const hub = group(node,side*.49,.643,.38)
    const shaft = group(hub)
    shaft.rotation.x = Math.PI/2
    cylinder(shaft,.161,.035,0,black)
    ring(shaft,.155,.014,.028,bronze)
    const gear = group(shaft)
    ring(gear,.101,.016,.04,brass)
    cylinder(gear,.032,.039,.04,nickel)
    repeat(gear,16,(spoke,i)=>{ spoke.rotation.y=i*turn/16 },spoke=>{
      mesh(spoke,new T.BoxGeometry(.022,.02,.033),brass,0,.04,.119)
    })
    repeat(gear,5,(spoke,i)=>{ spoke.rotation.y=i*turn/5 },spoke=>{
      mesh(spoke,new T.BoxGeometry(.022,.024,.098),brass,0,.04,.047)
    })
    cylinder(shaft,.14,.012,.066,coverGlass,48)
    const hinge = group(hub,side*.169,0,.099)
    cylinder(hinge,.025,.148,0,nickel)
    const lid = group(hinge,-side*.168)
    lid.rotation.x = Math.PI/2
    cylinder(lid,.151,.034,0,bronze)
    ring(lid,.123,.012,.02,brass)
    cylinder(lid,.107,.041,0,patina)
    mesh(lid,new T.BoxGeometry(.113,.023,.024),brass,0,.029,0)
    kit.loose.push({part:lid,x:.925*side,y:-1.099,rx:.41,rz:side*.8})
    wheels.push((stage,seconds)=>{
      hinge.rotation.y = side*(1.9*travel(stage,side<0?0:1)+.72*travel(stage,2))
      gear.rotation.y = side*(stage*2+seconds*.072)
    })
  }
  const lamp = material(0x804527,.6,.51)
  const stem = cylinder(node,.123,.251,.931,lamp)
  const crown = group(node,0,1.046)
  cylinder(crown,.184,.076,0,bronze)
  ring(crown,.174,.015,-.029,brass)
  repeat(crown,24,(arm,i)=>{arm.rotation.y=i*turn/24},arm=>{
    mesh(arm,new T.BoxGeometry(.025,.056,.022),nickel,0,0,.181)
  })
  const bow = group(node,0,.614)
  mesh(bow,new T.TorusGeometry(.628,.033,10,64,Math.PI),bronze)
  for (const side of [-1,1]) {
    const eye = group(node,side*.548,.924)
    eye.rotation.z = -side*.59
    cylinder(eye,.065,.201,0,black)
    ring(eye,.067,.017,.089,brass)
  }
  return ({stage,seconds})=>{
    wheels.forEach(open=>open(stage,seconds))
    crown.position.y = 1.046+.094*travel(stage,2)+.033*travel(stage,3)
    stem.position.y = crown.position.y-.115
    crown.rotation.y = stage*1.2
    lamp.emissive.set(stage>=4?0x1aa879:0xa54716)
    lamp.emissiveIntensity = travel(stage,2)
  }
}

// Rött teaterpapper med veck, bortskavd färg och mörkare kanter.
function paper({T, canvas, texture}, seed) {
  const sheet = canvas(512,512)
  const c = sheet.getContext('2d')
  const ground = c.createLinearGradient(0,0,0,512)
  for (const [stop,color] of [[0,'#651a10'],[.04,'#b52e16'],[.13,'#c73c22'],
    [.42,'#ba2e1c'],[.72,'#b62b12'],[.96,'#ce3822'],[1,'#792016']]) ground.addColorStop(stop,color)
  c.fillStyle = ground
  c.fillRect(0,0,512,512)
  const rnd = ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for (let i=0;i<19000;i++) {
    const x = rnd()*512, y = rnd()*512
    c.fillStyle = i%2?'#66170630':'#ffb4902d'
    c.fillRect(x,y,rnd()*3,1+Math.pow(rnd(),19)*30)
  }
  for (const y of [0,512]) {
    for (let i=0;i<200;i++) {
      c.fillStyle = i%3?'#ffc68d91':'#711c07db'
      c.fillRect(rnd()*512,y,2+rnd()*14,Math.pow(rnd(),6)*(y?-22:22))
    }
  }
  const map = texture(sheet)
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0018,roughness:.91,metalness:.045})
}

// Filmrekvisita. Pappersformen, remmarna och urtavlan är fristående dekordelar.
function dynamite(kit, seed) {
  const {T,node,group,mesh,cylinder,ring,plate,material,texture,canvas,repeat,contact,black,steel,brass,nickel} = kit
  const red = paper(kit,seed)
  const kraft = material(0xac3520,.94,.06,.0031)
  const leather = material(0x301f17,.93,.12,.0059)
  const seam = material(0x96714f,.78,.26,.004)
  const roll = group(node)
  roll.rotation.z = Math.PI/2
  cylinder(roll,.832,2.035,0,kraft,64)
  const folded = canvas(192,192)
  const paint = folded.getContext('2d')
  paint.translate(96,96)
  paint.fillStyle='#9f2917'
  paint.fillRect(-96,-96,192,192)
  for (let i=0;i<23;i++) {
    paint.rotate(turn/23)
    const color = paint.createLinearGradient(-18,77,6,81)
    color.addColorStop(0,'#74210e')
    color.addColorStop(.64,'#c64426')
    color.addColorStop(1,'#812014')
    paint.fillStyle = color
    paint.beginPath()
    paint.moveTo(-21,99)
    paint.lineTo(13,97)
    paint.lineTo(8,45+12*Math.sin(i*12))
    paint.fill()
  }
  const crimp = new T.MeshStandardMaterial({map:texture(folded),roughness:.86,metalness:.08})
  // Buktande papperssilhuett med präglade ändytor.
  const flutes = [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]]
  for (let i=0;i<12;i++) {
    const a=turn*i/12
    flutes.push([.793*Math.cos(a),.737*Math.sin(a)])
  }
  repeat(roll,flutes.length,(part,i)=>{
    part.position.set(flutes[i][0],.018*Math.sin(i+seed),flutes[i][1])
    part.rotation.y = i*1.72
  },end=>{
    cylinder(end,.21,2.254,0,red,36)
    for (const side of [-1,1]) {
      ring(end,.188,.021,side*1.124,kraft)
      cylinder(end,.173,.018,side*1.132,kraft,28)
      ring(end,.153,.008,side*1.143,red)
      mesh(end,new T.CircleGeometry(.148,28),crimp,0,side*1.144).rotation.x=-side*Math.PI/2
    }
  })
  const catches = []
  for (const side of [-1,1]) {
    const strap = group(roll,0,side*.894)
    const band = mesh(strap,new T.CylinderGeometry(1.034,1.034,.166,72,1,true),leather)
    band.scale.z = .941
    for (const y of [-.087,.087]) {
      const piping = ring(strap,1.025,.018,y,black)
      piping.scale.y = .941
    }
    repeat(strap,84,(part,i)=>{
      const a = i*turn/84
      part.rotation.y = a
      part.position.set(Math.sin(a)*1.038,0,Math.cos(a)*.976)
    },part=>{
      for (const y of [-.059,.059])
        mesh(part,new T.BoxGeometry(.044,.014,.006),seam,0,y,0)
    })
    const buckle = group(node,side*.891,0,.974)
    plate(buckle,.203,.401,.039,.036,.011,-.019,brass)
    plate(buckle,.16,.339,.02,.025,.009,.019,black)
    const arm = catchArm(kit,buckle,0,.114,.032,nickel)
    arm.rotation.order = 'YXZ'
    arm.scale.setScalar(.91)
    if (side<0) kit.loose.push({part:buckle,x:-1.008,y:-1.127,rx:.57,rz:1.04})
    const pad = group(node,side*.848,-1.012)
    plate(pad,.343,.088,.021,.684,.018,-.342,black)
    contact(side*.848,0,.708,1.134)
    // Små skjutlock med mekaniska färgfält i stället för lysrör.
    const flag = group(node,side*.632,.63,.876)
    plate(flag,.204,.186,.018,.036,.011,0,black)
    plate(flag,.172,.158,.012,.014,.006,.034,brass)
    const cap = group(flag,0,0,.062)
    plate(cap,.205,.191,.021,.035,.01,0,steel)
    stud(kit,cap,0,0,.046,.039)
    const green = material(0x58b796,.79,.08)
    const tab = plate(group(flag),.175,.161,.012,.014,.006,.036,green)
    catches.push(stage=>{
      const release = side*travel(stage,side<0?0:1)
      arm.rotation.y=release*.829
      arm.rotation.z=release*1.29
      cap.position.x=side*travel(stage,2)*.204
      tab.position.y=-.192*(1-travel(stage,3))
      tab.visible=stage>3
    })
  }
  plate(group(node,0,-.582),1.532,.586,.086,.463,.026,.356,steel)
  badge(kit,node,-.674,-.79,'Dynamiten')

  const clock = group(node,0,.754,.891)
  clock.rotation.x=Math.PI/2
  cylinder(clock,.337,.247,-.021,black,64)
  ring(clock,.319,.025,.128,brass)
  const dial = canvas(384,384)
  const c = dial.getContext('2d')
  c.fillStyle='#ead6ac'
  c.fillRect(0,0,384,384)
  c.translate(192,192)
  for (let i=0;i<60;i++) {
    c.fillStyle = i<5?'#b34025':'#271d16'
    c.fillRect(i%5?-2:-5,-184,i%5?4:10,i%5?17:39)
    c.rotate(turn/60)
  }
  const face = mesh(clock,new T.CircleGeometry(.301,64),new T.MeshBasicMaterial({map:texture(dial)}),0,.117)
  face.rotation.x = -Math.PI/2
  const hand = group(clock)
  mesh(hand,new T.BoxGeometry(.024,.012,.183),material(0x9b210f,.75,.22),0,.132,-.196)
  plate(group(node,0,.736),1.138,.107,.04,.119,.012,.826,steel)
  return ({stage,seconds})=>{
    catches.forEach(open=>open(stage))
    hand.rotation.y = -seconds*turn/60
  }
}
