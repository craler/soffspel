// Skeppet rakt och lite snett uppifrån: golv, ytterväggar och rum. Kanonrummet är färdigritat, de andra är skisser.
import {B,H,N,R,fast,nu,satt,ruta,lada,klot,del,andra,lampkarta,lutningar,utelage,ritaPa,spelarskala,lasPalett,nyBild,tand,extra} from './pixel2d.js'

let fro=7
const sl=()=>(fro=(fro*16807)%2147483647)/2147483647
export const spelare=[['Katten','#ff7d5c'],['Grodan','#4fd08f'],['Stjärnan','#f2c53d'],['Spöket','#9d7bf0'],['Roboten','#58b4ee'],['Rädisan','#9ccc3c']]
spelare.forEach(([n,f],i)=>spelarskala('sp'+i,f))
lasPalett()

export const rum={maskin:[36,72,84,148],kanon:[90,62,186,112],radar:[192,62,242,112],verkstad:[90,116,162,156],skold:[168,116,242,156],ratt:[248,86,284,131]}
const VAGG=14,FACE=12
export const pivot=[139,93]

// Skrovet
const skrov=new Path2D('M22 70 33 58H84L92 53H212L250 62 290 88 298 108 290 128 250 155 212 164H92L84 160H33L22 148Z')
{
  const c=Object.assign(document.createElement('canvas'),{width:B,height:H}),x=c.getContext('2d',{willReadFrequently:true})
  x.fill(skrov)
  const a=x.getImageData(0,0,B,H).data
  let inne=Uint8Array.from({length:N},(_,i)=>a[i*4+3]>127?1:0)
  const av=new Uint8Array(N)
  for(let n=1;n<8;n++){ // avstånd till kanten ger avfasning
    const ny=inne.slice()
    for(let i=B;i<N-B;i++) if(inne[i]&&(!inne[i-1]||!inne[i+1]||!inne[i-B]||!inne[i+B])){ ny[i]=0; av[i]=n }
    inne=ny
  }
  for(let i=0;i<N;i++) if(a[i*4+3]>127){
    const y=i/B|0,X=i%B,d=av[i]||8
    const rod=(X>44&&X<60)||(X>214&&X<222)
    satt(X,y,rod?R.rost:R.skrov,d===1?1.2:3.35,Math.min(14,d*3.4))
    utelage[i]=1
  }
  // Plåtskarvar, nitar och slitage
  for(const X of [34,62,92,118,160,190,214,240,262]) for(let y=50;y<168;y++) if(fast.r[y*B+X]){ andra(X,y,-1.5); andra(X+1,y,.7) }
  for(let i=0;i<260;i++){ const X=22+sl()*274|0,y=52+sl()*114|0,w=1+sl()*4|0,d=sl()<.55?-.8:.7; for(let k=0;k<w;k++) if(fast.r[y*B+X+k]) andra(X+k,y,d) }
  for(let i=0;i<34;i++){ const X=30+sl()*260|0,y=53+sl()*110|0; if(fast.r[y*B+X]){ for(let k=0;k<2+sl()*5;k++) if(fast.r[y*B+X+k]===R.skrov) satt(X+k,y+(sl()*2|0),R.rost,2.6,null) } }
}
// Golv och väggar i ett rum. Norra väggen syns framifrån, resten bara som kant.
function rummet([x0,y0,x1,y1],{golv=R.golv,ton=3,vagg=R.stal}={}){
  for(let y=y0-2;y<y1+2;y++) for(let x=x0-2;x<x1+2;x++){
    utelage[y*B+x]=0
    satt(x,y,R.stal,4.6,VAGG) // väggens ovankant
  }
  ruta(x0-2,y0-2,x1-x0+4,1,R.stal,5.8,VAGG)
  ruta(x0,y0,x1-x0,FACE,vagg,3.1,8,0,0,.72)
  ruta(x0,y0,x1-x0,1,R.stal,1,VAGG)
  ruta(x0,y0+FACE-2,x1-x0,2,vagg,1.4,3,0,0,.6)
  for(let x=x0+8;x<x1-2;x+=12){ ruta(x,y0+1,1,FACE-3,vagg,1.6,8,0,0,.7); ruta(x+1,y0+1,1,FACE-3,vagg,4,8,0,0,.7) }
  for(let y=y0+FACE;y<y1;y++) for(let x=x0;x<x1;x++){
    const u=(x-x0)%16,v=(y-y0-FACE)%13,p=((x-x0)/16|0)*7+((y-y0)/13|0)*3
    let b=ton+((p*37)%5-2)*.16
    if(!u||!v) b-=1.5
    else if(u===1||v===1) b+=.7
    if((u===2||u===14)&&(v===2||v===11)) b+=1.3
    satt(x,y,golv,b,0)
  }
  for(let i=0;i<(x1-x0)*(y1-y0)/70;i++){ const X=x0+2+sl()*(x1-x0-6)|0,Y=y0+FACE+1+sl()*(y1-y0-FACE-3)|0,d=sl()<.6?-.7:.8; for(let k=0;k<1+sl()*4;k++) andra(X+k,Y,d) }
  // Mörk kant där golv möter vägg
  for(let x=x0;x<x1;x++){ andra(x,y0+FACE,-1.2); andra(x,y0+FACE+1,-.5) }
  for(let y=y0+FACE;y<y1;y++){ andra(x0,y,-1); andra(x1-1,y,-.8) }
}
const galler=(x,y,w,h)=>{ ruta(x,y,w,h,R.svart,1,-1); for(let i=0;i<w;i+=2) ruta(x+i,y+1,1,h-2,R.stal,3.2,0); ruta(x,y,w,1,R.stal,4,0) }
const lampa=(x,y,w,r=R.eld,b=6)=>{ ruta(x-1,y-1,w+2,4,R.stal,1.6,9,0,0,.6); ruta(x,y,w,2,r,b,9,1); ruta(x+1,y,w-2,1,r,b+1,9,1) }
const dorr=(x,y,w,h)=>{ ruta(x,y,w,h,R.golv,2.2,0); ruta(x-1,y,1,h,R.massing,4,VAGG); ruta(x+w,y,1,h,R.massing,4,VAGG) }

rummet(rum.maskin,{ton:2.6})
rummet(rum.kanon,{ton:3.2})
rummet(rum.radar,{ton:2.6})
rummet(rum.verkstad,{ton:2.6})
rummet(rum.skold,{ton:2.6})
rummet(rum.ratt,{ton:2.8})
dorr(84,92,6,13);dorr(186,92,6,13);dorr(242,98,6,11);dorr(84,134,6,12);dorr(162,134,6,12);dorr(242,118,6,9)
// Lucka med stege mellan kanonrummet och skölden
ruta(171,112,10,16,R.svart,1.6,0);for(let y=113;y<128;y+=3) ruta(172,y,8,1,R.massing,4.6,3);ruta(170,110,1,18,R.massing,4,8);ruta(181,110,1,18,R.massing,3.2,8)

// ---- Kanonrummet ----
const [kx,ky]=pivot
// Öppningen i skrovet där pipan rör sig, med kuggbana
for(let y=52;y<76;y++) for(let x=104;x<186;x++){
  const dx=x+.5-kx,dy=y+.5-ky,a=Math.atan2(dx,-dy)
  if(a>-.62&&a<.86&&y<62&&y>54){ satt(x,y,R.svart,1.2+((Math.hypot(dx,dy)/2|0)%2)*.8,2); utelage[y*B+x]=0 }
}
for(let x=112;x<176;x++) if(x%2) satt(x,61,R.massing,4.6,15)
ruta(111,54,1,8,R.massing,4,15);ruta(176,54,1,8,R.massing,4,15)
// Varningsrand runt vridkransen
for(let y=78;y<112;y++) for(let x=114;x<166;x++){
  const dx=x+.5-kx,dy=(y+.5-ky)*1.12,d=Math.hypot(dx,dy)
  if(y<74+1||y>=112) continue
  if(d<19.5&&d>=16.4){ const k=Math.floor((Math.atan2(dy,dx)+Math.PI)*18/Math.PI/2*1.28)%2; if(sl()>.08) satt(x,y,k?R.massing:R.svart,k?5:1.4,0) }
  else if(d<16.4&&d>=15.2) satt(x,y,R.svart,.6,-1)
  else if(d<15.2) satt(x,y,R.stal,d>13.6?4.6:3.1,d>13.6?3:2,0,dx/d*.5,dy/d*.5)
}
for(let i=0;i<12;i++){ const a=i*Math.PI/6+.26; satt(kx+Math.cos(a)*14.4,ky+Math.sin(a)*12.9,R.massing,6,3) }
// Norra väggen: rör, lampor, mätare och brandskåp
ruta(90,64,25,2,R.massing,3.7,10,0,0,-.3);ruta(90,66,25,1,R.massing,1.4,9,0,0,.7)
ruta(165,64,21,2,R.massing,3.7,10,0,0,-.3);ruta(165,66,21,1,R.massing,1.4,9,0,0,.7)
for(const x of [97,107,170,180]) ruta(x,63,2,4,R.stal,5,10,0,0,.3)
ruta(102,66,2,7,R.massing,3.2,9,0,.5,.5)
lampa(117,67,7);lampa(154,67,7)
ruta(175,68,8,5,R.stal,2,9,0,0,.6);ruta(176,69,2,2,R.gron,5,9,1);ruta(179,69,1,3,R.eld,5,9,1);ruta(181,70,1,2,R.eld,4,9,1)
// Ammunitionsställ: sprängskott med röd spets och pansarskott med stålspets
export const stall={x:92,y:78}
lada(91,77,17,25,4,R.stal,3.2,7)
ruta(93,79,13,10,R.svart,1.4,5);ruta(93,91,13,10,R.svart,1.4,5)
export function granat(x,y,sort,l=8){ // liggande granat, tre pixlar hög
  const s=sort?R.stal:R.rost
  for(let i=0;i<l;i++){ const sp=i>=l-3,r=sp?s:R.massing,t=sp&&i===l-1
    if(!t) satt(x+i,y,r,sp?6.4:6.2,7,0,0,-.5)
    satt(x+i,y+1,r,sp?5:4.8,7); if(!t) satt(x+i,y+2,r,2.2,7,0,0,.6) }
  satt(x,y+1,R.massing,7,7); satt(x+l-5,y,R.svart,2,7); satt(x+l-5,y+1,R.svart,1.5,7)
}
// Kontrollbord, lådor, brandsläckare, galler
galler(168,75,15,5)
lada(171,84,13,8,5,R.stal,3.4,7)
ruta(173,86,6,4,R.svart,1,7);ruta(173,86,6,4,R.gron,2.2,7,1)
lada(154,101,10,5,4,R.massing,2.7,5);ruta(158,101,2,9,R.stal,4,5)
ruta(109,106,4,1,R.svart,1,0)
ruta(163,76,3,6,R.rost,4.6,5,0,.4,0);ruta(163,75,2,1,R.stal,6,6);satt(165,77,R.rost,6.5,5)
// ---- De andra rummen, skissade ----
lampa(53,76,8,R.eld,5);lampa(206,67,8,R.cyan,5);lampa(112,120,8,R.eld,5);lampa(206,120,8,R.cyan,5);lampa(260,89,8,R.eld,5)
for(const y of [92,122]){ lada(37,y,20,13,6,R.stal,3,9); for(let i=0;i<4;i++) ruta(41+i*4,y+3,2,8,R.eld,4.5-(i%2),9,1) }
lada(64,100,14,5,4,R.stal,3,6);for(let i=0;i<3;i++) ruta(66+i*4,98-(i%2)*2,2,4,R.rost,5,8)
klot(229,86,9,8,R.stal,3.4,7);klot(229,86,7,6,R.gron,2,8,1);for(let i=0;i<6;i++) satt(229+i,86-i*.7,R.gron,5.5,8,1);satt(226,84,R.gron,6,8,1)
lada(94,130,18,6,5,R.rost,2.6,6);ruta(96,131,4,2,R.stal,5,7);ruta(104,132,5,1,R.massing,5,7);lada(146,146,12,6,3,R.stal,3.4,5)
klot(226,139,10,8,R.stal,3.4,8);klot(226,138,7,5.4,R.cyan,4,9,1);klot(225,137,4,3,R.cyan,6,9,1)
ruta(276,98,4,26,R.stal,3.2,7);for(let i=0;i<5;i++) ruta(277,100+i*5,2,2,i%2?R.cyan:R.eld,5,8,1)
for(let y=92;y<126;y++) for(let x=285;x<292;x++) if(fast.r[y*B+x]&&x<294-Math.abs(y-108)*.28) satt(x,y,R.cyan,2.3+((x+y)%7<2?1.6:0),12,1)
// Motorer
for(const y of [84,136]){ for(let x=10;x<24;x++) for(let k=-8;k<=8;k++) if(Math.abs(k)<9-(x<14?(14-x)*.3:0)) satt(x,y+k,x%5===0?R.rost:R.stal,x<12?4.5:3.2,8,0,0,k/10); for(let k=-8;k<9;k++) for(let x=10;x<24;x++) utelage[(y+k)*B+x]=1 }
// Radarfat på skrovet
klot(232,55,6,4,R.skrov,4.4,18);klot(233,54,4,2.4,R.skrov,2.4,18);utelage.fill(1,54*B+226,54*B+239)

lutningar()
const P=(x,y,z,rad,r,l,kall=0)=>{ const q={x,y,z,rad,rum:[r[0]-2,r[1]-2,r[2]+2,r[3]+2]}; return {...q,karta:lampkarta(q),l,kall} }
export const lampor=[
  P(120,71,16,82,rum.kanon,1.35),P(157,71,16,80,rum.kanon,1.3),
  P(57,80,15,66,rum.maskin,.95),P(47,112,10,48,rum.maskin,.9),P(116,124,15,62,rum.verkstad,1),P(264,92,14,54,rum.ratt,1.15),
  P(210,70,14,62,rum.radar,1,1),P(229,88,12,34,rum.radar,.5,1),P(226,140,14,58,rum.skold,1.25,1)
]
