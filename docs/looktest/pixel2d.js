// Pixelkonst i 2D, 320 × 180. Varje pixel har ett material, en grundton och en lutning.
// Ljuset flyttar pixeln uppåt eller nedåt i materialets färgskala. Därför finns bara färger ur skalorna i bilden.
export const B=320,H=180,N=B*H
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const skalor={
  rymd:'#04050c #070a16 #0c1122 #141a33 #1f2647 #33375f #4f4a78 #77648f',
  stal:'#080a12 #121724 #1f2739 #323d54 #4e5b72 #76838f #a8b1b0 #e6e4d0',
  golv:'#08070d #130f19 #221a28 #372a38 #523e47 #77594f #a8825f #e0b981',
  skrov:'#090b14 #141a29 #22303f #345059 #4f7473 #7c9a88 #b3bf9d #ecE7c4',
  rost:'#0f060b #260c13 #4a141b #7c2420 #b0402a #db6c3b #f8a25c #ffdc9c',
  massing:'#0f080b #271213 #4a211a #7a3b1f #b0622a #dd953f #f9cb68 #fff4bb',
  sten:'#0a0911 #16131f #262032 #3c3245 #5a4a58 #80696a #af9483 #e2cba6',
  eld:'#1a0610 #4a0d16 #8f1c17 #d63c18 #ff7a1e #ffb53a #ffe27a #fffbe0',
  cyan:'#04101c #07243a #0b4560 #11728d #1eaac0 #4fdde6 #a5f7f2 #f0fffb',
  gron:'#040f0c #07241a #0c4326 #16702f #2ea63a #6ed84e #b8f77c #f2ffd0',
  svart:'#030308 #06060e #0a0b15 #10121f #191c2c #272b3e #3d4257 #646a7e'
}
export const R={}
const farg=[]
export function skala(namn,lista){
  R[namn]=farg.length
  farg.push((typeof lista==='string'?lista.split(' '):lista).map(h=>typeof h==='string'?hex(h):h))
}
for(const n in skalor) skala(n,skalor[n])
// En spelares färg som åtta toner: kall i skuggan, varm i ljuset.
export function spelarskala(namn,h){
  const c=hex(h),m=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  skala(namn,[[.1,0],[.22,0],[.38,0],[.58,0],[.8,0],[1,.02],[1.06,.3],[1.1,.68]].map(([k,v])=>m(m([8,7,18],c,k),[255,244,205],v).map(x=>Math.min(255,x))))
}
let pal
const ton=[[1,1,1],[1.1,.98,.8],[.68,.96,1.22]] // neutralt, varmt och kallt ljus
export function lasPalett(){
  pal=new Uint32Array(3*farg.length*8)
  ton.forEach((t,v)=>farg.forEach((f,r)=>f.forEach((c,s)=>{
    const [a,b,d]=c.map((x,i)=>Math.min(255,Math.round(x*t[i])))
    pal[(v*farg.length+r)*8+s]=255<<24|d<<16|b<<8|a
  })))
}
const lager=()=>({r:new Uint8Array(N),b:new Float32Array(N),nx:new Float32Array(N),ny:new Float32Array(N),z:new Float32Array(N),e:new Uint8Array(N),s:new Uint8Array(N)})
export const fast=lager(),nu=lager()
let L=fast
export const ritaPa=l=>{L=l}
export function satt(x,y,r,b,z,e=0,nx=0,ny=0){
  x|=0;y|=0
  if(x<0||y<0||x>=B||y>=H) return
  const i=y*B+x
  L.r[i]=r;L.b[i]=b;L.e[i]=e;L.nx[i]=nx;L.ny[i]=ny;L.s[i]=L===nu?1:0
  if(z!==undefined&&z!==null) L.z[i]=z
}
export const ruta=(x,y,w,h,r,b,z,e,nx,ny)=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++) satt(x+i,y+j,r,b,z,e,nx,ny) }
// Låda sedd snett uppifrån: ljus ovansida, mörk framsida och en skarp framkant.
export function lada(x,y,w,d,h,r,b,z=6){
  ruta(x,y,w,d,r,b,z)
  ruta(x,y,w,1,r,b+1,z)
  ruta(x,y+d,w,h,r,b-1.4,z*.5,0,0,.75)
  ruta(x,y+d,w,1,r,b+1.2,z)
  ruta(x,y,1,d,r,b+.5,z)
  ruta(x+w-1,y,1,d+h,r,b-1.2,z)
  ruta(x,y+d+h-1,w,1,r,b-2.6,0)
}
export function andra(x,y,d){
  x|=0;y|=0
  if(x>=0&&y>=0&&x<B&&y<H) L.b[y*B+x]+=d
}
export const klot=(cx,cy,rx,ry,r,b,z,e)=>{
  for(let y=Math.floor(cy-ry);y<=cy+ry;y++) for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
    const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry
    if(u*u+v*v<=1) satt(x,y,r,b,z,e,u*.9,v*.9)
  }
}
// Roterad del: u framåt längs riktningen, v tvärs över. rund ger cylinderljus.
export function del(px,py,c,s,u0,u1,bredd,r,b,z,{rund=0,e=0,monster}={}){
  const k=Math.max(Math.abs(u0),Math.abs(u1))+bredd+2
  for(let y=Math.floor(py-k);y<=py+k;y++) for(let x=Math.floor(px-k);x<=px+k;x++){
    const X=x+.5-px,Y=y+.5-py,u=X*c+Y*s,v=-X*s+Y*c
    if(u<u0||u>=u1||Math.abs(v)>bredd) continue
    const q=v/bredd,n=rund*q,m=monster?monster(u,v,q):0
    if(m===null) continue
    satt(x,y,r,b+m,z,e,-s*n,c*n)
  }
}
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5)
export const Lv=new Float32Array(N),Lk=new Float32Array(N) // varmt och kallt ljus, fast del
const styrka=(d,R0)=>{ const q=1-d/R0; return q<=0?0:q*q*(1+1.2*q) }
// Räknas ut en gång per lampa, med skuggor från väggar och möbler.
export function lampkarta({x,y,z,rad,rum}){
  const ut=new Float32Array(N),[x0,y0,x1,y1]=rum
  for(let Y=Math.max(y0,0);Y<Math.min(y1,H);Y++) for(let X=x0;X<x1;X++){
    const i=Y*B+X,dx=x-X,dy=y-Y,d=Math.hypot(dx,dy,z)
    let l=styrka(d,rad)
    if(!l) continue
    const nx=fast.nx[i],ny=fast.ny[i],nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny))
    l*=Math.max(.1,(nx*dx+ny*dy+nz*z)/d)
    const n=Math.hypot(dx,dy)|0,h0=fast.z[i]
    for(let k=2;k<n-4;k+=1){
      const f=k/n,h=fast.z[(Math.round(Y+dy*f))*B+Math.round(X+dx*f)]
      if(h>h0+(z-h0)*f+1.5){ l*=.16; break }
    }
    ut[i]=l
  }
  return ut
}
// Lutning ur höjden, för kanter på skrov och väggar.
export function lutningar(k=.09){
  for(let y=1;y<H-1;y++) for(let x=1;x<B-1;x++){
    const i=y*B+x
    if(fast.nx[i]||fast.ny[i]||!fast.r[i]) continue
    fast.nx[i]=Math.max(-.8,Math.min(.8,(fast.z[i-1]-fast.z[i+1])*k))
    fast.ny[i]=Math.max(-.8,Math.min(.8,(fast.z[i-B]-fast.z[i+B])*k))
  }
}
export const nyBild=()=>{ for(const k in fast) nu[k].set(fast[k]); L=nu }
export const extra=[] // rörliga ljus: {x,y,z,rad,l,kall}
export const utelage=new Uint8Array(N) // 1 där solen når
export function tand(bild32,{grund=.2,lampor=[]}){
  const v=Lv,k=Lk,varm=lampor.filter(q=>!q[0].kall).map(q=>[q[0].karta,q[1]]),kall=lampor.filter(q=>q[0].kall).map(q=>[q[0].karta,q[1]])
  v.fill(0);k.fill(0)
  for(const [karta,l] of varm) for(let i=0;i<N;i++) v[i]+=karta[i]*l
  for(const [karta,l] of kall) for(let i=0;i<N;i++) k[i]+=karta[i]*l
  // Figurer och kanon får ljus efter sin egen form i stället för golvets.
  for(let i=0;i<N;i++) if(nu.s[i]&&!nu.e[i]&&nu.r[i]){
    const X=i%B,Y=i/B|0,nx=nu.nx[i],ny=nu.ny[i],nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny))
    v[i]=k[i]=0
    for(const [q,l] of lampor){ const [x0,y0,x1,y1]=q.rum; if(X<x0||X>=x1||Y<y0||Y>=y1) continue
      const dx=q.x-X,dy=q.y-Y+3,h=13,d=Math.hypot(dx,dy,h),s=styrka(d,q.rad); if(s) (q.kall?k:v)[i]+=l*s*Math.max(.1,(nx*dx+ny*dy+nz*h)/d)*.86 }
  }
  for(const q of extra){
    const m=q.kall?k:v,r=q.rad
    for(let y=Math.max(0,q.y-r|0);y<Math.min(H,q.y+r);y++) for(let x=Math.max(0,q.x-r|0);x<Math.min(B,q.x+r);x++){
      const i=y*B+x
      if(!nu.r[i]) continue
      const dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy,q.z),s=styrka(d,r)
      if(s){ const nx=nu.nx[i],ny=nu.ny[i]; m[i]+=q.l*s*Math.max(.12,(nx*dx+ny*dy+Math.sqrt(Math.max(.05,1-nx*nx-ny*ny))*q.z)/d) }
    }
  }
  const P=farg.length
  for(let i=0,y=0;y<H;y++) for(let x=0;x<B;x++,i++){
    const r=nu.r[i]
    let s=nu.b[i],t=0
    if(!nu.e[i]&&r){
      let l=grund+v[i]+k[i]
      if(utelage[i]||(nu.s[i]&&!fast.r[i])) l+=Math.max(0,nu.nx[i]*.62-nu.ny[i]*.74+.42)*1.15
      s+=3.7*(l-.82)
      t=k[i]>v[i]+.05?2:v[i]>.12?1:0
      s+=bayer[(y&3)*4+(x&3)]*(utelage[i]?.08:.42)
    }
    s=s<0?0:s>7?7:Math.round(s)
    bild32[i]=pal[(t*P+r)*8+s]
  }
}
