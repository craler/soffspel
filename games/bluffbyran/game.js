// Värden behåller facit, upphovspersoner och röster tills sista rösten är lagd.
// Bara serialiserbara värden sparas i rummet, så en omladdning inte ändrar korten.
const BluffGame=((bank)=>{
  const defaults={game:'bluff',count:5,seconds:0}
  const limit=40
  const byId=new Map(bank.cards.map(q=>[q.id,q]))
  const random=list=>list[Math.floor(Math.random()*list.length)]
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const k=Math.floor(Math.random()*(i+1))
      ;[list[i],list[k]]=[list[k],list[i]]
    }
    return list
  }
  function settings({count,seconds}){
    if(![3,5,8].includes(count)||![0,60,90].includes(seconds)) throw Error('Ogiltiga spelval')
    return {game:'bluff',count,seconds}
  }
  const voteTime=seconds=>seconds?seconds/2:0
  // Samma normalisering för spelarnas svar, byråns alternativ och godtagna
  // varianter av facit. Visa ändå texten med å, ä, ö och spelarens stavning.
  const key=s=>s.toLocaleLowerCase('sv-SE').normalize('NFKC').trim()
    .replace(/^@$/,'snabela')
    .replace(/^(en|ett|den|det|att)\s+/,'').replace(/[^\p{L}\p{N}]+/gu,'')
  function clean(value){
    if(typeof value!=='string'||value.length>limit) throw Error('Högst '+limit+' tecken')
    const s=value.normalize().replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim().replace(/[.!?…]+$/u,'').trim()
    if(!key(s)) throw Error('Skriv en bluff med bokstäver eller siffror')
    return s.charAt(0).toLocaleUpperCase('sv-SE')+s.slice(1)
  }

  // Blanda en fråga per ämne åt gången. En avbruten omgång förbrukar bara
  // de frågor som faktiskt har visats. Undvik även nyss spelade vid varvbyte.
  function draw(g){
    const all=bank.cards, size=all.length, log=g.history
    const used=new Set(log.slice(log.length-log.length%size))
    const recent=new Set(log.slice(-16))
    const last=byId.get(log.at(-1))?.group
    const groups=bank.groups.map((_,j)=>all.filter(q=>q.group===j&&!used.has(q.id)))
    const largest=Math.max(...groups.map(a=>a.length))
    const full=groups.filter(a=>a.length===largest)
    const fresh=full.filter(a=>!g.groups.includes(a[0].group))
    const pool=fresh.length?fresh:full
    const different=pool.filter(a=>a[0].group!==last)
    const available=random(different.length?different:pool)
    const older=available.filter(q=>!recent.has(q.id))
    const q=random(older.length?older:available)
    log.push(q.id)
    if(log.length===2*size) log.splice(0,size)
    g.groups.push(q.group)
    return q
  }
  function open(g,now){
    const q=draw(g)
    g.id=q.id
    g.phase='write'
    g.until=g.seconds?now+g.seconds*1000:0
    // Ett förslag från varje rad, olika kort även för åtta spelare.
    const rows=q.lies.map(row=>shuffle([...row]))
    g.hands=g.modes.map(()=>shuffle(rows.map(row=>row.pop())))
    g.ideas=g.modes.map(m=>m==='cards')
    g.written=g.scores.map(()=>null)
    g.votes=g.scores.map(()=>null)
    delete g.ballot
    delete g.bonus
    delete g.revealed
    delete g.hits
  }
  function start(n,now,config,history=[],modes=[]){
    if(!Number.isInteger(n)||n<3||n>8) throw Error('Bluffbyrån behöver 3–8 spelare')
    const g={...settings(config),index:0,history:history.filter(id=>byId.has(id)),groups:[],
      scores:Array(n).fill(0),modes:Array.from({length:n},(_,i)=>modes[i]==='cards'?'cards':'write')}
    open(g,now)
    return g
  }
  function vote(g,now){
    const q=byId.get(g.id), truth=new Set([q.answer,...q.aliases].map(key))
    const cards=new Map()
    g.hits=g.written.map((text,i)=>{
      if(text===null) return false
      const k=key(text)
      if(truth.has(k)) return true
      if(!cards.has(k)) cards.set(k,{text,authors:[]})
      cards.get(k).authors.push(i)
      return false
    })
    // Om flera skrev samma sak eller tiden tog slut finns alltid minst
    // tre olika bluffar. Inga oanvända förslag från en mobil får läcka.
    if(cards.size<3){
      const privateKeys=new Set(g.hands.flat().map(key))
      for(const text of shuffle(q.lies.flat())){
        const k=key(text)
        if(!privateKeys.has(k)&&!cards.has(k)) cards.set(k,{text,authors:[]})
        if(cards.size===3) break
      }
    }
    const yes={text:q.answer,authors:[]}
    g.ballot=shuffle([...cards.values(),yes])
    g.answer=g.ballot.indexOf(yes)
    // Den som råkade skriva facit har redan hittat sanningen.
    g.hits.forEach((hit,i)=>{ if(hit) g.votes[i]=g.answer })
    g.phase='vote'
    g.until=g.seconds?now+voteTime(g.seconds)*1000:0
    delete g.hands
    if(!g.votes.includes(null)) reveal(g,now)
  }
  function reveal(g,now){
    g.phase='reveal'
    g.revealed=now
    g.until=0
    g.bonus=g.votes.map(v=>v===g.answer?2:0)
    for(const [j,card] of g.ballot.entries()){
      const count=g.votes.filter(v=>v===j).length
      for(const i of card.authors) g.bonus[i]+=count
      if(card.authors.length && count>(g.best?.count||0)){
        g.best={count,authors:card.authors.slice(),text:card.text,question:byId.get(g.id).question}
      }
    }
    g.scores=g.scores.map((v,i)=>v+g.bonus[i])
  }
  function expire(g,now){
    if(!g.until||now<g.until) return false
    if(g.phase==='write') vote(g,now)
    else reveal(g,now)
    return true
  }
  // Ett enskilt svar påverkar inte de andra spelarnas version. Bara ett
  // verkligt fasbyte gör gamla formulär och försenade meddelanden ogiltiga.
  function act(g,i,op,value,now){
    if(i===-1){
      if(op==='bluffClose' && ['write','vote'].includes(g.phase)){
        if(g.phase==='write') vote(g,now)
        else reveal(g,now)
        return true
      }
      if(op==='bluffNext' && g.phase==='reveal'){
        if(g.index+1===g.count) g.phase='final'
        else { g.index++; open(g,now) }
        return true
      }
    }else if(Number.isInteger(i)&&i>=0&&i<g.scores.length){
      if(g.phase==='write' && g.written[i]===null){
        if(op==='bluffHelp'){
          g.ideas[i]=true
          return false
        }
        if(op==='bluffWrite'){
          if(g.ideas[i]){
            if(!Number.isInteger(value)||value<0||value>=3) throw Error('Välj en av dina tre bluffar')
            g.written[i]=g.hands[i][value]
          }else g.written[i]=clean(value)
          if(g.written.includes(null)) return false
          vote(g,now)
          return true
        }
      }
      if(g.phase==='vote' && g.votes[i]===null && op==='bluffVote'){
        if(!Number.isInteger(value)||!g.ballot[value]) throw Error('Välj ett svar')
        if(g.ballot[value].authors.includes(i)) throw Error('Du kan inte rösta på din egen bluff')
        g.votes[i]=value
        if(g.votes.includes(null)) return false
        reveal(g,now)
        return true
      }
    }
    throw Error('Det valet är stängt')
  }
  function view(g,i,now){
    const {phase,index,count}=g
    const v={phase,index,count,scores:g.scores.slice()}
    if(phase==='final'){
      if(g.best) v.best={...g.best,authors:g.best.authors.slice()}
      return v
    }
    const q=byId.get(g.id)
    v.group=q.group
    v.question=q.question
    if(phase==='write') v.hint=q.hint
    if(g.until) v.remaining=Math.max(0,g.until-now)
    if(phase==='write'||phase==='vote'){
      const input=phase==='write'?g.written:g.votes
      v.sent=input.filter(a=>a!==null).length
      if(i<0) v.ready=input.map(a=>a!==null)
      else if(phase==='write'){
        v.written=g.written[i]
        if(v.written===null && g.ideas[i]) v.choices=g.hands[i].slice()
      }else{
        v.own=g.ballot.findIndex(c=>c.authors.includes(i))
        v.hit=g.hits[i]
        v.pick=g.votes[i]
      }
    }
    if(phase==='vote'||phase==='reveal') v.answers=g.ballot.map(c=>c.text)
    if(phase==='reveal'){
      v.elapsed=Math.max(0,now-g.revealed)
      v.answer=g.answer
      v.authors=g.ballot.map(c=>c.authors.slice())
      v.votes=g.votes.slice()
      v.hits=g.hits.slice()
      v.bonus=g.bonus.slice()
      v.more=q.more
      v.source=q.source
      v.link=q.link
    }
    return v
  }
  return {defaults,settings,start,act,view,expire,limit,voteTime,key}
})(typeof module==='undefined'?BluffFacts:require('./facts.js'))
if(typeof module!=='undefined') module.exports=BluffGame
