// Fem fiktiva spelobjekt. Alla mått är scenkoordinater. Vridningen,
// klockan, sladdarna och spelreglerna delas mellan nivåerna i bomb.js.
const tau = Math.PI * 2
const phase = (stage,index) => Math.min(1,Math.max(0,stage-index))
const clamp = (n,r) => Math.min(r,Math.max(-r,n))

// Samma frö ger samma sömmar, tejp och tryck när en skärm återansluter.
function finish(kit, state) {
  const {T,mesh,group,canvas,texture,sheet,black,nickel,plate,repeat}=kit
  const {seed,alternate}=state
  let key=seed+3
  const random=()=>(key=Math.imul(key,1664525)+1013904223>>>0)/4294967296
  const maps=[]
  function surface(section,tint,roughness,metalness,relief){
    if(!maps[section]){
      const pic=canvas(512,512)
      const g=pic.getContext('2d')
      if(sheet){
        const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2
        g.drawImage(sheet,(section%2)*w+4,Math.floor(section/2)*h+4,w-8,h-8,0,0,512,512)
      }else{
        g.fillStyle=['#b07d4f','#242424','#ca3221','#505359'][section]
        g.fillRect(0,0,512,512)
      }
      const map=texture(pic)
      map.wrapS=map.wrapT=T.MirroredRepeatWrapping
      map.anisotropy=4
      maps[section]=map
    }
    const map=maps[section]
    return new T.MeshStandardMaterial({color:tint,map,bumpMap:map,bumpScale:relief,
      roughness,metalness,envMapIntensity:1.04})
  }
  const tape=surface(1,0xffffff,.49,.09,.024)
  tape.side=T.DoubleSide
  const olive=surface(3,[0xfff3a5,0xe6ec9e,0xc3ca8a][seed%3],.65,.29,.012)
  const red=surface(2,[0xede4dc,0xf0f0ec,0xf9dfdb][seed%3],.72,.016,.005)
  const plastic=surface(3,0x868993,.72,.035,.01)
  const paper=surface(0,[0xf4eee4,0xe3ded3,0xfff9f1][seed%3],.89,.01,.003)
  if(alternate){
    // Två utföranden per silhuett. Klocka, ordningsföljd och tider
    // tillhör nivån och påverkas aldrig av färg eller ytbehandling.
    if(state.model===0){
      tape.color.setRGB(7.7,8.4,8.7)
      tape.roughness=.42
      paper.color.setRGB(.795,.998,1.329)
    }else if(state.model===1){
      olive.color.setRGB(.542,.727,.806)
      olive.metalness=.445
    }else if(state.model===2){
      olive.color.setRGB(.797,.923,.92)
      olive.metalness=.382
    }else if(state.model===3){
      plastic.color.setRGB(5.3,4.59,3.98)
      plastic.metalness=.65
      plastic.roughness=.46
    }
  }
  const rubber=new T.MeshStandardMaterial({color:0x191b1d,roughness:.82})
  // Diffust mörker längs en skarv eller under en utskjutande kant.
  function occlusion(parent,x,y,z,w,h,opacity=.56,rx=0,rz=0){
    const material=new T.MeshBasicMaterial({map:kit.shadow,transparent:true,opacity,depthWrite:false})
    const part=mesh(parent,new T.PlaneGeometry(w,h),material,x,y,z)
    part.rotation.set(rx,0,rz)
    return part
  }
  // Den mjuka radien fortsätter över alla tolv kanter. På paketet blir
  // hörnen ojämnt intryckta och sidorna buktar under pappersvecken.
  const worn=new WeakMap()
  function block(parent,x,y,z,w,h,d,r,mat,crushed=false){
    r=Math.min(w/2,h/2,d/2,r)
    const n=crushed?32:8
    const geo=new T.BoxGeometry(w,h,d,n,n,n)
    const {position,normal}=geo.attributes
    const outer=new T.Vector3(),inside=new T.Vector3(),axis=new T.Vector3()
    const colors=[]
    const bend=(v,size)=>Math.sin(Math.PI*v/size)*size*.5
    for(let i=0;i<position.count;i++){
      outer.fromBufferAttribute(position,i)
      outer.set(bend(outer.x,w),bend(outer.y,h),bend(outer.z,d))
      inside.set(clamp(outer.x,w*.5-r),clamp(outer.y,h*.5-r),clamp(outer.z,d*.5-r))
      axis.subVectors(outer,inside).normalize()
      const a=outer.x,b=outer.y,c=outer.z
      const ridge=1-Math.max(Math.abs(axis.x),Math.abs(axis.y),Math.abs(axis.z))
      const nick=Math.pow(.5+.5*Math.cos(a*89-b*41+seed+c*54),4)
      let dist=r
      if(crushed){
        dist+=.009*Math.sin(8*a+4*b+c*7+seed)+.008*Math.cos(a*16-b*9-11*c)
        dist-=.039*ridge+.011*nick
      }
      outer.copy(inside).addScaledVector(axis,dist)
      position.setXYZ(i,outer.x,outer.y,outer.z)
      normal.setXYZ(i,axis.x,axis.y,axis.z)
      const value=1+ridge*(crushed?.51:1.46+nick*4.8)
      colors.push(value,value,value)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    if(!worn.has(mat)){
      const colored=mat.clone()
      colored.vertexColors=true
      worn.set(mat,colored)
    }
    if(crushed)geo.computeVertexNormals()
    return mesh(parent,geo,worn.get(mat),x,y,z)
  }

  function cord(parent,coords,r,mat){
    const path=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)))
    const shape=new T.TubeGeometry(path,Math.max(19,coords.length*7),r,10)
    return mesh(parent,shape,mat)
  }

  // Ett band följer det oregelbundna tvärsnittet. Längs kanterna ligger
  // tunna veck och lite överlapp. Fästena är en del av den roterande kroppen.
  function wrap(parent,center,w,contour,skew=0,mat=tape){
    const path=new T.CatmullRomCurve3(contour.map(([y,z])=>new T.Vector3(0,y,z)),true)
    const rows=96,cols=8
    const geo=new T.PlaneGeometry(1,1,cols,rows)
    const {position,uv}=geo.attributes
    const phase=random()*tau
    for(let i=0;i<=rows;i++){
      const u=i/rows,pt=path.getPoint(u)
      const normal=new T.Vector3(1,0,0).cross(path.getTangent(u))
      if(normal.dot(pt)<0)normal.negate()
      for(let j=0;j<=cols;j++){
        const f=j/cols-.5
        const rise=(.003+.002*Math.cos(u*32+phase+j*.1))*(1+Math.cos(j*2.7+u*27))
        const x=center+f*w+skew*pt.y+.011*Math.sin(u*tau+phase)+.0023*Math.sin(u*44+j)
        const id=i*(cols+1)+j
        const y=Math.max(-kit.layout.foot,pt.y+normal.y*rise)
        position.setXYZ(id,x,y,pt.z+normal.z*rise)
        uv.setXY(id,3*u,(f+.5)*.49)
      }
    }
    geo.computeVertexNormals()
    return mesh(parent,geo,mat)
  }

  // Dekaler med uppriven kant, smuts i trycket och fiktiv poststämpel.
  function imprint(parent,kind,w,h,x,y,z,rx=0,ry=0,rz=0){
    const label=canvas(512,256),g=label.getContext('2d')
    const stamp=kind==='post'
    if(stamp){
      g.fillStyle='#efe4c9'
      g.fillRect(0,0,512,256)
      g.fillStyle='#2e2925'
      for(let a=28;a<310;){
        const bar=1+random()*5
        g.fillRect(a,27,bar,74)
        a+=bar+random()*7
      }
      g.fillStyle='#a03625'
      g.fillRect(28,122,286,42)
      g.fillStyle='#efe7cf'
      g.font='bold 30px Arial'
      g.fillText('P R I O R I T A I R E',37,154)
      g.fillStyle='#595348'
      for(let i=0;i<4;i++)g.fillRect(28,178+13*i,146+random()*117,6)
      g.strokeStyle='#514a44'
      g.lineWidth=7
      for(const r of [69,48]){
        g.beginPath()
        g.arc(415,110,r,0,tau)
        g.stroke()
      }
      g.font='bold 34px Arial'
      g.fillText('POST',369,121)
      for(let i=0;i<4;i++)g.fillRect(385,184+12*i,125,5)
    }else{
      g.textAlign='center'
      g.fillStyle=kind==='FRAGILE'?'#831d14':'#ded6b1'
      g.font='900 110px Arial,sans-serif'
      g.fillText(kind,256,166,485)
      g.fillRect(10,52,492,9)
      g.fillRect(10,193,492,9)
      for(let i=0;i<5;i++)g.clearRect(71+i*90,80,5,92)
    }
    for(let i=0;i<1300;i++){
      const x=random()*512, y=random()*256
      g.clearRect(x,y,random()*7,random()*4)
      if(i<110)g.clearRect(x,i%2?0:242+random()*14,14,random()*13)
    }
    const mat=new T.MeshStandardMaterial({map:texture(label),alphaTest:.47,roughness:.9})
    const part=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z)
    part.castShadow=false
    part.rotation.set(rx,ry,rz)
    return part
  }

  function pins(parent,positions,scale=1){
    repeat(parent,positions.length,(p,i)=>{
      p.position.set(...positions[i])
      p.rotation.z=seed+i*.76
      p.scale.setScalar(scale)
    },p=>{
      mesh(p,new T.CylinderGeometry(.036,.039,.017,12),nickel).rotation.x=Math.PI/2
      mesh(p,new T.BoxGeometry(.046,.008,.003),black,0,0,.009)
      mesh(p,new T.BoxGeometry(.008,.046,.003),black,0,0,.009)
    })
  }
  function shoe(parent,x,y,z,w,h,d,mat){
    const g=group(parent,x,y,z)
    plate(g,w,h,Math.min(w,h)*.085,d,.008,-d/2,mat)
    return g
  }
  // Ett litet screentryck med oregelbunden färgtäckning runt fönstret.
  // Lampornas färg och alla verkliga siffror ritas separat av spelet.
  function dialFace(model){
    const c=canvas(768,320),g=c.getContext('2d')
    const outline=['#373631','#323732','#545348','#1f3739','#1e4537'][model]
    g.fillStyle=outline
    g.fillRect(0,0,768,320)
    g.lineWidth=2
    g.strokeStyle='#e6e5ca61'
    g.strokeRect(13,12,742,296)
    for(let i=0;i<5;i++){
      const w=2+i*4
      g.fillStyle='#04050547'
      g.fillRect(656+w,70,w*.35,182)
    }
    const label=['ALARM','RUN','TEST','TIME','TIMER'][model]
    g.fillStyle='#e6ded2'
    g.textAlign='center'
    g.font='bold 14px Arial,sans-serif'
    g.fillText(label,698,67)
    g.fillText('•   •   •   •',696,263)
    for(let i=0;i<13;i++){
      const x=58+i*47
      g.fillStyle=i%4?'#a6a599':'#c3ba99'
      g.fillRect(x,15,4,9)
      g.fillRect(x,295,4,9)
      if(model>1){
        g.fillStyle=i%3?'#181c1b':'#999582'
        g.fillRect(x+12,21,24,7)
        g.fillRect(x+12,295,24,6)
      }
    }
    for(let i=0;i<2400;i++){
      g.fillStyle=i%2?'#ffffff19':'#05040033'
      g.fillRect(random()*768,random()*320,random()*6,random()*3)
    }
    return new T.MeshStandardMaterial({map:texture(c),metalness:.18,roughness:.5})
  }
  return Object.assign(kit,{dialFace,seed,alternate,random,surface,tape,olive,red,plastic,paper,rubber,occlusion,
    block,cord,wrap,imprint,pins,shoe})
}

// Smalare bågar bakom klockan. De stora numrerade spelkablarna
// ritas separat i bomb.js och kan klippas oberoende av dekoren.
function loops(k,state,points){
  const {T,random,node,layout,group,mesh,rubber,nickel}=k
  const hinges=[]
  const {x,front,clock,roll,slope,size}=layout
  const colors=[0x9b1d16,0x1d5489,0xcfa233,0x323336,0x38594b]
  const count=points.length
  for(let i=0;i<count;i++){
    const [ex,ey,ez,lift,lean]=points[i]
    const dx=(-.512+.976*i/(count-1)+.086*Math.sin(i+state.seed*1.7))*size
    const sx=x+dx,sy=clock+size*.353*Math.cos(slope)+dx*roll
    const sz=front+size*.345*Math.sin(slope)-.124
    const peak=Math.max(ey,sy)+lift+.069*random()
    const shade=new T.MeshStandardMaterial({color:colors[(i+state.seed)%colors.length],roughness:.43})
    const moving=state.model===1
    // Längre, mjuka bågar med olika krökningsradie. Några ligger nästan
    // plant mot omslaget medan andra viker av längs kortsidan.
    const short=i%3===1
    const radius=.011+random()*.005
    const high=peak+(short?-.093:.004)
    const p0=new T.Vector3(sx,sy-.021,sz)
    const p1=new T.Vector3(sx+(short?.067:0),high+.145,moving?.888:sz-.049)
    const p2=new T.Vector3(ex+lean*2,high+.209,moving?ez+.19:ez-.287)
    const p3=new T.Vector3(ex,ey-.014,ez)
    const pathCurve=new T.CubicBezierCurve3(p0,p1,p2,p3)
    const path=mesh(node,new T.TubeGeometry(pathCurve,50,radius,10),shade)
    const neck=group(node,sx,sy-.002,sz)
    neck.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),pathCurve.getTangent(0))
    mesh(neck,new T.CylinderGeometry(.026,.034,.103,12),rubber,0,.011)
    mesh(neck,new T.CylinderGeometry(.028,.03,.021,12),nickel,0,.057)
    const base=mesh(node,new T.CylinderGeometry(.032,.035,.038,10),rubber,ex,ey+.011,ez)
    if(moving){
      const {position,uv}=path.geometry.attributes
      const start=position.clone()
      hinges.push(angle=>{
        // Det elastiska knippet följer med locket medan ändarna vid
        // displayen ligger still. Arbeta alltid från det stängda läget.
        const co=Math.cos(angle),si=Math.sin(angle)
        const dy=(ey-.381)*(co-1)-(ez+.64)*si
        const dz=(ey-.381)*si+(ez+.64)*(co-1)
        base.rotation.x=angle
        base.position.set(ex,ey+.011+dy,ez+dz)
        for(let j=0;j<position.count;j++){
          const t=Math.min(1,uv.getX(j)*2.12)
          const u=t*t*(3-2*t)
          position.setY(j,start.getY(j)+dy*u)
          position.setZ(j,start.getZ(j)+dz*u)
        }
        position.needsUpdate=true
        path.geometry.computeVertexNormals()
        path.geometry.computeBoundingSphere()
      })
    }
  }
  let last
  return angle=>{
    if(last===angle)return
    last=angle
    for(const move of hinges)move(angle)
  }
}

// Paketet. Rullad skarv, invikta gavlar, snöre och två olika bredder av tejp.
function parcel(k,state){
  const {T,mesh,group,node,paper,tape,block,wrap,cord,shoe,pins,imprint,random,seed,
    rubber,contact,material,loose}=k
  const pulp=material(0xcfaa76,1,0)
  const ink=material(0x744930,1,0)
  block(node,0,0,0,2.38,1.255,1.432,.11,paper,true)
  contact(0,0,3.05,1.88)
  for(const z of [-.57,.57])contact(0,z,2.96,.437,.88)
  for(const sign of [-1,1]){
    contact(sign*1.024,0,.61,1.69,.86)
    const end=group(node,sign*1.165,0,0)
    end.rotation.y=sign*tau/4
    // Varje flik har sin egen vinkel och rullkant.
    for(const dir of [-1,1]){
      const points=[[-.638,.501],[-.51,.575],[.48,.567],[.614,.518],[.274,.077],[.066,.028],[-.29,.116]]
      const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
      const geo=new T.ExtrudeGeometry(shape,{depth:.014,bevelSize:.006,bevelThickness:.004,bevelSegments:1})
      const flap=mesh(end,geo,paper,0,dir<0?.069:0,.018)
      flap.rotation.z=dir>0?.021:-3.15
      flap.rotation.x=-dir*.085
      const fold=points.slice(3).map(([x,y])=>[x*.948,dir*y,.048-.063*y])
      fold.push([-.652,dir*.51,.014])
      cord(end,fold,.009,ink)
    }
    imprint(end,'FRAGILE',.59,.288,.131,-.33,.071,0,0,sign*.066)
  }
  const perimeter=(y,z,r)=>[
    [y-r,z],[0,z],[r-y,z],[-y,z-r],[-y,0],[-y,r-z],[r-y,-z],
    [0,-z],[y-r,-z],[y,r-z],[y,0],[y,z-r]
  ]
  const cross=group(node,0,-.071,0)
  cross.rotation.z=-tau/4
  wrap(cross,0,.173,perimeter(1.208,.73,.081),.021)
  const tied=k.alternate
  for(const side of [-1,1]){
    const x=side*(.823+.076*random())
    const band=wrap(node,x,.173+random()*.086,perimeter(.636,.742,.106),side*.054)
    if(side===-1)loose.push({part:band,x:-.78,y:-1,scale:.39,rx:.7,rz:.33})
    if(tied||side===1){
      for(const dx of [-.014,.011]){
        const string=perimeter(.636,.754,.092).map(([y,z])=>[x+dx+.046*y,y<0?y*.944:y,z])
        cord(node,[...string,string[0]],.013,pulp)
      }
    }
  }
  if(tied){
    cord(node,[[-1.171,.601,-.32],[-.88,.655,-.317],[.08,.647,-.307],[.87,.665,-.32],[1.18,.56,-.39]],.014,pulp)
    cord(node,[[.67,.661,-.06],[.786,.695,-.172],[.902,.689,-.32],[.639,.734,-.38],[.721,.68,-.443],
      [.915,.693,-.339],[1.09,.717,-.171],[1.116,.681,-.286],[.822,.69,-.369],[.573,.691,-.58]],.016,pulp)
  }
  imprint(node,'post',.941,.594,-.195,.657,-.247,-tau/4,0,tied?.167:-.184)
  if(tied){
    const patch=shoe(node,-.72,.658,.384,.816,.187,.007,tape)
    patch.rotation.set(-tau/4,0,-.331)
    imprint(node,'post',.379,.229,.358,-.328,.739,0,0,.147)
  }
  imprint(node,'UPP',.292,.169,-.552,.374,.735,0,0,-.077)
  k.occlusion(node,.111,.313,.752,1.97,.884,.82)
  k.occlusion(node,-.066,-.357,.735,2.095,.346,.46)
  const pocket=shoe(node,.065,.016,.735,1.293,.47,.036,rubber)
  // Två uppfläkta tejpändar lämnar stegvis plats åt den röda innerpåsen.
  const ends=[]
  for(const sign of [-1,1]){
    const tab=group(pocket,sign*.604,.069,.04)
    const hinge=shoe(tab,0,0,0,.164,.114,.044,tape)
    pins(hinge,[[0,0,.027]],.73)
    ends.push(tab)
  }
  const seal=group(node,.061,.17,.765)
  shoe(seal,0,-.158,0,1.095,.291,.031,paper)
  imprint(seal,'POST',.44,.191,0,-.144,.024)
  for(let i=0;i<3;i++)shoe(pocket,-.32+i*.32,0,.021,.28,.238,.012,k.red)
  loops(k,state,[[-.899,.641,-.073,.176,-.114],[-.877,.641,-.062,.273,-.049],
    [.589,.634,.014,.134,.05],[.906,.644,.145,.236,.227]])
  return ({stage})=>{
    ends.forEach((tab,i)=>tab.rotation.z=(i?-1:1)*phase(stage,i)*1.48)
    seal.rotation.x=phase(stage,2)*2.97
  }
}

// Äldre fältväska av pressad plåt med invikt kant, två ledade spännen
// och ett lock som släpper när spelarna klarat de första momenten.
function fieldCase(k,state){
  const {T,node,group,mesh,block,shoe,cord,imprint,pins,
    olive,rubber,steel,nickel,red,contact,loose}=k
  const latch=[]
  block(node,0,-.137,0,2.387,1.053,1.289,.072,olive)
  block(node,0,-.574,0,2.406,.156,1.309,.047,olive)
  block(node,0,.377,0,2.393,.045,1.295,.019,rubber)
  contact(0,0,3.06,1.70)
  for(const sign of [-1,1]){
    for(const z of [-.51,.51]){
      block(node,sign*1.031,-.632,z,.27,.11,.286,.032,rubber)
      contact(sign*1.031,z,.68,.622)
    }
    contact(0,sign*.534,3.11,.377,.81)
    const end=group(node,sign*1.19,-.142,0)
    end.rotation.y=sign*Math.PI/2
    for(const d of [-1,1]){
      shoe(end,d*.493,.02,0,.091,.785,.066,olive)
      shoe(end,d*.276,.148,.037,.14,.181,.076,olive)
    }
    pins(end,[[-.272,.162,.083],[.272,.162,.083]],.84)
    cord(end,[[-.259,.135,.078],[-.306,.089,.092],[-.306,-.135,.121],
      [-.241,-.185,.127],[.214,-.185,.127],[.307,-.144,.125],[.307,.09,.094],[.26,.135,.078]],.024,steel)
    mesh(end,new T.CylinderGeometry(.042,.042,.385,16),rubber,0,-.184,.131).rotation.z=tau/4
    imprint(end,'UPP',.47,.201,.015,-.323,.023)
    const base=shoe(node,sign*.919,.14,.663,.226,.544,.041,olive)
    pins(base,[[0,-.21,.026],[0,.2,.026]],.9)
    const hook=group(base,0,-.093,.045)
    shoe(hook,0,.092,.026,.173,.289,.039,steel)
    shoe(hook,0,.122,.057,.128,.203,.033,olive)
    mesh(hook,new T.CylinderGeometry(.039,.039,.249,18),nickel,0,.014,.046).rotation.z=tau/4
    cord(hook,[[-.09,.162,.05],[-.112,.294,.009],[-.097,.369,0],[.083,.372,0],[.099,.345,0],[.093,.163,.05]],.016,nickel)
    latch.push(hook)
  }
  k.occlusion(node,.02,.128,.666,2.018,1.119,.84)
  k.occlusion(node,0,-.37,.672,2.063,.346,.71)
  const hinge=group(node,0,.392,-.64)
  block(hinge,0,.152,.64,2.445,.282,1.35,.065,olive)
  block(hinge,0,.052,.64,2.454,.086,1.356,.032,olive)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.597
    block(hinge,x,.28,.65,.154,.059,1.008,.029,olive)
    pins(hinge,[[x,.165,1.325]],.75)
    for(const z of [.124,1.15])block(hinge,x,.132,z,.073,.198,.39,.027,olive)
  }
  if(k.alternate){
    // Infällt grepp med två vikbara länkar. Allt sitter i locket.
    for(const sign of [-1,1]){
      const x=sign*.527
      block(hinge,x,.319,.481,.141,.064,.209,.017,steel)
      mesh(hinge,new T.CylinderGeometry(.045,.044,.16,14),nickel,x,.367,.479).rotation.z=tau/4
    }
    cord(hinge,[[-.499,.363,.477],[-.488,.49,.43],[-.374,.565,.398],
      [.36,.565,.398],[.474,.527,.433],[.499,.373,.482]],.032,nickel)
    block(hinge,0,.567,.394,.687,.115,.133,.048,rubber)
    imprint(hinge,'UPP',.367,.207,.004,.305,.781,-Math.PI/2)
  }else{
    imprint(hinge,'FÄLT',.41,.233,0,.303,.419,-Math.PI/2)
  }
  for(let i=0;i<9;i++){
    const x=(i-4)*.24
    block(node,x,.436,.326,.219,.172,.507,.035,i%3?red:rubber)
  }
  const lining=block(node,0,.516,-.083,2.231,.043,.906,.018,rubber)
  lining.scale.y=.74
  for(let i=0;i<5;i++){
    block(node,(i-2)*.433,.526,.423,.389,.034,.268,.016,i===2?k.paper:k.tape)
  }
  for(const sign of [-1,1]){
    const lug=group(node,sign*.969,.163,-.637)
    block(lug,0,.162,0,.217,.132,.065,.016,steel)
    mesh(lug,new T.CylinderGeometry(.051,.051,.23,18),steel,0,.223,0).rotation.z=tau/4
  }
  for(const sign of [-1,1])shoe(node,.94*sign,-.075,-.651,.132,.793,.048,olive)
  const lift=loops(k,state,[[-.861,.702,.119,.19,-.085],[-.514,.695,.333,.244,-.162],
    [.165,.695,.261,.195,.197],[.543,.696,.016,.218,.193]])
  loose.push({part:latch[0],x:.678,y:-1.043,rx:1.04,rz:.9,scale:.97})
  return ({stage})=>{
    latch.forEach((g,i)=>g.rotation.x=phase(stage,i)*2.12)
    hinge.rotation.x=-.327*phase(stage,1.72)-.042*phase(stage,3)
    lift(hinge.rotation.x)
  }
}

// En liggande, museiliknande silhuett på två profilerade gummibockar.
function shell(k,state){
  const {T,mesh,group,node,olive,black,steel,rubber,block,imprint,shoe,pins,contact,loose}=k
  const body=group(node)
  body.rotation.z=-Math.PI/2
  function lathe(parent,profile,mat,n=80){
    const geometry=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),n)
    return mesh(parent,geometry,mat)
  }
  const stripe=k.surface(3,k.alternate?0xe1e5d4:0xffd351,.71,.18,.012)
  stripe.color.multiplyScalar(k.alternate?3.7:5.1)
  lathe(body,[[-1.535,.001],[-1.523,.073],[-1.489,.177],[-1.413,.31],
    [-1.29,.437],[-1.177,.517],[-1.064,.567],[-.976,.59],[-.827,.616],
    [-.72,.628],[-.558,.633],[.432,.633],[.578,.621],[.717,.589],[.819,.54],
    [.936,.43],[1.079,.268],[1.166,.196],[1.271,.16],[1.39,.155],[1.418,.121],[1.418,0]],olive)
  if(k.alternate){
    lathe(body,[[-1.094,.561],[-1.054,.578],[-1.003,.588]],stripe)
    lathe(body,[[-.898,.609],[-.832,.621]],stripe)
    lathe(body,[[.417,.638],[.472,.638]],stripe)
  }else{
    lathe(body,[[-1.025,.583],[-.966,.596],[-.827,.62]],stripe)
  }
  lathe(body,[[-1.494,.154],[-1.516,.167],[-1.547,.143],[-1.553,.115],[-1.542,.1],[-1.538,.001]],steel)
  lathe(body,[[-.763,.63],[-.746,.633],[-.727,.63]],olive)
  lathe(body,[[.492,.637],[.516,.637],[.529,.63]],black)
  lathe(body,[[.525,.635],[.549,.635],[.57,.628]],olive)
  const tail=group(body)
  if(!k.alternate)lathe(tail,[[1.093,.501],[1.091,.521],[1.11,.533],[1.441,.527],[1.456,.509],[1.444,.498],[1.093,.501]],olive)
  const fins=[]
  for(let i=0;i<4;i++){
    const fin=group(tail,0,1.123,0)
    fin.rotation.y=tau*i/4+.785
    const blade=new T.Shape()
    blade.moveTo(.13,-.089)
    blade.lineTo(.365,-.191)
    blade.lineTo(k.alternate?.573:.514,k.alternate?.097:-.121)
    blade.lineTo(k.alternate?.573:.514,.236)
    blade.lineTo(.133,.198)
    blade.closePath()
    mesh(fin,new T.ExtrudeGeometry(blade,{depth:.021,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),olive,0,0,-.013)
    fins.push(fin)
  }
  // Ett tunt omvik sticker ut ur lackens matta bård.
  const brace=group(node,-.066,-.747)
  block(brace,0,0,0,1.758,.224,1.146,.035,rubber)
  contact(-.066,0,2.411,1.78)
  for(const sign of [-1,1]){
    const x=sign*.71-.069
    const saddle=group(node,x,0,0)
    saddle.rotation.y=Math.PI/2
    const pad=new T.Shape()
    pad.moveTo(-.583,-.813)
    pad.lineTo(-.583,-.328)
    pad.lineTo(-.53,-.328)
    for(let i=0;i<=36;i++){
      const z=-.527+i*1.054/36
      pad.lineTo(z,-Math.sqrt(.632**2-z**2))
    }
    pad.lineTo(.581,-.328)
    pad.lineTo(.581,-.813)
    pad.closePath()
    mesh(saddle,new T.ExtrudeGeometry(pad,{depth:.185,bevelSize:.012,bevelThickness:.012}),rubber,0,0,-.091)
    contact(x,0,.825,1.442)
  }
  const door=group(brace,0,-.071,.602)
  shoe(door,0,.068,0,1.073,.161,.037,steel)
  imprint(door,'FLYG',.339,.151,.02,.071,.024)
  pins(door,[[-.463,.066,.027],[.466,.066,.027]],.82)
  for(let i=0;i<3;i++)shoe(brace,-.27+.27*i,.005,.574,.217,.092,.008,k.red)
  loose.push({part:fins[0],x:.894,y:-.915,rx:.24,rz:2.41,scale:.82})
  loops(k,state,[[-.719,.628,.054,.247,-.186],[-.651,.602,-.181,.24,-.102],
    [-.415,.631,-.067,.236,.065],[.413,.601,.151,.278,.169]])
  return ({stage})=>{
    tail.rotation.y=(k.alternate?.774:0)+phase(stage,0)*.794+phase(stage,1)*.577
    tail.position.y=.094*phase(stage,1)
    door.rotation.x=1.392*phase(stage,2)
  }
}

// Omslagen har en överlappande skarv och en hopvikt, försänkt pappersände.
// Stansade veck runt varje ände får olika vinkel och relief.
function sleeves(k,parent,positions,r,half){
  const {T,mesh,red,random}=k
  const rings=[
    [0,.912],[.127,.916],[.31,.924],[.56,.943],[.87,.953],
    [.972,.963],[1,.941],[1,.844],[1,.53],[1,0],
    [1,-.53],[1,-.844],[1,-.941],[.972,-.963],[.87,-.953],[.56,-.943],[.31,-.924],[.127,-.916],[0,-.912]
  ]
  const cols=64,rows=rings.length-1
  const geometry=new T.PlaneGeometry(1,1,cols,rows)
  const {position,uv}=geometry.attributes
  const shade=[]
  rings.forEach(([radius,u],row)=>{
    const end=Math.abs(u)>.875
    for(let j=0;j<=cols;j++){
      const t=tau*j/cols
      const fold=Math.pow(.5+.5*Math.cos(t*7+radius*2.7+Math.sin(3*t)),5)
      const crimp=end?1-radius*.87:0
      const v=r*radius*(1-crimp*.074*fold)
      const x=u*half-Math.sign(u)*crimp*(.011+.067*fold)*half
      const id=row*(cols+1)+j
      position.setXYZ(id,x,v*Math.sin(t),v*Math.cos(t))
      uv.setXY(id,u*.92+.9,j/cols)
      const brightness=1.16-crimp*.573-fold*crimp*.624+(end?.16:0)
      shade.push(brightness,brightness*.99,brightness*.94)
    }
  })
  geometry.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  // Utsidan ska ha utåtriktad normal även i skuggpasset.
  const indices=geometry.index.array
  for(let i=0;i<indices.length;i+=3){
    const first=indices[i]
    indices[i]=indices[i+1]
    indices[i+1]=first
  }
  geometry.computeVertexNormals()
  const wrap=red.clone()
  wrap.vertexColors=true
  wrap.side=T.DoubleSide
  for(const [y,z] of positions){
    const roll=random()*tau
    const stretch=.96+random()*.062
    const offset=random()*.053-.027
    const obj=geometry.clone()
    const {position,uv,color}=obj.attributes
    const u0=random(),v0=random()
    const rot=Math.cos(roll),sin=Math.sin(roll)
    const cap=5+Math.floor(random()*4)
    for(let i=0;i<position.count;i++){
      const x=position.getX(i)
      const yn=position.getY(i),zn=position.getZ(i)
      const py=y+yn*rot-zn*sin,pz=z+zn*rot+yn*sin
      // Bakad kontaktskugga mellan varje rulle och dess närmaste granne.
      let occlusion=1
      for(const [otherY,otherZ] of positions){
        if(y===otherY&&z===otherZ)continue
        const gap=Math.hypot(py-otherY,pz-otherZ)/r-1
        occlusion*=Math.min(1,.217+1.84*Math.max(0,gap))
      }
      const edge=Math.abs(x)/half
      const t=tau*(i%(cols+1))/cols
      const bevel=Math.max(0,(edge-.868)*9)
      const crimp=.021*(Math.sin(t*cap+roll)+Math.sin(t*3-yn*12))*bevel
      position.setXYZ(i,x+crimp,yn,zn)
      const underTape=Math.abs(Math.abs(x)-half*.674)
      const tapeShadow=underTape<.206?.67+.33*Math.min(1,underTape/.206):1
      const value=color.getX(i)*(edge>.88?1:occlusion*tapeShadow)*(.841+u0*.211)
      color.setXYZ(i,value,value*.98,value*.94)
      uv.setXY(i,u0+uv.getX(i),v0+uv.getY(i))
    }
    obj.computeVertexNormals()
    const tube=mesh(parent,obj,wrap,offset,y,z)
    tube.scale.x=stretch
    tube.rotation.x=roll
    // En tunn, limmad papperskant som fångar kantljuset.
    mesh(tube,new T.BoxGeometry(half*1.78,r*.018,r*.069),red,0,r*.999,0)
  }
  geometry.dispose()
}

// Tangera det yttersta omslaget längs hela varvet. För en bunt
// blir detta en konvex kurva med plana partier mellan rullarna.
function outline(centers,radius){
  const path=[]
  for(let i=0;i<96;i++){
    const a=tau*(i+.35)/96
    const dy=Math.sin(a),dz=Math.cos(a)
    const dot=p=>p[0]*dy+p[1]*dz
    const [y,z]=centers.reduce((outer,p)=>dot(p)>dot(outer)?p:outer)
    path.push([y+radius*dy,z+radius*dz])
  }
  return path
}

function foam(k,lid){
  const {T,mesh,rubber}=k
  const geo=new T.PlaneGeometry(2.205,1.229,136,80)
  const {position}=geo.attributes
  const colors=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i), y=position.getY(i)
    const peaks=Math.cos(x*24)*Math.cos(y*24)*.5+.5
    position.setZ(i,peaks*.113)
    const grey=.28+.94*peaks
    colors.push(grey,grey,.997*grey)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const lining=k.material(0x55545a,.95,.012,.001)
  lining.color.multiplyScalar(.94)
  lining.vertexColors=true
  mesh(lid,geo,lining,0,.719,.049)
}

function briefcase(k,state){
  const {T,node,group,mesh,plastic,rubber,black,steel,nickel,block,cord,pins,shoe,
    contact,loose,wrap}=k
  contact(0,0,3.126,2.068)
  for(const z of [-.687,.687])contact(0,z,2.808,.422)
  for(const x of [-1.071,1.071])contact(x,0,.609,1.806)
  block(node,0,-.367,0,2.43,.272,1.506,.064,plastic)
  const lid=group(node,0,-.035,-.698)
  k.rearMount=lid
  block(lid,0,.722,-.032,2.427,1.464,.162,.065,plastic)
  foam(k,lid)
  if(k.alternate){
    for(const sign of [-1,1]){
      for(let i=0;i<4;i++){
        const x=sign*(.706+i*.111)
        block(lid,x,.718,-.109,.054,1.24,.038,.016,plastic)
      }
      block(node,sign*1.127,-.256,.753,.125,.337,.082,.024,steel)
    }
    for(const y of [.23,1.211]){
      block(lid,0,y,-.119,2.214,.074,.068,.025,plastic)
    }
  }
  const bars=[]
  for(const sign of [-1,1]){
    block(node,0,-.225,sign*.721,2.46,.394,.095,.044,plastic)
    block(node,0,-.049,sign*.721,2.447,.066,.106,.019,black)
    block(node,sign*1.171,-.217,0,.121,.386,1.471,.049,plastic)
    block(lid,sign*1.144,.726,.061,.142,1.462,.197,.046,black)
    block(lid,0,.721+sign*.661,.061,2.331,.135,.185,.049,black)
    const lock=group(node,sign*.849,-.211,.799)
    shoe(lock,0,0,0,.259,.215,.041,nickel)
    shoe(lock,0,.004,.03,.184,.128,.03,black)
    const flip=group(lock,0,.046,.054)
    shoe(flip,0,-.046,0,.149,.112,.027,steel)
    pins(lock,[[-.099,.012,.026],[.099,.012,.026]],.544)
    bars.push(flip)
    const tab=group(lid,sign*.843,1.435,.068)
    shoe(tab,0,.029,0,.193,.135,.048,steel)
    shoe(tab,0,.047,.021,.111,.066,.018,black)
    for(const z of [-.43,.43]){
      block(node,sign*1.207,-.238,z,.081,.344,.148,.029,rubber)
    }
    shoe(node,sign*.433,-.203,.779,.15,.132,.096,steel)
    mesh(node,new T.CylinderGeometry(.053,.053,.359,20),steel,sign*.831,-.039,-.711).rotation.z=tau/4
  }
  cord(node,[[-.424,-.202,.787],[-.454,-.265,.874],[-.421,-.375,.898],
    [-.281,-.389,.906],[.316,-.389,.906],[.435,-.375,.89],[.451,-.237,.871],[.424,-.211,.776]],.043,black)
  block(node,0,-.387,.906,.639,.104,.117,.037,rubber)
  k.occlusion(lid,0,.355,.17,2.33,.704,.633)
  const inside=group(node,0,.024,.021)
  const contents=[[0,-.415],[0,0],[0,.415],[.347,-.21],[.347,.21]]
  if(k.alternate){
    block(inside,.002,.146,-.115,2.087,.622,.81,.065,k.paper,true)
    sleeves(k,inside,[[0,.413]],.205,1.056)
    k.imprint(inside,'post',.527,.327,.352,.482,-.161,-Math.PI/2,.006,.074)
    shoe(inside,-.026,.482,.141,1.403,.215,.306,k.rubber)
  }else sleeves(k,inside,contents,.205,1.056)
  for(const side of [-1,1])wrap(inside,side*.762,.147,outline(contents,.216),.047*side)
  loops(k,state,[[-.768,.578,-.165,.205,-.2],[-.317,.562,-.111,.186,-.093],
    [.762,.573,-.163,.169,.103],[.79,.511,-.187,.179,.251]])
  loose.push({part:bars[0],x:-.611,y:-1.099,rx:.627,rz:1.074,scale:1.38})
  return ({stage})=>{
    bars.forEach((g,i)=>g.rotation.x=-phase(stage,i)*1.772)
    lid.rotation.x=-.051-.114*phase(stage,2)
  }
}

// Den ena dynamitbunten har också ett analogt stoppur med riktiga
// visare. Sekundvisaren följer exakt samma återstående tid som siffrorna.
function stopwatch(k){
  const {T,mesh,group,node,rubber,steel,nickel,canvas,texture,cord}=k
  const watch=group(node,-.674,.253,.878)
  watch.rotation.set(-.252,.064,.126)
  const face=canvas(512,512)
  const g=face.getContext('2d')
  g.translate(256,256)
  const card=g.createRadialGradient(-32,-58,30,0,0,261)
  card.addColorStop(0,'#efeee7')
  card.addColorStop(.85,'#d7d4ca')
  card.addColorStop(1,'#645f5a')
  g.fillStyle=card
  g.fillRect(-256,-256,512,512)
  for(let i=0;i<60;i++){
    g.fillStyle=i%5?'#242723':'#151611'
    g.fillRect(i%5?-2:-5,-232,i%5?4:10,i%5?15:32)
    g.rotate(tau/60)
  }
  g.font='bold 54px Arial'
  g.textAlign='center'
  g.fillStyle='#25292b'
  for(let i=0;i<12;i++){
    const a=tau*i/12
    g.fillText(String(i?5*i:60),Math.sin(a)*163,18-Math.cos(a)*163)
  }
  g.font='bold 22px Arial'
  g.fillText('S E K',0,87)
  g.beginPath()
  g.arc(0,0,112,0,tau)
  g.strokeStyle='#7d807b'
  g.lineWidth=2
  g.stroke()
  const drum=(r,d,z,mat)=>{
    const part=mesh(watch,new T.CylinderGeometry(r,r,d,64),mat,0,0,z)
    part.rotation.x=Math.PI/2
  }
  drum(.351,.159,-.146,rubber)
  drum(.344,.058,-.074,steel)
  drum(.336,.036,-.04,rubber)
  mesh(watch,new T.TorusGeometry(.322,.017,12,64),nickel,0,0,-.013)
  mesh(watch,new T.CircleGeometry(.319,64),new T.MeshBasicMaterial({map:texture(face),color:0xd9d3c8}),0,0,-.012)
  const arm=group(watch)
  const hand=new T.Shape()
  hand.moveTo(0,.277)
  hand.lineTo(.013,.029)
  hand.lineTo(.009,-.071)
  hand.lineTo(-.009,-.071)
  hand.lineTo(-.013,.029)
  hand.closePath()
  mesh(arm,new T.ShapeGeometry(hand),new T.MeshStandardMaterial({color:0xbe281e,roughness:.56}))
  drum(.026,.034,.002,rubber)
  drum(.012,.008,.021,nickel)
  const glass=new T.MeshStandardMaterial({color:0x9ca5a5,metalness:.65,roughness:.18,
    opacity:.133,depthWrite:false,transparent:true})
  mesh(watch,new T.CircleGeometry(.316,48),glass,0,0,.029)
  mesh(watch,new T.CylinderGeometry(.048,.038,.108,20),steel,0,.371,-.13)
  mesh(watch,new T.CylinderGeometry(.066,.066,.049,20),nickel,0,.441,-.13)
  cord(watch,[[-.072,.387,-.125],[-.111,.512,-.125],[0,.563,-.125],
    [.109,.516,-.125],[.074,.379,-.125]],.011,nickel)
  return ({seconds})=>{arm.rotation.z=-tau*(seconds%60)/60}
}

function bundle(k,state){
  const {T,node,group,mesh,wrap,tape,shoe,block,rubber,contact,loose,seed,cord,material,imprint}=k
  const r=.262
  const coords=[[0,-.525],[0,0],[0,.525],[-.454,-.262],[-.454,.262],[.454,-.262],[.454,.262]]
  sleeves(k,node,coords,r,1.298)
  const watch=k.alternate?stopwatch(k):null
  const ends=[]
  for(const sign of [-1,1]){
    contact(0,sign*.262,3.121,.751)
    const x=sign*(.856+.018*(seed%4))
    const band=wrap(node,x,.213+.014*(seed%3),outline(coords,.274),.058*sign)
    wrap(node,x+.029,.127,outline(coords,.282),-.086)
    if(sign===-1)loose.push({part:band,x:-.909,y:-.97,scale:.387,rx:.747,rz:.493})
    const end=group(node,x,-.036,.811)
    block(end,0,.118,0,.131,.253,.023,.006,tape)
    ends.push(end)
  }
  contact(0,0,2.933,1.49,.928)
  k.occlusion(node,0,.08,.793,1.695,.62,.65)
  const core=group(node,0,-.099,.762)
  shoe(core,0,.006,0,1.349,.249,.075,rubber)
  const slide=group(core,0,.074,.042)
  shoe(slide,0,-.094,0,1.305,.183,.022,k.plastic)
  // Losst monterade dekorledningar löper över ändpappren och lämnar
  // klockans siffror och spelarnas etiketter fria.
  const jacket=material(0x343338,.62,.03)
  const signal=new T.MeshStandardMaterial({color:0xa7251c,roughness:.48})
  for(const sign of [-1,1]){
    cord(node,[[sign*.687,.249,.664],[sign*1.073,.418,.511],[sign*1.355,.297,.38],
      [sign*1.394,-.126,.529],[sign*1.256,-.244,.546],[sign*.936,-.05,.758]],.015,sign<0?signal:jacket)
  }
  loops(k,state,[[-.926,.701,-.132,.265,-.216],[-.866,.713,.143,.344,-.061],
    [.793,.716,-.184,.207,.159],[.89,.726,.139,.176,.269]])
  return ({stage,seconds})=>{
    watch?.({seconds})
    ends.forEach((g,i)=>g.rotation.x=phase(stage,i)*1.98)
    slide.rotation.x=phase(stage,2)*2.9
  }
}

export function buildBody(kit,state){
  const k=finish(kit,state)
  return [parcel,fieldCase,shell,briefcase,bundle][state.model](k,state)
}
