// Soffspels figurer som uppblåsta 3D-former. Konturerna är samma som i Art.avatar.
import * as T from '../../games/tick/vendor/three.module.min.js'

export const figurer=[
  ['Katten','#ff9b80','M8 29 10 8l16 10q6-2 12 0L54 8l2 21q9 26-24 27T8 29Z'],
  ['Grodan','#84e7bf','M7 33Q4 10 20 12q8 0 12 6 4-6 12-6 16-2 13 21 9 25-25 23T7 33Z'],
  ['Stjärnan','#ffe370','M29 8q3-6 6 0l7 14 15 2q6 1 2 6L48 41l2 14q1 5-4 3l-14-7-14 7q-5 2-4-3l2-14L5 30q-4-5 2-6l15-2Z'],
  ['Spöket','#bb9aff','M8 51Q2 11 32 10t24 41q-2 9-12 1-6 10-12 1-6 9-12-1-10 8-12-1Z'],
  ['Roboten','#8ad6ff','M12 14h40q6 0 6 6v26q0 9-9 9H15q-9 0-9-9V20q0-6 6-6Z'],
  ['Kaninen','#ffadd8','M17 23Q3 3 18 4q8 0 12 15h4Q38 4 46 4q15-1 1 19 11 7 9 20-3 14-24 14T8 43q-2-13 9-20Z'],
  ['Rädisan','#a4e469','M8 29q2-16 17-17l5-8 6 8q15-1 20 15 9 11 0 19Q51 56 32 56T8 46q-9-8 0-17Z'],
  ['Bullen','#ffb956','M32 8q9 0 14 11 14-1 14 12 0 8-9 12-2 14-19 14T13 43Q4 39 4 31q0-13 14-12Q23 8 32 8Z']
]

// Formen ritas på en liten duk. Höjden växer från kanten in mot mitten.
const N=72
function hojder(form){
  const c=document.createElement('canvas')
  c.width=c.height=N
  const x=c.getContext('2d',{willReadFrequently:true})
  x.translate(4,4)
  x.fill(new Path2D(form))
  const a=x.getImageData(0,0,N,N).data
  const inne=new Float32Array(N*N),h=new Float32Array(N*N)
  for(let i=0;i<N*N;i++) inne[i]=a[i*4+3]/255
  for(let n=0;n<260;n++) for(let y=1;y<N-1;y++) for(let X=1,i=y*N+1;X<N-1;X++,i++){
    if(inne[i]>.5) h[i]+=1.8*((h[i-1]+h[i+1]+h[i-N]+h[i+N]+1)/4-h[i])
  }
  return {inne,h}
}

function kropp(form){
  const {inne,h}=hojder(form),plats=[],uv=[],index=[],nr=new Map()
  const punkt=(x,y,s)=>{
    const key=x+','+y+','+s
    if(!nr.has(key)){
      const i=y*N+x
      plats.push((x-36)/32,(38-y)/32,s*Math.sqrt(Math.max(0,h[i]))*.9/32)
      uv.push(s>0?(x+.5)/N:.02,s>0?1-(y+.5)/N:.02)
      nr.set(key,plats.length/3-1)
    }
    return nr.get(key)
  }
  for(let y=0;y<N-1;y++) for(let x=0;x<N-1;x++){
    if([[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>inne[(y+b)*N+x+a]<.5)) continue
    for(const s of [1,-1]){
      const a=punkt(x,y,s),b=punkt(x+1,y,s),c=punkt(x,y+1,s),d=punkt(x+1,y+1,s)
      if(s>0) index.push(a,c,b,b,c,d)
      else index.push(a,b,c,b,d,c)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(plats,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const sparade=new Map()
export function figur(i){
  const [,farg,form]=figurer[i]
  if(!sparade.has(i)){
    const c=document.createElement('canvas')
    c.width=c.height=256
    const x=c.getContext('2d')
    x.fillStyle=farg
    x.fillRect(0,0,256,256)
    x.scale(256/72,256/72)
    x.translate(4,4)
    x.fillStyle=x.strokeStyle='#1d1420'
    x.lineWidth=4
    x.lineCap='round'
    for(const X of [22,42]){ x.beginPath(); x.ellipse(X,31,3.4,4.8,0,0,7); x.fill() }
    x.beginPath()
    x.moveTo(26,40)
    x.quadraticCurveTo(32,47,38,40)
    x.stroke()
    const karta=new T.CanvasTexture(c)
    karta.colorSpace=T.SRGBColorSpace
    const g=kropp(form)
    sparade.set(i,{g,mat:new T.MeshLambertMaterial({map:karta,emissive:farg,emissiveIntensity:.16}),
      kant:new T.MeshBasicMaterial({color:'#1d1420',side:T.BackSide})})
  }
  const {g,mat,kant}=sparade.get(i),grupp=new T.Group(),skal=new T.Mesh(g,kant)
  skal.scale.set(1.13,1.13,1.3)
  const m=new T.Mesh(g,mat)
  m.castShadow=true
  grupp.add(m,skal)
  return grupp
}
