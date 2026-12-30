const Relay = (() => {
  const subjects = ['En drake','En katt','En banan','En haj','En prinsessa','En ninja','En robot','En snigel','En pingvin','En ost','En ko','En potatis','En bläckfisk','Ett spöke','En kaktus','En tårta','En krokodil','En korv','En enhörning','En groda']
  const actions = ['i badkaret','på månen','med solglasögon','på skateboard','som äter pizza','med en ballong','på skidor','som spelar trummor','i en raket','med mustasch','som fiskar','på en trampolin','med en krona','på en cykel','i en luftballong','som lyfter vikter']
  const pick = arr => arr[Math.floor(Math.random()*arr.length)]
  function start(n) {
    const pool = [...subjects]
    const chains = Array.from({length:n}, () => {
      const subject = pick(pool)
      pool.splice(pool.indexOf(subject),1)
      return [{text:subject+' '+pick(actions)}]
    })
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
