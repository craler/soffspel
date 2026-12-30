const TickGame = (() => {
  const durationMs=120000, penaltyMs=5000, retryMs=1000
  const random=n=>Math.floor(Math.random()*n)

  function start(n,now=Date.now()){
    if(!Number.isInteger(n)||n<2||n>8) throw Error('TICK! behöver 2–8 spelare')
    const order=Array.from({length:n},(_,i)=>i)
    for(let i=n-1;i>0;i--){
      const j=random(i+1)
      const swap=order[i]
      order[i]=order[j]
      order[j]=swap
    }
    const g={game:'tick',order,status:'playing',stage:0,deadline:now+durationMs,mistakes:0}
    deal(g)
    return g
  }

  function deal(g){
    // Flytta ledtråden ett steg längre runt samma bord för varje nytt lås.
    const {order}=g,n=order.length,distance=1+g.stage%(n-1)
    g.ready=[]
    g.seats=[]
    order.forEach((i,k)=>{
      g.seats[i]={
        target:order[(k+distance)%n],source:order[(k+n-distance)%n],
        clue:random(4),attempt:0,lastWrong:null,retryAt:0
      }
    })
  }

  function expire(g,now=Date.now()){
    if(g.status!=='playing'||now<g.deadline) return false
    g.status='lost'
    g.remainingMs=0
    return true
  }

  // Bara ett nytt lås eller slutresultat byter version för hela rummet.
  // Varje mobil har dessutom en egen räknare så en miss bara kostar en gång.
  function answer(g,i,value,now=Date.now()){
    if(expire(g,now)) return true
    const seat=g.seats[i]
    if(g.status!=='playing'||!Number.isInteger(i)||!seat) throw Error('Ogiltigt val')
    const {choice,attempt}=value??{}
    if(!Number.isInteger(choice)||choice<0||choice>3) throw Error('Välj en av de fyra bilderna')
    if(g.ready.includes(i)||attempt!==seat.attempt) throw Error('Försöket gäller inte längre')
    if(now<seat.retryAt) throw Error('Vänta lite innan du provar igen')
    if(choice!==g.seats[seat.source].clue){
      seat.attempt++
      seat.lastWrong=choice
      seat.retryAt=now+retryMs
      g.mistakes++
      g.deadline-=penaltyMs
      return expire(g,now)
    }
    g.ready.push(i)
    if(g.ready.length<g.seats.length) return false
    if(g.stage===2){
      g.status='won'
      g.remainingMs=g.deadline-now
    }else{
      g.stage++
      deal(g)
    }
    return true
  }

  function view(g,i,now=Date.now()){
    expire(g,now)
    const {status,stage,mistakes}=g
    const state={status,stage,remainingMs:g.remainingMs??(g.deadline-now),ready:g.ready.slice(),mistakes}
    if(status!=='playing'||!Number.isInteger(i)||!g.seats[i]) return state
    const {clue,target,source,attempt,lastWrong,retryAt}=g.seats[i]
    return {...state,clue,target,source,attempt,lastWrong,retryMs:Math.max(0,retryAt-now)}
  }

  return {start,answer,expire,view}
})()
if(typeof module!=='undefined') module.exports=TickGame
