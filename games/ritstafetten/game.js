const Relay = (() => {
  // Alla figurer kan paras med alla motiv. Dra ur båda högarna utan återläggning.
  const subjects = [
    'En drake','En haj','En robot','En snigel','Ett spöke','En krokodil',
    'En bläckfisk','En prinsessa','En enhörning','En ninja','En pingvin','En groda',
    'En banan','En ost','En potatis','En kaktus','En tårta','En korv',
    'En häxa','En vampyr','En pirat','En sjöjungfru','En snögubbe','En tomte',
    'En giraff','En hund','En katt','En ko','En mus','En spindel',
    'En dinosaurie','En kanin','En elefant','En uggla','En val','En fjäril',
    'En morot','En glass','En svamp','Ett ägg','En tand','En anka'
  ]
  const actions = [
    'i badkaret','på månen','med solglasögon','på skateboard','som äter pizza','med en ballong',
    'på skidor','som spelar trummor','i en raket','med mustasch','som fiskar','på en studsmatta',
    'med en krona','på en cykel','i en luftballong','som lyfter vikter','i en tekopp','på en gunga',
    'med en halsduk','som spelar gitarr','i en kundvagn','med en trollstav','på en surfbräda','i ett tält',
    'som blåser bubblor','i en segelbåt','under ett paraply','med en rosett','som steker ägg','i en stövel',
    'med en kamera','på ett moln','som jonglerar','i en fallskärm','med en napp','i en julgran',
    'som spottar eld','i en hängmatta','som flyger drake','på en motorcykel','med en ryggsäck','i en kastrull'
  ]
  const draw = pile => pile.splice(Math.floor(Math.random()*pile.length),1)[0]
  function start(n) {
    const figures = [...subjects], scenes = [...actions]
    const chains = Array.from({length:n}, () => [{text:draw(figures)+' '+draw(scenes)}])
    return {chains,step:0,turns:n===1?3:n,ready:[],page:0}
  }
  function chain(g,i) {
    const n=g.chains.length
    return g.chains[(i+n-g.step%n)%n]
  }
  function task(g,i) {
    // Ett uteblivet svar får en egen plats i visningen. Nästa spelare tar
    // över uppgiften från det senaste bidraget i just den här kedjan.
    const item=chain(g,i).slice(0,g.step+1).findLast(entry=>!entry.skip)
    return {draw:!item.image,item}
  }
  function send(g,i,value,skip=false) {
    if(g.ready.includes(i)||g.step>=g.turns) throw Error('Redan skickat')
    const entry={i}
    if(skip) entry.skip=true
    else if(task(g,i).draw) {
      if(typeof value!=='string'||value.length>400000||!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(value)) throw Error('Rita något först')
      entry.image=value
    } else {
      entry.text=typeof value==='string'?value.trim().slice(0,60):''
      if(!entry.text) throw Error('Skriv en gissning')
    }
    chain(g,i).push(entry)
    g.ready.push(i)
    if(g.ready.length===g.chains.length){g.step++;g.ready=[]}
  }
  function reveal(g) {
    const index=Math.floor(g.page/(g.turns+1)), stage=g.page%(g.turns+1)
    return {index,stage,items:g.chains[index].slice(0,stage+1),last:g.page===(g.turns+1)*g.chains.length-1}
  }
  return {start,task,send,reveal}
})()
if(typeof module!=='undefined') module.exports=Relay
