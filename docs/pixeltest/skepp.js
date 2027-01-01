// Ett öppet skepp med sex rum, en planet och stenar som kommer emot det.
import * as T from '../../games/tick/vendor/three.module.min.js'
import {figur} from './figurer.js'

let fro=11
const slump=()=>(fro=(fro*16807)%2147483647)/2147483647
const V=(x,y,z)=>new T.Vector3(x,y,z)
const texturer=[]
function karta(w,h,rita){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  rita(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.NearestFilter
  texturer.push(t)
  return t
}
// Målad plåt med fogar, nitar och slitna fläckar. En ruta motsvarar 1,6 meter.
function plat(farg,slitage,rost='#6d4436'){
  return new T.MeshLambertMaterial({map:karta(64,64,(x,w,h)=>{
    x.fillStyle=farg
    x.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      x.globalAlpha=.05+slump()*.06
      x.fillStyle=slump()<.5?'#fff':'#000'
      x.fillRect(slump()*60|0,slump()*60|0,8+slump()*18|0,5+slump()*9|0)
    }
    x.globalAlpha=1
    x.fillStyle=rost
    for(let i=0;i<slitage;i++){
      const a=slump()*58|0,b=slump()*58|0
      x.fillRect(a,b,2+slump()*7|0,2+slump()*3|0)
      x.fillRect(a+1,b+1,1+slump()*4|0,3+slump()*4|0)
    }
    x.fillStyle='#0006'
    x.fillRect(0,0,64,2)
    x.fillRect(0,0,2,64)
    x.fillStyle='#fff3'
    x.fillRect(0,2,64,1)
    x.fillRect(2,0,1,64)
    for(const a of [7,55]) for(const b of [7,55]){
      x.fillStyle='#0007'
      x.fillRect(a,b,4,4)
      x.fillStyle='#fff6'
      x.fillRect(a,b,3,2)
    }
  })})
}
const lysande=(farg,styrka=1.6)=>new T.MeshBasicMaterial({color:new T.Color(farg).multiplyScalar(styrka)})
const ljus=(farg,a)=>new T.MeshBasicMaterial({color:farg,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})

export function bygg(){
  const scen=new T.Scene()
  scen.background=new T.Color('#050818')
  const kam=new T.PerspectiveCamera(38,16/9,.5,400)
  const M={
    teal:plat('#4f8279',9),rost:plat('#a84433',7,'#7a3a2c'),vit:plat('#c3ad95',6),
    mork:plat('#4b3b3c',3,'#33282b'),golv:plat('#6b5148',2,'#54403b'),vagg:plat('#835b46',3,'#684636'),
    kant:new T.MeshLambertMaterial({color:'#c99a7c'}),jarn:new T.MeshLambertMaterial({color:'#6f6265'}),
    tra:new T.MeshLambertMaterial({color:'#b06a35'}),rod:new T.MeshLambertMaterial({color:'#ff4a2e',emissive:'#a01a0c',emissiveIntensity:.5}),
    lampa:lysande('#ffb347',1.3),glod:lysande('#ff8a24',1.25),cyan:lysande('#47e6ff',1.5),gron:lysande('#37d94b',.9),svart:new T.MeshBasicMaterial({color:'#0b1020'})
  }
  const skepp=new T.Group()
  scen.add(skepp)
  const satt=(g,m,x,y,z,till=skepp)=>{
    const o=new T.Mesh(g,m)
    o.position.set(x,y,z)
    o.castShadow=o.receiveShadow=!(m.isMeshBasicMaterial)
    till.add(o)
    return o
  }
  // Lådans mönster följer måtten, så att plåtarna blir lika stora överallt.
  const lada=(w,h,d,m,x,y,z,till)=>{
    const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,mat=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]
    for(let i=0;i<24;i++) u.setXY(i,u.getX(i)*mat[i>>2][0]/1.6,u.getY(i)*mat[i>>2][1]/1.6)
    return satt(g,m,x,y,z,till)
  }
  const ror=(r1,r2,h,m,x,y,z,till,n=14)=>satt(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,till)
  const platta=(punkter,djup,m,y)=>{
    const g=new T.ExtrudeGeometry(new T.Shape(punkter.map(([x,z])=>new T.Vector2(x,-z))),{depth:djup,bevelEnabled:false})
    g.attributes.uv.array.forEach((v,i,a)=>{a[i]=v/1.6})
    const o=satt(g,m,0,y,0)
    o.rotation.x=-Math.PI/2
    return o
  }

  // Skrov
  const nos=[[-1.75,-3],[-1.75,-4.3],[-1.05,-5.3],[1.05,-5.3],[1.75,-4.3],[1.75,-3]]
  platta([...nos,[3.3,-3],[3.3,1.5],[2.75,1.9],[2.75,4.3],[-2.75,4.3],[-2.75,1.9],[-3.3,1.5],[-3.3,-3]],.5,M.mork,-.5)
  platta([...nos,[3.3,-3],[3.3,1.5],[2.75,1.9],[2.75,4.3],[-2.75,4.3],[-2.75,1.9],[-3.3,1.5],[-3.3,-3]],.04,M.golv,0)
  const gang=new T.MeshLambertMaterial({color:'#8d7468'})
  lada(1.15,.03,4.4,gang,0,.05,-.75)
  // Väggar: [x1,z1,x2,z2]. Överkanten är ljus så att rummen går att skilja åt.
  const H=1.05,tj=.2
  const vagg=(x1,z1,x2,z2,h=H)=>{
    const l=Math.hypot(x2-x1,z2-z1),g=new T.Group()
    g.position.set((x1+x2)/2,0,(z1+z2)/2)
    g.rotation.y=-Math.atan2(z2-z1,x2-x1)
    skepp.add(g)
    lada(l+tj*.9,h,tj,M.vagg,0,h/2,0,g)
    lada(l+tj*1.2,.11,tj*1.5,M.kant,0,h+.05,0,g)
  }
  for(const s of [-1,1]){
    vagg(s*3.3,-3,s*3.3,1.5)
    vagg(s*3.3,1.5,s*2.75,1.9)
    vagg(s*2.75,1.9,s*2.75,4.3)
    vagg(s*3.3,-3,s*.68,-3)
    vagg(s*3.3,-.75,s*.68,-.75)
    vagg(s*3.3,1.5,s*.68,1.5)
    vagg(s*.68,-3,s*.68,-2.5)
    vagg(s*.68,-1.45,s*.68,-.15)
    vagg(s*.68,.85,s*.68,1.5)
    vagg(s*1.75,-3,s*1.75,-4.3)
  }
  vagg(-2.75,4.3,2.75,4.3)
  for(const [a,b,c,d] of [[-1.75,-4.3,-1.05,-5.3],[-1.05,-5.3,1.05,-5.3],[1.05,-5.3,1.75,-4.3]]){
    vagg(a,b,c,d,.45)
    const l=Math.hypot(c-a,d-b),ruta=satt(new T.PlaneGeometry(l,.6),new T.MeshBasicMaterial({color:'#4fb8d8',transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}),(a+c)/2,.8,(b+d)/2)
    ruta.rotation.y=-Math.atan2(d-b,c-a)
    for(const [x,z] of [[a,b],[c,d]]) lada(.14,.95,.14,M.kant,x,.65,z)
  }
  // Vingar, motorer och rör
  for(const s of [-1,1]){
    const g=new T.Group()
    g.position.set(s*2.9,-.35,2.2)
    g.rotation.z=-s*.13
    skepp.add(g)
    const form=(p,m,y,h)=>{
      const ge=new T.ExtrudeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(s*x,-z))),{depth:h,bevelEnabled:false})
      ge.attributes.uv.array.forEach((v,i,a)=>{a[i]=v/1.6})
      const o=satt(ge,m,0,y,0,g)
      o.material.side=T.DoubleSide
      o.rotation.x=-Math.PI/2
    }
    form([[0,-1.9],[1.5,-.9],[1.5,1.9],[0,1.9]],M.rost,0,.34)
    form([[1.5,-.9],[3.1,.3],[3.1,1.8],[1.5,1.9]],M.teal,.03,.26)
    form([[3.1,.3],[3.9,.9],[3.9,1.7],[3.1,1.8]],M.rost,.06,.2)
    const m=ror(.62,.72,1.9,M.vit,s*3.75,-.2,3.7)
    m.rotation.x=Math.PI/2
    const i=ror(.5,.5,.1,M.svart,s*3.75,-.2,4.67)
    i.rotation.x=Math.PI/2
    for(const z of [2.5,3.2]){
      const b=ror(.13,.13,1.1,M.jarn,s*3.2,.25,z)
      b.rotation.z=Math.PI/2
    }
    lada(.5,.8,1.7,M.rost,s*3.62,.05,-1.9)
    lada(.42,.7,1.2,M.teal,s*3.6,.05,.3)
  }
  const munk=ror(.95,1.15,1,M.vit,0,-.05,4.85)
  munk.rotation.x=Math.PI/2
  const hals=ror(.82,.82,.1,M.svart,0,-.05,5.36)
  hals.rotation.x=Math.PI/2
  const laga=new T.Group()
  laga.position.set(0,-.05,5.4)
  skepp.add(laga)
  for(const [r,l,m] of [[.78,2.1,ljus('#ff7a1f',.75)],[.55,1.5,ljus('#ffd34a',.9)],[.42,.8,ljus('#6fefff',1)]]){
    const k=satt(new T.ConeGeometry(r,l,12,1,true),m,0,0,l/2,laga)
    k.rotation.x=Math.PI/2
  }
  // Lampor: en lysande list och en punkt i varje rum
  const lampor=[]
  for(const [x,z,farg,i] of [[0,-4.1,'#ffb060',5],[-2,-1.95,'#ffb050',5],[-2,.35,'#ffb050',5],[2,-1.95,'#7fd6ff',5.5],[2,.35,'#ffa040',5.5],[0,2.9,'#ffb050',8]]){
    const p=new T.PointLight(farg,i,4.2,1.5)
    p.position.set(x,1.15,z)
    skepp.add(p)
    lampor.push(p)
  }
  for(const [x,z,b] of [[-2,-2.87,.7],[-2,-.62,.7],[2,-2.87,.7],[2,-.62,.7],[-1.7,1.63,.8],[1.7,1.63,.8]]) lada(b,.13,.06,M.lampa,x,.78,z)

  // 1 Ratten
  const ratt=new T.Group()
  ratt.position.set(.55,.72,-4.35)
  ratt.rotation.x=-.5
  skepp.add(ratt)
  satt(new T.TorusGeometry(.42,.07,8,20),M.tra,0,0,0,ratt)
  for(let i=0;i<4;i++) lada(1.2,.07,.07,M.tra,0,0,0,ratt).rotation.z=i*Math.PI/4
  lada(2,.5,.35,M.jarn,0,.25,-4.85)
  for(let i=0;i<6;i++) lada(.18,.06,.14,i%3?M.lampa:M.gron,-.75+i*.3,.53,-4.82)
  // 2 Radarn
  lada(1.1,.95,.16,M.jarn,-1.45,.62,-2.78)
  const skarm=satt(new T.CircleGeometry(.4,24),M.gron,-1.45,.68,-2.68)
  const svep=satt(new T.CircleGeometry(.38,8,0,.7),lysande('#c6ff9a',1.3),0,0,.02,skarm)
  const parabol=new T.Group()
  parabol.position.set(-3.5,1.15,-2.4)
  skepp.add(parabol)
  ror(.07,.1,.7,M.jarn,0,-.1,0,parabol)
  const skal=satt(new T.SphereGeometry(.5,16,8,0,7,0,1.1),M.vit.clone(),0,.45,-.05,parabol)
  skal.material.side=T.DoubleSide
  skal.rotation.x=Math.PI/2-.1
  // Strålen tonar ut: toppen är ljus och basen svart, vilket blir osynligt med additivt ljus.
  const kg=new T.ConeGeometry(1.5,7,20,6,true),kf=[]
  for(let i=0;i<kg.attributes.position.count;i++){ const a=Math.max(0,kg.attributes.position.getY(i)/7+.5); kf.push(a,a,a) }
  kg.setAttribute('color',new T.Float32BufferAttribute(kf,3))
  const km=ljus('#ffd76a',.34)
  km.vertexColors=true
  const kon=satt(kg,km,0,.45,-3.7,parabol)
  kon.rotation.x=Math.PI/2
  parabol.rotation.y=.75
  // 3 Kanonen
  const kanon=new T.Group()
  kanon.position.set(-2.5,.75,.35)
  skepp.add(kanon)
  lada(.8,.5,.62,M.jarn,0,0,0,kanon)
  ror(.34,.4,.7,M.mork,0,-.4,0,kanon)
  const pipa=ror(.14,.19,2.5,M.jarn,-1.5,.1,0,kanon)
  pipa.rotation.z=Math.PI/2
  const mynning=ror(.22,.22,.36,M.vit,-2.65,.1,0,kanon)
  mynning.rotation.z=Math.PI/2
  const blixt=satt(new T.IcosahedronGeometry(.75,0),lysande('#ffd060',2.4),-3.1,.1,0,kanon)
  blixt.visible=false
  // 4 Skölden
  ror(.5,.56,.3,M.jarn,2.55,.15,-2.05)
  const karna=ror(.36,.36,.72,M.cyan,2.55,.62,-2.05)
  ror(.46,.46,.14,M.jarn,2.55,1.02,-2.05)
  const skold=new T.Group()
  skepp.add(skold)
  for(const [r,b,a] of [[6.1,.16,.95],[6,.9,.16]]){
    const g=new T.CylinderGeometry(r,r*.985,b,40,1,true,-.62,1.24)
    satt(g,ljus('#49e6ff',a),0,a>.5?.9:.45,0,skold)
  }
  skold.rotation.y=Math.PI-.72
  // 5 Maskinen
  const motor=ror(.66,.66,1.7,M.mork,1.1,.62,3.05)
  motor.rotation.x=Math.PI/2
  for(const z of [2.55,3.05,3.55]){ const o=ror(.7,.7,.2,M.glod,1.1,.62,z); o.rotation.x=Math.PI/2 }
  lada(1.3,.28,.5,M.jarn,-.85,.14,3.3)
  const spakar=[0,1,2].map(i=>{
    const g=new T.Group()
    g.position.set(-1.25+i*.4,.25,3.3)
    skepp.add(g)
    lada(.07,.55,.07,M.jarn,0,.27,0,g)
    satt(new T.IcosahedronGeometry(.14,1),M.rod,0,.58,0,g)
    g.rotation.x=(i-1)*.35
    return g
  })
  // 6 Verkstaden
  const plat6=lada(.1,.72,.8,new T.MeshLambertMaterial({color:'#b3aab0'}),3.14,.62,-.1)
  plat6.rotation.x=.08
  const eld=new T.Group()
  eld.position.set(2.6,.05,.3)
  skepp.add(eld)
  const lagor=[[0,0,.3,.95,'#ff6a1c'],[.22,.1,.2,.6,'#ff8a22'],[-.2,.06,.2,.55,'#ff5a18'],[0,.12,.17,.6,'#ffd84e']].map(([x,z,r,h,f])=>satt(new T.ConeGeometry(r,h,7),lysande(f,1.5),x,h/2,z,eld))

  // Besättningen tittar snett upp mot kameran.
  const folk=[[0,-.35,-3.75],[2,-2.3,-1.7],[1,-1.55,.45],[3,1.6,-2],[6,1.45,.2],[4,-1.75,2.75]].map(([i,x,z])=>{
    const f=figur(i)
    f.scale.setScalar(.5)
    f.position.set(x,.55,z)
    skepp.add(f)
    return f
  })

  // Ljus utifrån
  const sol=new T.DirectionalLight('#ffe2bd',2.5)
  sol.position.set(9,15,-7)
  sol.castShadow=true
  sol.shadow.mapSize.set(1024,1024)
  Object.assign(sol.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:4,far:36})
  sol.shadow.bias=-.002
  sol.shadow.normalBias=.05
  scen.add(sol,new T.HemisphereLight('#5b79b8','#35243a',1.5))

  // Ringplaneten
  const planet=new T.Group()
  scen.add(planet)
  const band=karta(8,64,(x,w,h)=>{
    const f=['#3d4a52','#57636a','#8a5d52','#a8765f','#6b5a5c','#45565c','#9a6a57','#5a6368']
    for(let y=0;y<h;y+=7){ x.fillStyle=f[slump()*f.length|0]; x.fillRect(0,y,w,7) }
  })
  satt(new T.SphereGeometry(15,40,28),new T.MeshLambertMaterial({map:band}),0,0,0,planet)
  const ringkarta=karta(64,4,(x,w,h)=>{ // Få och breda band. Tunna linjer var det som flimrade mest.
    ['#7d5b55','#a67a66','#c59a7c','#8a655b','#5d4a4c','#a67a66'].forEach((f,i)=>{ x.fillStyle=f; x.fillRect([0,10,24,38,46,52][i],0,64,h) })
   })
  const rg=new T.RingGeometry(20,29,72,1),pp=rg.attributes.position,ru=rg.attributes.uv
  for(let i=0;i<pp.count;i++) ru.setXY(i,(Math.hypot(pp.getX(i),pp.getY(i))-20)/9*.96+.02,.5)
  const ring=satt(rg,new T.MeshBasicMaterial({map:ringkarta,side:T.DoubleSide,color:'#d8c8c0'}),0,0,0,planet)
  ring.rotation.set(-1.22,.22,0)
  planet.position.set(-20,-46,-98)

  // Stjärnor. Med skydd fäster de i pixelrutnätet.
  const sp=[],sl=[]
  for(let i=0;i<520;i++){
    const v=V(slump()*2-1,slump()*2-1,slump()*2-1).normalize().multiplyScalar(300)
    sp.push(v.x,v.y,v.z)
    sl.push(.35+slump()*.65)
  }
  const sg=new T.BufferGeometry()
  sg.setAttribute('position',new T.Float32BufferAttribute(sp,3))
  sg.setAttribute('styrka',new T.Float32BufferAttribute(sl,1))
  const sm=new T.ShaderMaterial({uniforms:{natet:{value:V(480,270,1)},fast:{value:1}},depthWrite:false,
    vertexShader:`attribute float styrka;varying float s;uniform vec3 natet;uniform float fast;void main(){s=styrka;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      if(fast>.5){vec2 p=(gl_Position.xy/gl_Position.w*.5+.5)*natet.xy;p=floor(p)+.5;gl_Position.xy=(p/natet.xy*2.-1.)*gl_Position.w;}gl_PointSize=natet.z;}`,
    fragmentShader:'varying float s;void main(){gl_FragColor=vec4(vec3(.95,.92,.85)*s*s,1.);}'})
  const stjarnor=new T.Points(sg,sm)
  stjarnor.frustumCulled=false
  scen.add(stjarnor)

  // Stenar driver emot skeppet och börjar om långt fram.
  const stenmat=new T.MeshLambertMaterial({color:'#8a7b86',flatShading:true})
  const stenar=Array.from({length:12},(_,i)=>{
    const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,knol=new Map()
    for(let n=0;n<p.count;n++){
      const k=[p.getX(n),p.getY(n),p.getZ(n)].map(a=>a.toFixed(2)).join()
      if(!knol.has(k)) knol.set(k,.78+slump()*.34)
      p.setXYZ(n,p.getX(n)*knol.get(k)*1.2,p.getY(n)*knol.get(k),p.getZ(n)*knol.get(k))
    }
    g.computeVertexNormals()
    const o=satt(g,stenmat,0,0,0,scen)
    o.castShadow=o.receiveShadow=false
    o.scale.setScalar(.5+slump()*1.1)
    o.userData={x:(i%2?1:-1)*(7+slump()*15),y:-5+slump()*5,z:slump()*80,v:V(slump()-.5,slump()-.5,slump()-.5)}
    return o
  })
  const skott=Array.from({length:8},()=>{
    const o=satt(new T.BoxGeometry(1.1,.16,.16),lysande('#ffa030',2.2),0,0,0,scen)
    o.visible=false
    return o
  })

  const lage={lut:0,sida:0,skottid:-9,bast:0}
  const kameror={
    bakom:[V(3.4,12.6,13.4),V(0,-.6,-1.9),38],
    ovan:[V(0,21,-.4),V(0,0,-.55),34],
    rum:[V(4.6,5.6,5.6),V(1.6,.3,-.3),36]
  }
  const kamLage={p:kameror.bakom[0].clone(),m:kameror.bakom[1].clone(),f:38,upp:0}
  const P=V(0,0,0),Q=V(0,0,0)
  const mjuk=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

  return {scen,kam,skepp,lage,kameror,lampor,planet,
    skjut(t){
      lage.skottid=t
      const o=skott[lage.bast++%skott.length]
      kanon.localToWorld(o.position.set(-3.2,.1,0))
      o.quaternion.copy(skepp.quaternion).multiply(kanon.quaternion)
      o.userData.fran=t
      o.visible=true
    },
    // t i sekunder. lugn stänger av det som ska blinka, så att mätningen bara ser oavsiktligt flimmer.
    steg(t,dt,{styr=0,vy='bakom',tur=null,lugn=false}={}){
      const k=1-Math.exp(-dt/.16)
      lage.lut+=(styr-lage.lut)*k
      lage.sida+=lage.lut*dt*7
      ratt.rotation.z=-styr*2.2
      const gung=lugn?0:1
      skepp.rotation.set(Math.sin(t*.6)*.012,-lage.lut*.13,-lage.lut*.3+Math.sin(t*.8)*.014)
      skepp.position.y=Math.sin(t*.7)*.08
      svep.rotation.z=-t*1.4*gung
      parabol.rotation.y=.75+Math.sin(t*.5)*.25
      kanon.rotation.y=-.12+Math.sin(t*.4)*.1
      blixt.visible=t-lage.skottid<.09&&t>=lage.skottid
      for(const o of skott) if(o.visible){
        o.translateX(-dt*26)
        if(t-o.userData.fran>1.4) o.visible=false
      }
      const fl=i=>gung*(Math.sin(t*(11+i*3.7)+i)*.12+Math.sin(t*(17+i*2.3))*.08)
      laga.scale.set(1+fl(1)*.3,1+fl(2)*.3,1+fl(3))
      lagor.forEach((o,i)=>{const s=1+fl(i+4)*1.4;o.scale.set(1,s,1);o.position.y=o.geometry.parameters.height*s/2})
      lampor[4].intensity=5.5+fl(5)*9
      stenar.forEach(o=>{
        const u=o.userData
        let x=u.x-lage.sida
        x=((x+24)%48+48)%48-24
        // Stenarna väjer runt skeppet i testet, så att de inte skymmer rummen.
        const z=-74+((u.z+t*2.6)%96)
        const nara=mjuk((z+22)/18)
        if(Math.abs(x)<8.5) x+=(Math.sign(x||1)*8.5-x)*nara
        o.position.set(x,u.y-1.5,z)
        o.rotation.set(t*u.v.x*.5+u.z,t*u.v.y*.5,t*u.v.z*.5)
      })
      // Kamera: fast vy eller en rundtur på 24 sekunder
      let [p,m,f]=kameror[vy]
      P.copy(p);Q.copy(m)
      let upp=vy==='ovan'?1:0
      if(tur!==null){
        const s=tur%24,a=mjuk(s/4)-mjuk((s-9)/4),b=mjuk((s-13)/3.5)-mjuk((s-20)/4)
        P.copy(kameror.bakom[0]).lerp(kameror.ovan[0],a).lerp(kameror.rum[0],b)
        Q.copy(kameror.bakom[1]).lerp(kameror.ovan[1],a).lerp(kameror.rum[1],b)
        f=38-4*a-2*b
        upp=a
        const v=Math.sin(s/24*Math.PI*2)*.42*(1-a)
        P.applyAxisAngle(V(0,1,0),v)
      }else if(vy==='bakom'){
        P.x+=Math.sin(t*.35)*.9
        P.y+=Math.sin(t*.27)*.3
      }
      const g=tur===null?1-Math.exp(-dt/.45):1
      kamLage.p.lerp(P,g)
      kamLage.m.lerp(Q,g)
      kamLage.f+=(f-kamLage.f)*g
      kamLage.upp+=(upp-kamLage.upp)*g
      kam.position.copy(kamLage.p)
      kam.fov=kamLage.f
      kam.up.set(0,1-kamLage.upp*.999,-kamLage.upp).normalize()
      kam.lookAt(kamLage.m)
      for(const o of folk){
        o.up.copy(kam.up)
        o.lookAt(kam.position)
      }
    },
    init(){
      scen.userData.lage=(skydd,w,h,n)=>{
        sm.uniforms.natet.value.set(w,h,skydd?n:1)
        sm.uniforms.fast.value=skydd?1:0
        const f=skydd?T.LinearMipmapLinearFilter:T.NearestFilter
        for(const x of texturer) if(x.minFilter!==f){
          x.minFilter=f
          x.generateMipmaps=skydd
          x.anisotropy=skydd?4:1
          x.needsUpdate=true
        }
      }
    }
  }
}
