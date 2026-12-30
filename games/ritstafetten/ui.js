const main=document.querySelector('main'), quit=document.querySelector('#exit'), error=document.querySelector('#error')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(id,label,cls='')=>'<button class="'+cls+'" data-id="'+id+'">'+label+'</button>'
const on=(id,fn)=>{const b=main.querySelector('[data-id="'+id+'"]');if(b)b.onclick=fn}
const page=html=>{error.textContent='';main.innerHTML=html;window.scrollTo(0,0)}
const row=html=>'<div class="row">'+html+'</div>'
const paper=html=>'<section class="paper">'+html+'</section>'
const item=x=>x.image?'<img alt="Teckning från förra steget" src="'+esc(x.image)+'">':esc(x.text||'Hoppade över')
const code=location.hash.slice(1)
let session,busy=false,local,stamp=''
quit.onclick=()=>{if(confirm('Lämna spelet på den här enheten?')){try{sessionStorage.removeItem('soffspel:'+code)}catch{}if(location.hash)location.hash='';location.reload()}}
function home(){
  page(`<svg class="hero" viewBox="0 0 460 185" aria-hidden="true">
  <g stroke="#231c45" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <g transform="rotate(-11 155 100)"><rect x="61" y="24" width="188" height="139" rx="14" fill="#fff"/>
  <path d="M92 110Q90 50 120 79L131 48 152 77Q214 75 213 112Q209 148 152 140T92 110Z" fill="#ffb5d4"/>
  <path d="M111 99h1m24 0h1m-21 13q9 9 15 0m77 16q27 3 19-30" fill="none"/></g>
  <g transform="rotate(32 330 90)"><path d="M303 23H359V130L331 177 303 130Z" fill="#ffda57"/><path d="M303 130L331 177 359 130 343 123 331 131 319 123Z" fill="#ffe2c3"/>
  <path d="M321 160H341L331 177Z" fill="#231c45"/><rect x="303" y="7" width="56" height="32" rx="9" fill="#fb7f73"/>
  <path d="M320 75v5m22-5v5m-18 17q8 9 15-1" fill="none"/></g>
  <path d="M375 119q44-9 48 30m-45-7 12 16M28 66l18 11m-2-42 9 17" stroke="#7554e5" fill="none"/></g></svg>
  <h1>Ritstafetten</h1><p>Rita ett hemligt uppdrag. Gissa vad någon annan ritat. Se hur allt spårar ur!</p>
  <small>3–8 spelare • En mobil var</small>`+row(btn('host','Skapa TV-rum →','primary')+btn('pass','Dela en skärm')+btn('solo','Prova själv'))+'<p id="tip"></p>')
  on('host',()=>location.protocol==='file:'?document.querySelector('#tip').textContent='Dubbelklicka på Starta.command i Soffspel på din Mac för att spela med flera mobiler.':request('create'))
  on('solo',()=>startLocal(1))
  on('pass',()=>{
    quit.hidden=false
    page('<h2>Hur många är ni?</h2><p>Skicka runt skärmen. Tjuvkika inte!</p>'+row([3,4,5,6,7,8].map(n=>btn(n,n)).join('')))
    for(let n=3;n<=8;n++)on(n,()=>startLocal(n))
  })
}
function startLocal(n){
  quit.hidden=false
  local={g:Relay.start(n),names:Array.from({length:n},(_,i)=>n===1?'Du':'Spelare '+(i+1))}
  pass()
}
function pass(){
  const {g,names}=local,i=g.ready.length
  if(g.step===g.turns)return gallery(Relay.reveal(g),names)
  const play=()=>work(Relay.task(g,i),g.step,g.turns,value=>{
    try{Relay.send(g,i,value);pass()}catch(e){error.textContent=e.message}
  })
  if(names.length===1)return play()
  page(paper('<small>Steg '+(g.step+1)+' av '+g.turns+'</small><h2>Ge skärmen till '+names[i]+'</h2>'+btn('go','Jag är redo!','primary')))
  on('go',play)
}
function work({draw,item:x},step,turns,send){
  const colors=['#231c45','#f74467','#ffb526','#13ae85','#496cf5','#ac51de','#ffffff']
  const labels=['Svart','Röd','Gul','Grön','Blå','Lila','Sudd']
  page('<small>Steg '+(step+1)+' av '+turns+' · '+(draw?'Rita utan bokstäver':'Vad föreställer bilden?')+'</small>'+paper(draw?
    '<h2>'+esc(x.text||'Rita vad du vill!')+'</h2><canvas width="720" height="480" aria-label="Rityta"></canvas><div class="row tools">'+colors.map((c,i)=>'<button data-pen="'+i+'" style="background:'+c+'" aria-label="'+labels[i]+'" aria-pressed="'+(i===0)+'">'+(i===6?'Sudd':'')+'</button>').join('')+'</div>'+row(btn('undo','↶ Ångra','minor')+btn('size','Tjockare','minor')+btn('send','Skicka →','primary')):
    item(x)+'<form><input aria-label="Din gissning" maxlength="60" required placeholder="Jag tror att det är …"><button class="primary">Skicka →</button></form>'))
  if(!draw){main.querySelector('form').onsubmit=e=>{e.preventDefault();send(main.querySelector('input').value)};return}
  const c=main.querySelector('canvas'),ctx=c.getContext('2d'),history=[]
  let pen=0,wide=false,pointer=null
  main.querySelectorAll('[data-pen]').forEach(b=>b.onclick=()=>{
    pen=Number(b.dataset.pen)
    main.querySelectorAll('[data-pen]').forEach(o=>o.setAttribute('aria-pressed',o===b))
  })
  on('size',e=>{wide=!wide;e.currentTarget.textContent=wide?'Tunnare':'Tjockare'})
  on('undo',()=>{if(history.length)ctx.putImageData(history.pop(),0,0)})
  const point=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*480/r.height]}
  c.onpointerdown=e=>{
    if(pointer!==null)return
    pointer=e.pointerId;c.setPointerCapture(pointer)
    history.push(ctx.getImageData(0,0,720,480));if(history.length>14)history.shift()
    ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=pen===6?42:wide?22:8;ctx.strokeStyle=colors[pen]
    ctx.beginPath();ctx.moveTo(...point(e));c.onpointermove(e)
  }
  c.onpointermove=e=>{if(pointer===e.pointerId){ctx.lineTo(...point(e));ctx.stroke();ctx.beginPath();ctx.moveTo(...point(e))}}
  c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>{if(pointer===e.pointerId)pointer=null}
  on('send',()=>{if(!ctx.getImageData(0,0,720,480).data.some((v,i,a)=>i%4===3&&v&&a[i-1]<255))error.textContent='Rita något först!';else send(c.toDataURL())})
}
function gallery(s,names){
  page('<small>Bildkedja '+(s.index+1)+' av '+names.length+'</small><h2>Hur blev det så här?</h2><div class="gallery">'+s.items.map((x,j)=>'<article><small>'+(j?esc(names[x.i])+(j%2?' ritade':' gissade'):'Uppdraget')+'</small>'+item(x)+'</article>').join('')+'</div><br>'+row((s.index||s.stage?btn('prev','← Bakåt'):'')+btn('next',s.last?(local?'Spela igen':'Till lobbyn'):s.stage===Math.max(3,names.length)?'Nästa kedja →':'Visa nästa →','primary')))
  if(s.stage)main.querySelector('article:last-child')?.scrollIntoView?.({block:'nearest'})
  for(const id of ['next','prev'])on(id,()=>{
    const end=s.last&&id==='next'
    if(!local)return request(end?'reset':id)
    if(end)return startLocal(names.length)
    local.g.page+=id==='next'?1:-1;pass()
  })
}
async function request(op,value){
  if(busy&&op==='poll')return
  if(op!=='poll'&&pending)return
  if(op!=='poll')pending=true
  const serial=++counter
  busy=true
  try{
    const response=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:session?.code||code,key:session?.key,version:session?.state?.version,op,value,name:op==='join'?value:undefined}),signal:AbortSignal.timeout(7000)})
    const data=await response.json()
    if(serial!==counter)return
    if(data.error){
      if(data.error.includes('finns inte kvar')){session=null;quit.hidden=false}
      throw Error(data.error)
    }
    session=data
    try{sessionStorage.setItem('soffspel:'+code,JSON.stringify({key:data.key,code:data.code}))}catch{}
    error.textContent=''
    render(data)
  }catch(e){if(serial===counter)error.textContent=e.name==='Error'?e.message:'Ingen kontakt. Kontrollera wifi och försök igen.'}
  finally{if(serial===counter){busy=false;pending=false}}
}
function render({state:s,address,code}){
  quit.hidden=false
  const host=s.i<0,waiting=s.ready?.includes(s.i)
  const next=JSON.stringify([s.version,s.names,host||waiting?s.ready:null,waiting])
  if(next===stamp)return
  stamp=next
  const people=row(s.names.map((n,j)=>'<span class="chip '+(s.ready?.includes(j)?'done':'')+'">'+esc(n)+(s.ready?.includes(j)?' ✓':'')+(host&&!s.ready?btn('drop'+j,'×','minor'):'')+'</span>').join(''))
  if(s.show)return host?gallery(s.show,s.names):page(paper('<h2>Upp med blicken!</h2>Titta på TV:n för att se alla bilder.'))
  if(!s.ready){
    const link=address+'/#'+code
    page('<small>Ritstafetten • '+s.names.length+' av 8</small>'+(host?'<h2>Skanna och hoppa in!</h2><div id="qr"></div><p>'+esc(link)+'</p>'+(address.includes('127.0.0.1')?'<p>Endast denna dator. Anslut till wifi och kör Starta.command för mobilspel.</p>':''):'<h2>Hej '+esc(s.names[s.i])+'!</h2><p>Vänta på att värden startar.</p>')+people+'<br>'+(host?(s.names.length>=3?btn('start','Börja rita!','primary'):'Minst 3 spelare behövs'):''))
    if(host){
      const qr=qrcode(0,'M');qr.addData(link);qr.make()
      document.querySelector('#qr').innerHTML=qr.createSvgTag(6,24)
      on('start',()=>request('start'))
      s.names.forEach((name,j)=>on('drop'+j,()=>{if(confirm('Ta bort '+name+'?'))request('remove',j)}))
    }
    return
  }
  if(s.task)return work(s.task,s.step,s.turns,v=>request('send',v))
  page('<small>Steg '+(s.step+1)+' av '+s.turns+'</small><h2>'+(host?(s.step%2?'Vad kan det vara?':'Pennorna fram!'):'Skickat!')+'</h2><p>'+s.ready.length+' av '+s.names.length+' klara</p>'+people+'<br>'+(host?row(btn('skip','Gå vidare ändå')+btn('reset','Avbryt rundan','minor')):''))
  on('skip',()=>{if(confirm('Hoppa över alla som ännu inte skickat?'))request('skip')})
  on('reset',()=>{if(confirm('Radera rundan och återgå till lobbyn?'))request('reset')})
}
let counter=0,pending=false
try{session=JSON.parse(sessionStorage.getItem('soffspel:'+code))}catch{}
if(session){quit.hidden=false;request('poll')}
else if(/^\d{6}$/.test(code)){
  page(paper('<small>Ritstafetten • '+code+'</small><h2>Vad heter du?</h2><form><input required maxlength="16" placeholder="Smeknamn" aria-label="Smeknamn"><button class="primary">Hoppa in!</button></form>'))
  main.querySelector('form').onsubmit=e=>{e.preventDefault();request('join',main.querySelector('input').value)}
}else home()
setInterval(()=>{if(session&&!document.hidden)request('poll')},1100)
