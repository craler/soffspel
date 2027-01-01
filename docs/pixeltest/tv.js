import {pixlar} from './pixel.js'
import {bygg} from './skepp.js'
import {figurer} from './figurer.js'
import {vard,median} from './lank.js'

document.body.className='tv'
document.body.innerHTML=`<canvas id="bild"></canvas>
<div id="takt" hidden><i></i><b></b><p>Tryck på mobilen när ringen når mitten</p></div>
<section id="gamed"><div id="qr"></div><div><strong id="kod">Skapar kod…</strong><p id="hjalp">Skanna med mobilen</p></div></section>
<ul id="folk"></ul>
<div id="facit" role="status" hidden></div>
<nav>
  <button data-skydd aria-pressed="true">Flimmerskydd på</button>
  <span><button data-vy="bakom" aria-pressed="true">Bakom</button><button data-vy="ovan" aria-pressed="false">Ovanför</button><button data-vy="rum" aria-pressed="false">Nära</button></span>
  <span><button data-mal="270" aria-pressed="true">Små pixlar</button><button data-mal="216" aria-pressed="false">Mellan</button><button data-mal="180" aria-pressed="false">Stora</button></span>
  <button data-stil aria-pressed="true">Byggd för pixlar</button>
  <button data-prov>Kör bildtest</button>
  <button data-full>Helskärm</button>
  <output id="fps"></output>
</nav>`
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const px=pixlar($('#bild')),varld=bygg()
varld.init()
let mal=270,vy='bakom',prov=null,takt=null,senast=0,start=0
const spelare=[],attVisa=[],bildtider=[]
const matt=()=>px.storlek(mal,innerWidth,innerHeight,devicePixelRatio)
matt()
addEventListener('resize',matt)

function valj(grupp,knapp){ $$(grupp).forEach(b=>b.setAttribute('aria-pressed',b===knapp)) }
document.querySelector('nav').onclick=e=>{
  const b=e.target.closest('button')
  if(!b) return
  if('skydd' in b.dataset){
    px.skydd=!px.skydd
    b.setAttribute('aria-pressed',px.skydd)
    b.textContent='Flimmerskydd '+(px.skydd?'på':'av')
  }
  if('stil' in b.dataset){
    const u=px.mat.uniforms.byggd
    u.value=1-u.value
    b.setAttribute('aria-pressed',!!u.value)
    b.textContent=u.value?'Byggd för pixlar':'Bara filter'
  }
  if(b.dataset.vy){ vy=b.dataset.vy; valj('[data-vy]',b) }
  if(b.dataset.mal){ mal=+b.dataset.mal; valj('[data-mal]',b); matt() }
  if('prov' in b.dataset){ prov={t:0,tider:[]}; facit('') }
  if('full' in b.dataset) document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
  b.blur()
}
function facit(text){
  $('#facit').textContent=text
  $('#facit').hidden=!text
}
let vilar
const vakna=()=>{
  document.body.classList.remove('vila')
  clearTimeout(vilar)
  vilar=setTimeout(()=>document.body.classList.add('vila'),4000)
}
addEventListener('pointermove',vakna)
addEventListener('keydown',vakna)
vakna()

function rita(ts){
  requestAnimationFrame(rita)
  // Förra bilden är nu klar. Kvittera det som syntes i den.
  for(const [s,n] of attVisa.splice(0)) s.k.snabbt(['v',n,ts,s.mott])
  const ms=ts-senast
  senast=ts
  start||=ts
  const t=(ts-start)/1000,dt=Math.min(.1,ms/1000)
  if(ms>0&&ms<1000) bildtider.push(ms)
  if(bildtider.length>120) bildtider.shift()
  const nu=performance.now()
  let styr=0
  for(const s of spelare){
    const borta=!s.k||nu-s.hord>1200
    if(borta!==s.borta){ s.borta=borta; folk() }
    if(borta) s.styr=0
    else if(Math.abs(s.styr)>Math.abs(styr)) styr=s.styr
    if(s.skott>s.visade){ s.visade=s.skott; varld.skjut(t) }
    if(s.nytt){ attVisa.push([s,s.nytt]); s.nytt=0 }
  }
  if(prov){
    if(ms<1000&&prov.t>.5) prov.tider.push(ms)
    prov.t+=dt
    if(prov.t>=24) provKlart()
  }
  varld.steg(t,dt,{styr,vy,tur:prov?prov.t:null})
  px.rita(varld.scen,varld.kam)
  if(takt) ring(nu)
}
function provKlart(){
  const a=prov.tider,m=median(a),hack=a.filter(x=>x>m*1.6).length
  prov=null
  facit(`Bildtest klart: ${Math.round(1000/m)} bilder i sekunden, ${hack} hack på 24 sekunder, längsta ${Math.round(Math.max(...a))} ms. ${px.matt.join(' × ')} pixlar.`)
}
requestAnimationFrame(rita)
setInterval(()=>{ $('#fps').textContent=Math.round(1000/(median(bildtider)||1000))+' bilder/s' },500)

// Takttestet: samma ring visas först på mobilen och sedan här.
function ring(nu){
  const f=(nu-takt.t0)/takt.period,slag=Math.round(f),del=((f%1)+1)%1
  $('#takt').hidden=f<-1||f>takt.antal-.5
  $('#takt').style.setProperty('--r',1-del)
  $('#takt').classList.toggle('slag',Math.abs(f-slag)<.07&&f>-.1)
  if(f>takt.antal) takt=null
}

function folk(){
  $('#folk').innerHTML=spelare.map(s=>`<li class="${s.borta?'borta':''}"><i style="background:${figurer[s.figur][1]}"></i>${figurer[s.figur][0]} <b>${s.borta?'borta':s.lagg?s.lagg+' ms':'…'}</b></li>`).join('')
}
function ta(k,x){
  const nu=performance.now(),s=k.spelare
  if(x[0]==='p') return k.snabbt(['q',x[1],nu])
  if(x[0]==='hej'){
    let plats=spelare.find(p=>p.id===x[1])
    if(!plats){
      if(spelare.length>=8) return k.sakert(['fullt'])
      plats={id:x[1],figur:spelare.length,n:0,styr:0,skott:0,visade:0,nytt:0,borta:false}
      spelare.push(plats)
    }
    Object.assign(plats,{k,hord:nu,n:0,mott:0,skott:0,visade:0,nytt:0})
    k.spelare=plats
    $('#gamed').classList.add('liten')
    k.sakert(['du',plats.figur])
    return folk()
  }
  if(!s||s.k!==k) return
  s.hord=nu
  if(x[0]==='s') s.mott++
  if(x[0]==='s'&&x[1]>s.n&&Number.isFinite(x[2])){
    s.n=s.nytt=x[1]
    s.styr=Math.max(-1,Math.min(1,x[2]))
    s.skott=x[3]|0
  }
  if(x[0]==='lagg'){ s.lagg=x[1]|0; folk() }
  if(x[0]==='takt'){
    takt={t0:nu+2500,period:1000,antal:14}
    k.sakert(['takt',takt.t0,takt.period,takt.antal])
  }
  if(x[0]==='facit') facit(figurer[s.figur][0]+': '+String(x[1]).slice(0,220))
}
vard({
  ny(){},
  data:ta,
  bort(k){ if(k.spelare?.k===k){ k.spelare.k=null; folk() } }
}).then(kod=>{
  const lank=location.href.split('#')[0]+'#'+kod,q=qrcode(0,'M')
  q.addData(lank)
  q.make()
  $('#qr').innerHTML=q.createSvgTag({cellSize:4,margin:8,scalable:true})
  $('#kod').textContent=kod.slice(0,3)+' '+kod.slice(3)
  if(['127.0.0.1','localhost'].includes(location.hostname)) $('#hjalp').textContent='Mobilen når inte den här adressen. Öppna wifi-adressen som Terminal visar.'
  document.body.dataset.lank=lank
},()=>{
  $('#kod').textContent='Ingen kod'
  $('#hjalp').textContent='Kontrollera internet och ladda om. Bildtestet fungerar ändå.'
})
navigator.wakeLock?.request('screen').catch(()=>{})
