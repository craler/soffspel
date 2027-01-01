// Spelet på skärmen: kanonen, besättningen, stenarna och ljuset som följer med.
import {B,H,N,R,fast,nu,satt,ruta,klot,del,ritaPa,nyBild,tand,extra} from './pixel2d.js'
import {spelare,rum,pivot,lampor,granat} from './skepp2d.js'

const klamp=(v,a,b)=>v<a?a:v>b?b:v,slump=(a,b)=>a+Math.random()*(b-a)
export const MIN=-.6,MAX=.84
export const lage={t:0,mal:.25,a:.25,laddat:null,hamtar:null,steg:0,varme:0,ventil:false,skott:[],stenar:[],bitar:[],rok:[],rekyl:0,blixt:0,skaka:0,larm:0,poang:0,missar:0,hyl:[]}
const S=lage
export function ladda(sort){ if(S.laddat===null&&S.hamtar===null){ S.hamtar=sort; S.steg=0; return true } return false }
export function stang(){ if(S.hamtar===null||S.steg<.84) return false; S.laddat=S.hamtar; S.hamtar=null; S.steg=0; S.skaka=.4; return true }
export function skjut(){
  if(S.laddat===null||S.varme>.93) return false
  const c=Math.sin(S.a),s=-Math.cos(S.a)
  S.skott.push({x:pivot[0]+c*63,y:pivot[1]+s*63,c,s,sort:S.laddat,t:0})
  S.laddat=null;S.rekyl=1;S.blixt=1;S.skaka=1;S.varme=Math.min(1,S.varme+.3)
  for(let i=0;i<14;i++) S.rok.push({x:pivot[0]+c*62,y:pivot[1]+s*62,vx:c*slump(4,34)+slump(-9,9),vy:s*slump(4,34)+slump(-9,9),r:slump(1.5,4),t:0,l:slump(.6,1.5)})
  S.hyl.push({x:pivot[0]-c*17,y:pivot[1]-s*17,vx:-14-c*10,vy:5,t:0})
  return true
}
let nasta=1
export function sten(x=slump(150,310),y=-14,sort=Math.random()<.45?1:0){
  const r=sort?slump(7,9):slump(7,11),m=[slump(150,250),60],d=Math.hypot(m[0]-x,m[1]-y),v=slump(5,7)
  S.stenar.push({x,y,r,sort,vx:(m[0]-x)/d*v,vy:(m[1]-y)/d*v,fro:Math.random()*99,vr:slump(-.5,.5),v:0,liv:1,hit:0})
}
function smaell(o,hel){
  for(let i=0;i<(hel?26:9);i++) S.bitar.push({x:o.x+slump(-3,3),y:o.y+slump(-3,3),vx:slump(-26,26),vy:slump(-26,26),t:0,l:slump(.3,1.3),sort:Math.random()<.5?'eld':o.sort?'stal':'sten',r:Math.random()<.3?2:1})
  for(let i=0;i<(hel?9:3);i++) S.rok.push({x:o.x+slump(-4,4),y:o.y+slump(-4,4),vx:slump(-8,8),vy:slump(-8,8),r:slump(2,5),t:0,l:slump(.6,1.6)})
  S.ljus={x:o.x,y:o.y,t:hel?1:.5}
}
export function steg(dt){
  S.t+=dt
  const d=S.mal-S.a,f=.62*dt
  S.a+=klamp(d,-f,f)
  S.vrider=Math.abs(d)>.01
  if(S.hamtar!==null) S.steg=Math.min(.9,S.steg+dt/2.9) // sedan väntar skytten på att luckan stängs
  S.rekyl*=Math.exp(-dt*4.2);S.blixt=Math.max(0,S.blixt-dt*7);S.skaka=Math.max(0,S.skaka-dt*4.5);S.larm=Math.max(0,S.larm-dt*.5)
  S.varme=Math.max(0,S.varme-dt*(S.ventil?.34:.018))
  if(S.ventil&&S.varme>.02&&Math.random()<dt*34) for(const k of [-1,1]) S.rok.push({x:pivot[0]+k*8,y:pivot[1]+2,vx:k*slump(8,22),vy:slump(-10,-2),r:slump(1,2.6),t:0,l:slump(.4,.9),anga:1})
  for(const q of S.skott){ q.t+=dt; q.x+=q.c*150*dt; q.y+=q.s*150*dt
    for(const o of S.stenar) if(!q.slut&&Math.hypot(o.x-q.x,o.y-q.y)<o.r+2){
      q.slut=1
      if(o.sort===q.sort||o.liv<.6){ smaell(o,1); o.slut=1; S.poang++ } else { o.liv-=.5; o.hit=1; smaell({...o,x:q.x,y:q.y},0) }
    }
    if(q.x<-20||q.y<-60||q.x>B+40) q.slut=1 }
  for(const o of S.stenar){ o.x+=o.vx*dt;o.y+=o.vy*dt;o.v+=o.vr*dt;o.hit=Math.max(0,o.hit-dt*6)
    if(o.y>50){ smaell(o,1); o.slut=1; S.skaka=1.6; S.larm=1; S.missar++ } }
  for(const l of [S.bitar,S.rok,S.hyl]) for(const q of l){ q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt }
  for(const q of S.rok){ q.vx*=1-dt*1.6; q.vy*=1-dt*1.6; q.r+=dt*(q.anga?3:2.4) }
  for(const q of S.hyl){ q.vx*=1-dt*2.4; q.vy*=1-dt*3 }
  const kvar=(l,f)=>l.filter(f)
  S.skott=kvar(S.skott,q=>!q.slut);S.stenar=kvar(S.stenar,q=>!q.slut);S.bitar=kvar(S.bitar,q=>q.t<q.l);S.rok=kvar(S.rok,q=>q.t<q.l);S.hyl=kvar(S.hyl,q=>q.t<6)
  nasta-=dt
  if(nasta<0&&S.stenar.length<3){ nasta=slump(3.5,6.5); sten() }
  if(S.ljus){ S.ljus.t-=dt*3; if(S.ljus.t<=0) S.ljus=null }
}

// Himlen: mörk, med en planet och stjärnor i två lager
const himmel=new Float32Array(N),planet=new Uint8Array(N)
{
  const by=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  const br=(x,y)=>{ const h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5;return q-Math.floor(q)},i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,m=(a,b,t)=>a+(b-a)*t*t*(3-2*t); return m(m(h(i,j),h(i+1,j),u),m(h(i,j+1),h(i+1,j+1),u),v) }
  for(let y=0;y<H;y++) for(let x=0;x<B;x++){
    const q=(by[(y&3)*4+(x&3)]+.5)/16-.5,n=br(x/46,y/30)*.6+br(x/18,y/14)*.28+br(x/7,y/6)*.12,b=1-Math.min(1,Math.abs(y-(46-x*.12)+n*50-26)/42)
    himmel[y*B+x]=Math.max(0,Math.floor(.35+Math.max(0,b*n*6.2-.9)+q*.62))
    const dx=(x-322)/74,dy=(y-196)/74,d=dx*dx+dy*dy
    if(d<1){ const nz=Math.sqrt(1-d),l=dx*.2-dy*.95+nz*.05-.12,band=Math.sin((dy*1.1-dx*.35)*13+Math.sin(dx*5)*.8)*.4; planet[y*B+x]=1; himmel[y*B+x]=Math.max(0,Math.min(6,Math.floor(l*5.2+band*(l>0)+q*.6+.3))) }
  }
}
const stjarnor=Array.from({length:150},(_,i)=>({x:Math.random()*B,y:Math.random()*H,v:i%5?1.2:3.4,b:i%5?slump(4,5.6):7}))

// Besättning: dräkt i stålgrått, hjälm och axlar i spelarens färg. Hjälmens form visar vem det är.
export function person(x,y,i,{rikt=0,gar=0,bar=null,arm=0}={}){
  x=Math.round(x);y=Math.round(y)
  const F=R['sp'+i],p=[],put=(a,b,r,t,nx=0,ny=0,e=0)=>p.push([a,b,r,t,nx,ny,e])
  const st=Math.sin(gar*9),g=gar?1:0
  // ben
  for(const k of [-1,1]){ const l=g?Math.round(st*k*1.4):0; for(let b=-4;b<1;b++) for(let a=0;a<2;a++) put((k<0?-3:1)+a,b-Math.max(0,l),b>-2?R.golv:R.stal,b>-2?4:4.2,k*.3,.2) }
  const hopp=g?Math.round(Math.abs(st)):0,Y=-hopp
  // bål, bälte och bröst
  for(let b=-11;b<-4;b++) for(let a=-4;a<4;a++){ if((b===-11||b===-5)&&(a===-4||a===3)) continue; put(a,b+Y,b===-6?R.massing:R.stal,b===-6?4.4:4.7,a*.16,(b+8)*.1) }
  if(rikt===2){ for(let b=-11;b<-6;b++) for(let a=-2;a<2;a++) put(a,b+Y,F,b===-11?5:3.6,a*.3,0) }
  else { put(rikt?rikt*2:-2,-9+Y,R.cyan,5.5,0,0,1); put((rikt?rikt*2:-2)+1,-9+Y,R.eld,5,0,0,1) }
  // armar
  for(const k of [-1,1]){ const ut=bar!==null||arm?1:0; for(let b=0;b<5;b++){ const ax=k<0?-6:4,bx=ut&&b>2?-k:0; for(let a=0;a<2;a++) put(ax+a+bx,-11+b+Y-(arm&&b>1?1:0),b<2?F:b>3?R.massing:R.stal,b<2?4.6:b>3?4.4:3.6,k*.45,b*.1) } }
  // hjälm
  for(let b=-20;b<-10;b++) for(let a=-5;a<5;a++){ const u=(a+.5)/5.1,v=(b+15.5)/4.9; if(u*u+v*v<=1) put(a,b+Y,F,4.4,u*.85,v*.85) }
  if(i===0) for(const k of [-4,3]){ put(k,-20+Y,F,4.6); put(k,-21+Y,F,5.2) }
  if(i===1) for(const k of [-4,-3,2,3]) { put(k,-20+Y,F,5); if(k===-3||k===2) put(k,-21+Y,F,5.4) }
  if(i===2){ put(-1,-21+Y,F,5.4);put(0,-21+Y,F,5.4);put(-6,-16+Y,F,4.6);put(5,-16+Y,F,4) }
  if(i===4){ put(0,-21+Y,R.stal,5);put(0,-22+Y,R.stal,5);put(0,-23+Y,R.eld,6,0,0,1) }
  if(i===5){ put(0,-21+Y,R.gron,4);put(1,-22+Y,R.gron,5);put(-1,-22+Y,R.gron,4) }
  // visir: svart glas med en reflex, inget leende
  if(rikt!==2){ const m=rikt*2; for(let b=-17;b<-12;b++) for(let a=-3;a<3;a++){ if((b===-17||b===-13)&&(a===-3||a===2)) continue; const X=a+m; if(Math.abs(X+.5)<5) put(X,b+Y,R.svart,b===-17?1:1.8,0,0,1) } ; put(1+m,-16+Y,R.cyan,5.6,0,0,1);put(0+m,-16+Y,R.cyan,4,0,0,1);put(1+m,-15+Y,R.cyan,3,0,0,1) }
  else { put(-2,-18+Y,F,6);put(-1,-18+Y,F,6) }
  // slagskugga och mörk kontur
  for(let b=-1;b<3;b++) for(let a=-5;a<6;a++) if((a*a)/30+((b-1)*(b-1))/3<1){ const j=(y+b)*B+x+a; if(nu.r[j]&&!nu.e[j]) nu.b[j]-=1.5 }
  const M=new Set(p.map(q=>q[0]+','+q[1]))
  for(const k of M){ const [a,b]=k.split(',').map(Number); for(const [u,v] of [[1,0],[-1,0],[0,-1],[0,1]]) if(!M.has((a+u)+','+(b+v))) satt(x+a+u,y+b+v,R.svart,.2,null,1) }
  for(const [a,b,r,t,nx,ny,e] of p) satt(x+a,y+b,r,t,9,e,nx,ny)
  if(bar!==null) granat(x-4,y-8+Y,bar,9)
}
const mix=(a,b,t)=>a+(b-a)*t,mj=t=>t*t*(3-2*t)
export function bild(ut){
  nyBild()
  const c=Math.sin(S.a),s=-Math.cos(S.a),[px,py]=pivot
  // Himmel och stjärnor
  for(let i=0;i<N;i++) if(!nu.r[i]){ nu.e[i]=1; nu.r[i]=planet[i]?R.rost:R.rymd; nu.b[i]=himmel[i] }
  const ledig=(x,y)=>x>=0&&y>=0&&x<B&&y<H&&!fast.r[(y|0)*B+(x|0)]
  for(const q of stjarnor){ const x=((q.x-S.t*q.v*2)%B+B)%B|0; if(ledig(x,q.y)&&!planet[(q.y|0)*B+x]){ satt(x,q.y,R.rymd,q.b,null,1); if(q.b===7){ satt(x+1,q.y,R.rymd,4,null,1); } } }
  // Motorlågor
  for(const y of [84,136]) for(let x=0;x<11;x++) for(let k=-7;k<8;k++){ const l=(11-x)/12+Math.abs(k)/8+Math.sin(S.t*23+k*2.1+x)*.09; if(l<.96) satt(x,y+k,R.cyan,l<.42?7:l<.62?5.6:l<.8?4:2.6,null,1) }
  // Stenar och vrak
  for(const o of S.stenar){ const r=o.r,vb=Math.cos(o.v),vs=Math.sin(o.v)
    for(let y=Math.floor(o.y-r-3);y<=o.y+r+3;y++) for(let x=Math.floor(o.x-r-3);x<=o.x+r+3;x++){
      if(!ledig(x,y)) continue
      const X=x+.5-o.x,Y=y+.5-o.y,u=X*vb+Y*vs,v=-X*vs+Y*vb
      if(o.sort){ // vrak: nitad plåt med rött märke
        const q=Math.max(Math.abs(u)*.86,Math.abs(v)*1.25,(Math.abs(u)+Math.abs(v))*.72); if(q>r) continue
        const l=(X*.5-Y*.7)/r,k=Math.abs(v)<1.3
        satt(x,y,k?R.rost:R.stal,q>r-1.2?1.2:3.1+l*2.2+(Math.abs(u%5)<1?-1.3:0)+o.hit*3,null,1)
      } else { const a=Math.atan2(v,u),R0=r*(.84+.1*Math.sin(a*3+o.fro)+.08*Math.sin(a*5+o.fro*2)),d=Math.hypot(u,v); if(d>R0) continue
        const nx=X/r,ny=Y/r,krat=Math.hypot(u-r*.3,v+r*.2)<r*.27?-1.5:Math.hypot(u+r*.35,v-r*.3)<r*.2?-1.2:0
        satt(x,y,R.sten,Math.max(.6,2.7+(nx*.62-ny*.75)*3.4+krat+Math.sin(u*1.7+o.fro)*Math.sin(v*1.9)*.5+o.hit*2),null,1) }
    } }
  // Tomma hylsor på golvet
  for(const q of S.hyl) if(q.t<5.4||(q.t*8|0)%2) { const x=klamp(q.x,110,166)|0,y=klamp(q.y,96,110)|0; ruta(x,y,4,1,R.massing,5.6,2);ruta(x,y+1,4,1,R.massing,2.4,2) }
  // Granater i stället
  const tar=S.hamtar!==null&&S.steg>.22
  for(let n=0;n<3;n++){ if(!(n===2&&tar&&S.hamtar===0)) granat(94,79+n*3,0,10); if(!(n===2&&tar&&S.hamtar===1)) granat(94,91+n*3,1,10) }
  // Skärmen på kontrollbordet
  for(let i=0;i<6;i++) satt(173+i,87+Math.round(Math.sin(S.t*3+i*1.3)),R.gron,6.4,7,1)
  // De andra i sina rum
  person(262,121,0,{rikt:1,arm:1});person(214,104,2,{rikt:1});person(206,151,3,{rikt:1,arm:1});person(73,121,4,{rikt:0});person(126,150,5,{rikt:-1})
  // Skytten: går till stället, lyfter, bär, trycker in
  const bak=[px-c*19-7,Math.min(109,py-s*17+5)],hylla=[115,106],vila=[bak[0]-2,bak[1]]
  let g={x:vila[0],y:vila[1],rikt:1,gar:0,bar:null,arm:S.vrider?1:0}
  if(S.hamtar!==null){ const k=S.steg
    if(k<.2){ const t=mj(k/.2); g={x:mix(vila[0],hylla[0],t),y:mix(vila[1],hylla[1],t),rikt:-1,gar:S.t,bar:null} }
    else if(k<.38) g={x:hylla[0],y:hylla[1],rikt:-1,gar:0,bar:null,arm:1}
    else if(k<.68){ const t=mj((k-.38)/.3); g={x:mix(hylla[0],bak[0]-2,t),y:mix(hylla[1],bak[1],t),rikt:1,gar:S.t,bar:S.hamtar} }
    else if(k<.84) g={x:bak[0]-2+(k-.68)*20,y:bak[1],rikt:1,gar:0,bar:k<.8?S.hamtar:null,arm:1}
    else g={x:bak[0]-2,y:bak[1],rikt:1,gar:0,bar:null,arm:1} }
  // Kanonen. Skugga först, sedan vagga, pipa och slutstycke.
  const k0=S.hamtar===null?0:S.steg,rk=S.rekyl*9,hetta=Math.max(0,S.varme-.25)*5
  for(let u=-18;u<60;u++) for(let v=-4;v<5;v++){ const x=px+4+c*u-s*v|0,y=py+6+s*u+c*v|0,i=y*B+x; if(x>0&&y>0&&x<B&&y<H&&fast.r[i]&&fast.z[i]<12) nu.b[i]-=.55 }
  const fore=nu.s.slice()
  const D=(...a)=>del(px,py,c,s,...a)
  D(-9,13,11,R.skrov,3.1,10,{monster:(u,v,q)=>Math.abs(q)>.9?-1.6:u>11.6||u<-8?1.4:Math.abs(v)>8&&u%5<1?-1.2:0})
  for(const k of [-1,1]) del(px-s*k*8.2,py+c*k*8.2,c,s,-6,21-rk*.4,1.7,R.massing,3.7,12,{rund:.85})
  D(8-rk,60-rk,3.6,R.stal,4.2,14,{rund:.9,monster:u=>u+rk>26&&u+rk<28?-2:u+rk>41&&u+rk<43?-1.6:0})
  D(8-rk,26-rk,4.8,R.stal,3.5,15,{rund:.88,monster:u=>(u+rk)%6<1?-1.4:0})
  if(hetta>.3) D(40-rk,60-rk,2.6,R.eld,Math.min(5.4,1.4+hetta*1.2),15,{rund:.9,monster:u=>(u+rk-50)*.06,e:1})
  D(54-rk,63-rk,5,R.stal,4.5,16,{rund:.85,monster:(u,v)=>{const q=(u+rk-54)%3;return q<1?-3:0}})
  D(-15-rk*.6,9-rk*.6,6.3,R.stal,3.7,16,{rund:.7,monster:(u,v,q)=>u+rk*.6>6||u+rk*.6<-13.6?1.3:Math.abs(u+rk*.6)<1?-2.2:0})
  D(-12-rk*.6,-3-rk*.6,2.6,S.laddat!==null?R.stal:S.hamtar!==null&&k0>.78?R.massing:R.svart,S.laddat!==null?3.2:S.hamtar!==null&&k0>.78?5.5:1.2,16,{rund:S.laddat!==null||k0>.78?.7:0})
  D(2-rk*.6,5-rk*.6,2,S.laddat===null?R.eld:R.gron,S.laddat===null?(S.hamtar!==null&&k0>.84&&(S.t*5|0)%2?6:3):5.6,16,{e:1})
  const kan=nu.s.map((v,i)=>v&&!fore[i]&&nu.z[i]>=10?1:0),K0=[]
  for(let y=Math.max(1,py-76|0);y<py+28;y++) for(let x=px-34;x<px+76;x++){ const i=y*B+x; if((kan[i-1]||kan[i+1]||kan[i-B]||kan[i+B])&&!kan[i]) K0.push(i) }
  for(const i of K0){ nu.r[i]=R.svart; nu.b[i]=.3; nu.e[i]=1 }
  person(g.x,g.y,1,g)
  // Skott med glödande svans
  for(const q of S.skott) for(let k=0;k<13;k++){ const x=q.x-q.c*k,y=q.y-q.s*k; for(const d of k<5?[-1,0,1]:[0]) satt(x-q.s*d,y+q.c*d,k<2&&q.sort?R.cyan:R.eld,(d?4.6:7)-k*.38,null,1) }
  // Mynningsflamma
  if(S.blixt>0){ const mx=px+c*64,my=py+s*64; for(let y=-18;y<19;y++) for(let x=-18;x<19;x++){ const u=x*c+y*s,v=-x*s+y*c,a=Math.atan2(v,u),l=Math.hypot(u*.72,v)/(6+9*S.blixt*(.55+.45*Math.abs(Math.cos(a*2.5)))); if(l<1&&u>-5) satt(mx+x,my+y,R.eld,l<.35?7:l<.6?6:l<.8?4.6:3,null,1) } }
  // Rök och ånga, med raster i stället för genomskinlighet
  for(const q of S.rok){ const k=q.t/q.l,r=q.r; for(let y=Math.floor(-r);y<=r;y++) for(let x=Math.floor(-r);x<=r;x++){ if(x*x+y*y>r*r) continue; const X=q.x+x|0,Y=q.y+y|0,m=(X+Y)&1; if(k>.45&&m) continue; if(k>.75&&(Y&1)) continue; satt(X,Y,q.anga?R.stal:R.sten,(q.anga?5.6:3.6)-k*1.6-(x+y)/r*.5,null,1) } }
  for(const q of S.bitar){ const k=q.t/q.l; ruta(q.x,q.y,q.r,q.r,R[q.sort],q.sort==='eld'?7-k*4.5:5-k*2,null,1) }
  if(S.larm>0&&(S.t*6|0)%2) ruta(150,55,60,1,R.eld,4,null,1)
  // Ljus
  extra.length=0
  if(S.blixt>0){ extra.push({x:px+c*60,y:py+s*60,z:14,rad:80,l:1.5*S.blixt},{x:px-c*14,y:py-s*14,z:16,rad:46,l:.8*S.blixt}) }
  if(S.ljus) extra.push({x:S.ljus.x,y:S.ljus.y,z:14,rad:84,l:2*S.ljus.t})
  if(hetta>.3) extra.push({x:px+c*46,y:py+s*46,z:12,rad:30,l:hetta*.28})
  for(const q of S.skott) extra.push({x:q.x,y:q.y,z:10,rad:44,l:1.1})
  const fl=i=>1+Math.sin(S.t*(7+i*2.3)+i*4)*.035,mork=S.larm>.55&&(S.t*9|0)%3===0?.45:1
  tand(ut,{grund:.2,lampor:lampor.map((q,i)=>[q,q.l*fl(i)*mork])})
}
