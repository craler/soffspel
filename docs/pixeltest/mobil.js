import {figurer} from './figurer.js'
import {anslut,median,andel} from './lank.js'

document.body.className='mobil'
document.body.innerHTML=`<header><i></i><strong>Ansluter…</strong><output></output></header>
<main id="styr"><canvas width="116" height="116" aria-label="Ratt. Dra för att svänga."></canvas><button id="skjut">SKJUT</button></main>
<main id="takt" hidden><div><i></i><b></b></div><p></p></main>
<footer><button id="mat">Mät TV:ns lagg</button></footer>`
const $=s=>document.querySelector(s)
const kod=location.hash.slice(1)
let id=sessionStorage.getItem('soffspel:pixeltest')
if(!id) sessionStorage.setItem('soffspel:pixeltest',id=String(Math.random()).slice(2)+Date.now())
let lank,n=0,vinkel=0,drar=null,skott=0,skickat=0,forra='',sistaSvar=0,bruten=0
let skillnad=0,bastaVag=Infinity,pinglista=[]
const vantar=new Map(),vag=[],hel=[]
let framme=1

const status=t=>{ $('header strong').textContent=t }
async function koppla(){
  if(lank||koppla.pagar) return
  koppla.pagar=true
  try{
    lank=await anslut(kod,{data:ta,bort(){ lank=null; bruten||=performance.now(); status('Återansluter…'); setTimeout(koppla,500) }})
    n=0
    vantar.clear()
    pinglista=[]
    bastaVag=Infinity
    sistaSvar=performance.now()
    lank.sakert(['hej',id])
    forra=''
  }catch(e){
    status(e.message==='peer-unavailable'?'Koden finns inte. Skanna igen.':'Försöker igen…')
    setTimeout(koppla,1200)
  }finally{ koppla.pagar=false }
}
function ta(x){
  const nu=performance.now()
  if(x[0]==='fullt') status('Fullt. Åtta är redan med.')
  if(x[0]==='du'){
    status(figurer[x[1]][0])
    $('header i').style.background=figurer[x[1]][1]
    skott=0
  }
  if(x[0]==='q'){
    sistaSvar=nu
    // Klockorna jämförs via de snabbaste svaren. Då är felet som minst.
    const tur=nu-x[1]
    pinglista.push([tur,x[2]-(x[1]+nu)/2])
    if(pinglista.length>40) pinglista.shift()
    const b=pinglista.reduce((a,p)=>p[0]<a[0]?p:a)
    skillnad=b[1]
    bastaVag=b[0]
    if(bruten){
      const s=((nu-bruten)/1000).toFixed(1).replace('.',',')
      bruten=0
      lank?.sakert(['facit','tillbaka efter '+s+' sekunder'])
    }
  }
  if(x[0]==='v'){
    const fran=vantar.get(x[1])
    if(fran===undefined) return
    // Äldre lägen hann bytas ut innan TV:n ritade. De räknas inte som tappade.
    for(const k of vantar.keys()) if(k<=x[1]) vantar.delete(k)
    framme=x[3]/x[1]
    vag.push(x[2]-skillnad-fran)
    hel.push(nu-fran)
    if(vag.length>240){ vag.shift(); hel.shift() }
  }
  if(x[0]==='takt') borjaTakt({t0:x[1]-skillnad,period:x[2],antal:x[3],tv:true})
}
// Skicka vid varje ny bild om något har ändrats, annars tio gånger i sekunden.
let handelse=0
function skicka(nu){
  const lage=vinkel.toFixed(3)+','+skott
  if(!lank||(lage===forra&&nu-skickat<100)) return
  const nytt=lage!==forra
  forra=lage
  skickat=nu
  lank.snabbt(['s',++n,+vinkel.toFixed(3),skott])
  if(nytt){
    vantar.set(n,handelse||nu)
    handelse=0
  }
}

// Ratten
const ratt=$('canvas'),x=ratt.getContext('2d')
function ritaRatt(){
  x.setTransform(1,0,0,1,0,0)
  x.clearRect(0,0,116,116)
  x.translate(58,58)
  x.rotate(vinkel*2.2)
  const ring=(r,b,f)=>{ x.strokeStyle=f; x.lineWidth=b; x.beginPath(); x.arc(0,0,r,0,7); x.stroke() }
  for(let i=0;i<8;i++){
    x.save()
    x.rotate(i*Math.PI/4)
    x.fillStyle='#2a1712'
    x.fillRect(-5,-57,10,57)
    x.fillStyle=i?'#b4703c':'#ffd060'
    x.fillRect(-3,-55,6,15)
    x.fillStyle='#8e522c'
    x.fillRect(-2.500,-40,5,40)
    x.restore()
  }
  ring(38,15,'#2a1712')
  ring(38,10,'#a5622f')
  ring(40,3,'#cf8a4c')
  for(const [r,f] of [[14,'#2a1712'],[11,'#7b6a68'],[6,'#ffb347']]){ x.fillStyle=f; x.beginPath(); x.arc(0,0,r,0,7); x.fill() }
}
const riktning=e=>{ const r=ratt.getBoundingClientRect(); return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2) }
ratt.onpointerdown=e=>{ ratt.setPointerCapture(e.pointerId); drar={id:e.pointerId,a:riktning(e)} }
ratt.onpointermove=e=>{
  if(drar?.id!==e.pointerId) return
  const a=riktning(e)
  let d=a-drar.a
  if(d>Math.PI) d-=2*Math.PI
  if(d<-Math.PI) d+=2*Math.PI
  drar.a=a
  vinkel=Math.max(-1,Math.min(1,vinkel+d/2.2))
  handelse||=e.timeStamp
  if(performance.now()-skickat>7) skicka(performance.now())
}
ratt.onpointerup=ratt.onpointercancel=()=>{ drar=null }
$('#skjut').onpointerdown=e=>{
  e.preventDefault()
  skott++
  handelse=e.timeStamp
  skicka(performance.now())
  navigator.vibrate?.(15)
}

// Takttestet. Först ringen på mobilen, sedan samma ring på TV:n.
// Skillnaden mellan de två är hur långt efter TV:ns bild ligger.
let takt=null,egen=null
$('#mat').onclick=()=>{
  if(takt){ takt=egen=null; return visaTakt(false) }
  if(!lank) return
  egen=null
  borjaTakt({t0:performance.now()+2500,period:1000,antal:14,tv:false})
}
function visaTakt(pa){
  $('#takt').hidden=!pa
  $('#styr').hidden=pa
  $('#mat').textContent=pa?'Avbryt':'Mät TV:ns lagg'
}
function borjaTakt(t){
  if(t.tv&&egen===null) return
  takt={...t,tryck:[]}
  visaTakt(true)
  $('#takt').classList.toggle('pa-tv',t.tv)
  $('#takt p').textContent=t.tv?'Titta på TV:n. Tryck här varje gång ringen når mitten där.':'Tryck varje gång ringen når mitten.'
}
$('#takt').onpointerdown=e=>{
  if(!takt) return
  const f=(e.timeStamp-takt.t0)/takt.period,slag=Math.floor(f+.25)
  if(slag>=3&&slag<takt.antal) takt.tryck.push((f-slag)*takt.period)
}
function taktKlar(){
  const a=takt.tryck,m=median(a),spridning=andel(a,.75)-andel(a,.25),tv=takt.tv
  takt=null
  if(a.length<7||spridning>90){
    egen=null
    visaTakt(false)
    return svar('Trycken var för ojämna. Prova en gång till.')
  }
  if(!tv){
    egen=m
    $('#takt p').textContent='Bra! Nu samma sak på TV:n.'
    return lank?lank.sakert(['takt']):visaTakt(false)
  }
  const skarm=Math.round(m-egen),nat=Math.round(median(vag)),tot=skarm+nat
  egen=null
  visaTakt(false)
  svar(`${tot} ms från tryck till bild. Mobil till TV-sida ${nat} ms, TV-skärmen ${skarm} ms.`)
}
function svar(t){
  lank?.sakert(['facit',t])
  $('footer p')?.remove()
  const p=document.createElement('p')
  p.textContent=t
  $('footer').prepend(p)
}

let forraBild=0
function bild(nu){
  requestAnimationFrame(bild)
  const dt=Math.min(.1,(nu-forraBild)/1000)
  forraBild=nu
  if(!drar&&vinkel){ vinkel*=Math.exp(-dt*7); if(Math.abs(vinkel)<.004) vinkel=0 }
  ritaRatt()
  skicka(performance.now())
  if(takt){
    const f=(performance.now()-takt.t0)/takt.period
    $('#takt').style.setProperty('--r',1-((f%1)+1)%1)
    $('#takt').classList.toggle('slag',!takt.tv&&f>-.1&&Math.abs(f-Math.round(f))<.07)
    if(f>takt.antal-.5) taktKlar()
  }
}
requestAnimationFrame(bild)
setInterval(()=>{
  lank?.snabbt(['p',performance.now()])
  if(lank&&document.visibilityState==='visible'&&performance.now()-sistaSvar>2500) lank.stang()
},250)
setInterval(()=>{
  if(vag.length<5) return
  const m=Math.round(median(vag))
  $('header output').textContent=m+' ms'
  lank?.sakert(['lagg',m])
},1000)
// Efter låst skärm eller byte av app: börja räkna när spelaren är tillbaka.
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden') return
  bruten=performance.now()
  sistaSvar=performance.now()-1500
  navigator.wakeLock?.request('screen').catch(()=>{})
})
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('pointerdown',()=>navigator.wakeLock?.request('screen').catch(()=>{}),{once:true})
window.pixeltest=()=>({till:{median:median(vag),p95:andel(vag,.95),max:Math.max(...vag)},tur:{median:median(hel),p95:andel(hel,.95)},framme,antal:vag.length,bastaVag})
koppla()
