'use strict';
(()=>{
const root=document.getElementById('kornhall-soffspel')
const games=[
 {title:'Klurklubben',em:'🧠',color:'#7150e6',info:'Lös kluringar och avslöja synvillor.',meta:'1–12 spelare · 10 min',mode:'Klura',tv:'Vilken är tyngst?',task:'Ett kilo fjädrar eller ett kilo sten?',options:['Fjädrarna','Stenarna','Lika tunga'],answer:'Lika tunga',why:'Båda väger ett kilo. Fjädrarna tar bara mer plats.'},
 {title:'Ritstafetten',em:'✏️',color:'#f05b78',info:'Rita, skicka vidare och gissa vad det blev.',meta:'3–8 spelare · 8 min',mode:'Skapa',tv:'Vad föreställer bilden?',task:'Mira har ritat. Välj din gissning.',options:['En snigel','En kanelbulle','En skateboard'],answer:'En snigel',why:'En snigel blev en kanelbulle på vägen runt soffan!'},
 {title:'Kodjakten',em:'🔐',color:'#148d8d',info:'Alla har varsin ledtråd. Knäck låset ihop.',meta:'2–6 spelare · 12 min',mode:'Samarbeta',tv:'Vilken siffra saknas?',task:'Kim ser en jämn siffra. Mio vet att den är större än 4.',options:['3','4','6'],answer:'6',why:'Sex är det enda jämna talet över fyra bland alternativen. Låset är öppet!'}
]
const ic=n=>({'arrow-left':'← ','arrow-right':' →','smartphone':'','tv':'','qr-code':'DEMO','mouse-pointer-click':''})[n]||''
const b=(id,label,style='ghost')=>'<button type="button" class="cursor-interaction ks-'+style+(style==='tile'?' tile':'')+'" data-ks="'+id+'">'+label+'</button>'
const smile='<span class="smile"><b></b></span>'
const deco='<div class="drawing" aria-hidden="true"><div class="tv"><span class="antenna"></span><span class="screen">'+smile+'</span></div><div class="device">'+smile+'</div><div class="device mint">'+smile+'</div><i class="spark" style="left:3%;top:5%">✦</i><i class="spark" style="left:17%;top:22%;font-size:1.1em">✦</i><i class="spark" style="right:4%;top:4%">✦</i></div>'
const people=['Kim','Mio','Mira','Lo']
const crew='<div class="cast">'+people.map(name=>'<div class="person"><span class="head" aria-hidden="true">'+smile+'</span>'+name+'</div>').join('')+'</div>'
const art=(g,stamp='')=>'<div class="art" style="--c:'+g.color+'"><i class="a" aria-hidden="true">✦</i>'+(g.em?'<span class="ks-symbol" aria-hidden="true">'+g.em+'</span>':'<div class="dotpad" aria-hidden="true"></div>')+'<i class="b" aria-hidden="true">✦</i>'+stamp+'</div>'
const iconArrow=ic('arrow-right')
const names=['start','browse','lobby','detail','phone','preview','result']
const reset=()=>({page:'start',pick:0,vote:-1,active:false,round:0,back:'lobby',answer:-1})
const states=[reset()]
const panels=[...root.querySelectorAll('.ks')]
function render(i){
 const s=states[i],el=panels[i],p=s.page,g=games[s.pick]
 const votes=[1,2,0].map((n,j)=>n+Number(j===s.vote))
 const shelf=(live=false)=>'<div class="tiles">'+(games).map((v,j)=>b('game'+j,art(v,live?'<span class="voted">'+votes[j]+' '+(votes[j]===1?'röst':'röster')+'</span>':'')+'<span class="desc"><strong>'+v.title+'</strong><span class="sub">'+v.info+'</span><small>'+v.meta+'</small></span>','tile')).join('')+'</div>'
 const label=t=>'<div class="eyebrow">'+t+'</div>'
 const room='<div class="joinbox"><div class="scan" aria-hidden="true">'+ic('qr-code')+'</div><div class="invite">'+label('Rumskod · demo')+'<div class="number">SOFF 4826</div><div class="sub">4 spelare i rummet</div></div>'+crew+'</div>'
 const nav=(dest,t,phone=false)=>'<div class="row spread subhead">'+b(dest,ic('arrow-left')+t,'plain')+(phone?b('phone',ic('smartphone')+'Visa mobilen'):label('Soffspel'))+'</div>'
 const feature=(v,head,tx,actions)=>'<div class="ks-game">'+art(v)+'<div>'+label(head)+'<h2>'+v.title+'</h2><p>'+tx+'</p><div class="row">'+actions+'</div></div></div>'
 let html=''
 if(p==='start'){
     html+='<div class="bill">'+deco+'<div class="copy">'+label(ic('tv')+'TV + mobiler')+'<h2>Soffspel</h2><p>En kod för hela kvällen. Byt spel när ni vill.</p><div class="row">'+b('lobby',s.active?'Till rummet '+iconArrow:'Prova lobbyn '+iconArrow,'go')+'</div></div></div>'
   html+='<div class="row spread ks-section"><h2>Välj ett spel</h2><span class="sub">Tre smakprov · lokalt</span></div>'+shelf()
   if(s.active)html=nav('lobby','Till öppet rum')+html
 }else if(p==='browse'){
   html=nav('start','Start')+'<h1>Spel för soffan</h1>'+shelf()+'<div class="ribbon"><p>Alla styr med sina mobiler.</p>'+b('lobby',s.active?'Till rummet '+iconArrow:'Prova lobbyn '+iconArrow,'go')+'</div>'
 }else if(p==='lobby'){
   html=nav('start','Start',true)+label('Soffspel · Lobby')+'<h1>'+(s.round?'Vad spelar vi nu?':'Vad vill ni spela?')+'</h1>'+shelf(true)+room+'<div class="ribbon"><p>Rösta på mobilen. Värden väljer på TV:n.</p>'+b('end','Avsluta rummet','plain')+'</div>'
 }else if(p==='detail'){
   html=nav(s.active?'lobby':'browse',s.active?'Byt spel':'Alla soffspel',s.active)+feature(g,g.mode+' · '+g.meta,g.info,b(s.active?'preview':'create',s.active?'Prova en runda '+iconArrow:'Skapa rum '+iconArrow,'go')+(s.active?b('lobby','Välj annat spel'):''))+(s.active?room:'')
 }else if(p==='phone'){
   const voting=s.back==='lobby',playing=s.back==='preview'
   html=nav('tv','Till TV:n')+'<div class="remote"><div class="ear"></div>'+label('<span class="ks-mobiletitle">Lo · SOFF 4826</span>')
   if(voting){
    html+='<h2>Vad röstar du på?</h2><p>Du kan ändra dig.</p>'+games.map((v,j)=>'<button type="button" class="cursor-interaction ks-option" aria-pressed="'+(s.vote===j)+'" data-ks="vote'+j+'"><span class="ks-em" aria-hidden="true">'+v.em+'</span>'+v.title+'<span class="ks-count">'+(s.vote===j?ic('check'):votes[j])+'</span></button>').join('')+'<p class="ks-feedback" role="status">'+(s.vote>=0?'Din röst är med!':'Tre andra har röstat.')+'</p>'+b('tv','Visa på TV:n '+iconArrow,'go')
   }else if(playing){
    html+='<h2>'+g.title+'</h2><p>'+(s.pick===2?'Din ledtråd är att siffran är mindre än 8.':g.tv)+'</p>'+g.options.map((t,j)=>b('answer'+j,t,'option')).join('')
   }else html+=art(g)+'<h2>'+g.title+'</h2><p>Du är med! Värden startar på TV:n.</p>'+b('tv','Till TV:n','go')
   html+='</div>'
 }else if(p==='preview'){
   const view=s.pick===1?{...g,em:'🐌'}:g
   html=nav('lobby','Byt spel',true)+feature({...view,title:g.tv},g.title+' · Provrunda',g.task,b('phone','Svara på mobilen '+iconArrow,'go'))+room
 }else if(p==='result'){
   const correct=s.answer>=0&&g.options[s.answer]===g.answer
   const reveal=s.pick===1?(correct?'Miras snigel klarade sig hela vägen runt soffan!':'Snigeln blev '+g.options[s.answer].toLocaleLowerCase('sv')+' på vägen runt soffan!'):g.why
   html=nav('lobby','Till lobbyn')+feature({...g,title:correct?'Rätt!':'Rätt svar är '+g.answer.toLocaleLowerCase('sv')+'!'},g.title+' · Omgång '+s.round,reveal,b('lobby','Byt spel '+iconArrow,'go')+b('preview','Spela igen'))+room+'<div class="ribbon"><p>Alla fyra är kvar i samma rum.</p>'+b('end','Avsluta rummet','plain')+'</div>'
 }
 el.innerHTML=html+'<div class="ks-footer">'+ic('mouse-pointer-click')+'Lokal menyskiss · simulerat spelrum</div>'
 el.querySelectorAll('button').forEach(t=>t.classList.add('cursor-interaction'))
}
panels.forEach((el,i)=>{
 el.addEventListener('click',e=>{
   const target=e.target.closest('button[data-ks]')
   if(!target||!el.contains(target))return
   const id=target.dataset.ks,s=states[i]
   if(id.startsWith('game')){s.pick=+id.at(-1);s.page='detail'}
   else if(id==='lobby'){s.active=true;s.page='lobby'}
   else if(id==='create'){s.active=true;s.page='detail'}
   else if(id==='phone'){s.back=s.page;s.page='phone'}
   else if(id==='tv')s.page=s.back
   else if(id.startsWith('vote'))s.vote=+id.at(-1)
   else if(id.startsWith('answer')){s.answer=+id.at(-1);s.page='result';s.round++;s.vote=-1}
   else if(id==='end')states[i]=reset()
   else if(names.includes(id))s.page=id
   render(i)
   if(e.detail===0)el.querySelector(id.startsWith('vote')?'[data-ks="'+id+'"]':'button')?.focus({preventScroll:true})
 })
 render(i)
})
})()
