// Ridån mellan spelen och konfettin som spelen delar. Ren dekor: värden avgör
// fortfarande allt, och inget svar skickas eller väntar på en animation.
const Scene=(()=>{
  const names={relay:'Ritstafetten',tick:'TICK!',klur:'Klurklubben',bluff:'Bluffbyrån'}
  const coverMs=340, holdMs=520, leaveMs=420
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  const game=s=>s.bluff?'bluff':s.klur?'klur':s.tick?'tick':s.lobby?.game||'relay'
  const key=s=>game(s)+(s.lobby?'/lobby':'/spel')
  let current, held, curtain, timers=[]
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms))

  function clear(){
    timers.forEach(clearTimeout)
    timers=[]
    curtain?.remove()
    curtain=held=null
  }
  // Rummet stängdes eller sidan byttes. Nästa vy ska visas direkt.
  function reset(){ clear(); current=undefined }

  function lift(){
    if(!curtain) return
    curtain.dataset.step='leave'
    later(clear,leaveMs)
  }
  function open(s,from){
    const id=game(s), phone=s.i>=0
    const riders=phone?[s.avatars[s.i]]:s.avatars
    clear()
    curtain=document.createElement('div')
    curtain.className='scene'
    curtain.dataset.game=id
    curtain.dataset.step='cover'
    curtain.setAttribute('aria-hidden','true')
    curtain.style.setProperty('--riders',Math.max(2,riders.length))
    curtain.innerHTML='<i></i><div class="scene-ride"><p>'+names[id]+'</p><small>'+
      (!s.lobby?'Nu kör vi!':from===id+'/spel'?'Tillbaka i soffan!':'Samma soffa, nytt spel')+'</small><div class="scene-sofa">'+Art.couch.back+'<div class="scene-riders">'+
      riders.map((a,i)=>'<span style="--n:'+i+'">'+Art.avatar(a)+'</span>').join('')+'</div>'+Art.couch.front+'</div></div>'
    document.body.append(curtain)
    if(!phone) globalThis.SoffSound?.effect('scene')
  }

  // Kör draw direkt, eller under ridån när rummet går till ett annat spel.
  // Kommer nya lägen medan ridån stängs visas bara det senaste.
  function change(s,draw){
    const next=key(s), from=current
    current=next
    if(held){ held=draw; return }
    if(!from||from===next||document.hidden||calm()){ draw(); return }
    open(s,from)
    held=draw
    later(()=>{
      const show=held
      held=null
      curtain.dataset.step='hold'
      curtain.onclick=()=>{ timers.forEach(clearTimeout); lift() }
      later(lift,holdMs)
      show()
    },coverMs)
  }

  // Antalet följer hur många som lyckades. Läget är förutbestämt så att
  // bitarna fyller skärmen jämnt även när de är få.
  function confetti(n,colors,kind='burst'){
    if(calm()||document.hidden) return
    document.querySelector('.scene-confetti')?.remove()
    const box=document.createElement('div')
    box.className='scene-confetti '+kind
    box.setAttribute('aria-hidden','true')
    let out=''
    for(let i=0;i<n;i++){
      const side=i%2?1:-1, rain=kind==='rain'
      const x=rain?i*37%100:side>0?-1:101
      out+='<i style="left:'+x+'%;--x:'+(rain?side*(i%11):side*(9+i*31%52))+'vw;--y:-'+(22+i*23%50)+'svh;--wait:'+
        ((i*53+i*i*13)%(rain?1100:330))+'ms;--spin:'+side*(200+i*83%600)+'deg;color:'+colors[i%colors.length]+'"></i>'
    }
    box.innerHTML=out
    document.body.append(box)
    setTimeout(()=>box.remove(),3600)
  }
  return {change,reset,confetti,calm}
})()
