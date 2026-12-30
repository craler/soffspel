const TickGame = (() => {
  const durationMs=120000, penaltyMs=5000, retryMs=1000
  const random=n=>Math.floor(Math.random()*n)
  const marks=['Blixt','Dödskalle','Låga','Timglas']
  const pairs=Object.freeze(['01','13','23','02','03','12'])
  const first='Vilken bomb smäller först?',last='Vilken bomb smäller sist?'
  const timeQuestion=seconds=>'Vilken bomb visar 00:'+String(seconds).padStart(2,'0')+'?'
  const radar=['blixten','dödskallen','lågan','timglaset'].map(mark=>'Var är bomben med '+mark+'?')
  const same='Vilka två bomber har samma märke?'
  const double=['en blixt','en dödskalle','en låga','ett timglas'].map(mark=>'Vilka två bomber har '+mark+'?')

  function solve(stage,question,clue){
    if(!Array.isArray(clue)||clue.length!==4) return -1
    if(stage===0){
      if(question===first) return clue.indexOf(Math.min(...clue))
      if(question===last) return clue.indexOf(Math.max(...clue))
      return clue.findIndex(seconds=>timeQuestion(seconds)===question)
    }
    if(stage===1) return clue.indexOf(marks[radar.indexOf(question)])
    if(stage===2) return pairs.findIndex(([a,b])=>clue[a]===clue[b]&&
      (question===same||question===double[marks.indexOf(clue[a])]))
    return -1
  }

  function shuffle(items){
    const order=items.slice()
    for(let i=order.length-1;i>0;i--){
      const j=random(i+1)
      const swap=order[i]
      order[i]=order[j]
      order[j]=swap
    }
    return order
  }

  function permutations(items){
    if(items.length===1) return [items]
    return items.flatMap(item=>permutations(items.filter(x=>x!==item)).map(rest=>[item,...rest]))
  }
  const layouts=permutations(marks)

  function start(n,now=Date.now()){
    if(!Number.isInteger(n)||n<2||n>8) throw Error('TICK! behöver 2–8 spelare')
    const order=shuffle(Array.from({length:n},(_,i)=>i))
    const g={game:'tick',order,status:'playing',stage:0,deadline:now+durationMs,mistakes:0}
    deal(g)
    return g
  }

  function deal(g){
    // Flytta ledtråden ett steg längre runt samma bord för varje nytt lås.
    const {order,stage}=g,n=order.length,distance=1+stage%(n-1)
    const deck=stage===0?shuffle(Array.from({length:55},(_,i)=>i+5)):shuffle(layouts)
    const questions=shuffle(stage===0?[first,last,null]:stage===1?radar:[same,null])
    g.ready=[]
    g.seats=[]
    order.forEach((i,k)=>{
      g.seats[i]={
        target:order[(k+distance)%n],source:order[(k+n-distance)%n],
        attempt:0,lastWrong:null,retryAt:0
      }
    })
    // Bilden och den tillhörande frågan hamnar alltid hos olika spelare.
    g.seats.forEach((seat,i)=>{
      const target=g.seats[seat.target]
      const question=questions[i%questions.length]
      if(stage===0){
        seat.clue=deck.slice(i*4,i*4+4)
        target.question=question||timeQuestion(seat.clue[random(4)])
      }else if(stage===1){
        seat.clue=deck[i].slice()
        target.question=question
      }else{
        const [repeated,b,c]=deck[i],singles=[b,c]
        const pair=pairs[random(pairs.length)]
        seat.clue=Array.from({length:4},(_,j)=>pair.includes(String(j))?repeated:singles.shift())
        target.question=question||double[marks.indexOf(repeated)]
      }
    })
  }

  function expire(g,now=Date.now()){
    if(g.status!=='playing') return false
    if(now>=g.deadline){
      g.status='lost'
      g.remainingMs=0
      return true
    }
    // Äldre sparade rum hade en enda siffra per bild. Ge det aktuella
    // låset nya uppgifter och ny version så sena svar inte kan räknas.
    if(typeof g.seats[0].clue==='number'){
      deal(g)
      return true
    }
    return false
  }

  // Bara ett nytt lås eller slutresultat byter version för hela rummet.
  // Varje mobil har dessutom en egen räknare så en miss bara kostar en gång.
  function answer(g,i,value,now=Date.now()){
    if(expire(g,now)) return true
    const seat=g.seats[i]
    if(g.status!=='playing'||!Number.isInteger(i)||!seat) throw Error('Ogiltigt val')
    const {choice,attempt}=value??{}
    const choices=g.stage===2?pairs.length:4
    if(!Number.isInteger(choice)||choice<0||choice>=choices) throw Error('Ogiltigt val')
    if(g.ready.includes(i)||attempt!==seat.attempt) throw Error('Försöket gäller inte längre')
    if(now<seat.retryAt) throw Error('Vänta lite innan du provar igen')
    if(choice!==solve(g.stage,seat.question,g.seats[seat.source].clue)){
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
    const {clue,question,target,source,attempt,lastWrong,retryAt}=g.seats[i]
    return {...state,clue:clue.slice(),question,target,source,attempt,lastWrong,retryMs:Math.max(0,retryAt-now)}
  }

  return {start,answer,expire,view,solve,pairs}
})()
if(typeof module!=='undefined') module.exports=TickGame
