// Värden väljer uppgiften, stänger frågan och räknar poängen.
// I rummet sparas bara id, variant och svar. Illustrationer byggs på respektive skärm.
const KlurGame=((bank)=>{
  const packs={mix:'Blandat',text:'Ord och logik',image:'Bildfrågor',puzzle:'Pussel',eyes:'Syn och minne'}
  const defaults={game:'klur',pack:'mix',level:3,count:5,seconds:40}
  const group=q=>q.interactive?'puzzle':q.change||q.optics?'eyes':q.picture||q.visual?'image':'text'
  const random=n=>Math.floor(Math.random()*n)
  function shuffle(list) {
    for(let i=list.length-1;i>0;i--){
      const k=random(i+1)
      ;[list[i],list[k]]=[list[k],list[i]]
    }
    return list
  }
  function deck(settings,history) {
    const {pack,level,count}=settings
    const age=new Map(history.map((id,i)=>[id,i]))
    const groups={}
    // Välj tidigare osedda frågor först, därefter de som ligger längst tillbaka.
    const pool=shuffle(bank.all.filter(q=>q.level===level))
      .sort((a,b)=>(age.get(a.id)??-1)-(age.get(b.id)??-1))
    for (const q of pool) (groups[group(q)]??=[]).push(q)
    const list=[]
    while(list.length<count){
      const kinds=pack==='mix'?shuffle(['text','puzzle','image','text','eyes']):[pack]
      for(const kind of kinds) list.push(groups[kind].shift())
    }
    return list.sort((a,b)=>a.stage-b.stage).map(q=>({id:q.id,variant:q.vary?random(12):0}))
  }
  const current=g=>g.deck[g.index]
  const question=g=>bank.get(current(g).id,current(g).variant)
  function open(g,now) {
    const q=question(g)
    g.phase='question'
    g.opens=now+(q.change?6000:0)
    g.until=g.opens+1000*g.seconds
    g.hint=false
    g.picks=g.scores.map(()=>null)
    g.edits=g.scores.map(()=>0)
    g.order=q.interactive?[]:q.numbered?[...q.a].sort():shuffle([...q.a])
  }
  function settings({level,pack,count,seconds}){
    if(![1,2,3].includes(level)||typeof pack!=='string'||!Object.hasOwn(packs,pack)||
       ![5,10].includes(count)||![25,40,60].includes(seconds)) throw Error('Ogiltiga spelval')
    return {game:'klur',level,pack,count,seconds}
  }
  function start(n,now,config,history=[]) {
    const {level,pack,seconds}=settings(config)
    if(!Number.isInteger(n)||n<1||n>8) throw Error('Välj 1–8 spelare')
    const g={game:'klur',level,pack,seconds,deck:deck(config,history),scores:Array(n).fill(0),index:0}
    open(g,now)
    return g
  }
  function accept(g,i,value,now) {
    if(g.phase!=='question'||now<g.opens||now>=g.until||i<0||i>=g.scores.length) throw Error('Frågan är stängd')
    const {pick,edit}=value||{}
    if(edit!==g.edits[i]) throw Error('Kontrollera ditt senaste svar')
    const q=question(g)
    if(q.interactive ? typeof pick!=='string'||pick.length>32||!q.valid(pick)
      : !Number.isInteger(pick)||pick<0||pick>=g.order.length) throw Error('Ogiltigt svar')
    g.picks[i]=pick
    g.edits[i]++
  }
  function reveal(g,now) {
    const q=question(g)
    g.phase='reveal'
    g.shown=now
    g.correct=g.picks.map((pick,i)=>{
      const right=pick!==null && (q.interactive?q.right(pick):g.order[pick]===q.a[0])
      if(right) g.scores[i]++
      return right
    })
  }
  function expire(g,now) {
    if(g.phase!=='question' || now<g.until) return false
    reveal(g,now)
    return true
  }
  // Ett tips ändrar inte frågans version. Svar som är på väg är fortfarande giltiga.
  function act(g,i,op,value,now,online) {
    if (i>=0 && op==='klur'){
      accept(g,i,value,now)
      return false
    }
    if(i<0 && op==='hint' && g.phase==='question' && now>=g.opens){
      g.hint=true
      return false
    }
    if(i<0 && op==='reveal' && g.phase==='question' && g.picks.every((p,j)=>p!==null||online?.[j]===false)){
      reveal(g,now)
      return true
    }
    if(i<0 && op==='next' && g.phase==='reveal'){
      if(g.index+1===g.deck.length) {
        g.phase='final'
        g.shown=now
      }
      else {
        g.index++
        open(g,now)
        delete g.correct
      }
      return true
    }
    throw Error('Ogiltigt val')
  }
  function view(g,i,now) {
    const phase=g.phase==='question' && now<g.opens?'study':g.phase
    const base={phase,index:g.index,total:g.deck.length,scores:g.scores.slice()}
    // Alla skärmar följer samma tid. En återansluten mobil hoppar rätt in i avslöjandet.
    if(phase==='final'||phase==='reveal') base.elapsed=Math.max(0,now-g.shown)
    if(phase==='final') return base
    const v={...base,...current(g),remaining:Math.max(0,(phase==='study'?g.opens:g.until)-now)}
    if(phase==='study') return v
    v.choices=g.order.slice()
    v.hint=g.hint
    if(i<0) v.ready=g.picks.map(x=>x!==null)
    else {v.pick=g.picks[i];v.edit=g.edits[i]}
    if(phase==='reveal') {
      const q=question(g)
      v.answer=q.interactive?null:g.order.indexOf(q.a[0])
      // Bara TV:n får veta vem som svarade vad.
      if (i<0) {
        v.correct=g.correct.slice()
        if(!q.interactive) v.picks=g.picks.slice()
      }
      else v.right=g.correct[i]
    }
    return v
  }
  return {start,act,view,expire,defaults,packs,settings}
})(typeof module==='undefined'?KlurBank:require('./bank.js'))
if(typeof module!=='undefined') module.exports=KlurGame
