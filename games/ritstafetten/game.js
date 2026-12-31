const Relay = (() => {
  // Ett plustecken markerar en möjlig bildrebus. Startkort och galleri
  // visar alltid hela ordet. Gissningar får vara fria som tidigare.
  const cards = `
    Sko+horn Sol+ros Tand+borste Snö+gubbe Smör+gås Fot+boll Måne Regn+båge
    Flod+häst Jord+gubbe Hals+duk Glas+ögon Bok+hylla Hund+koja Fisk+pinne Stjärna
    Bläck+fisk Is+björn Sjö+häst Guld+fisk Eld+fluga Häst+sko Fågel+bo Katt+lucka
    Haj+fena Fågel+holk Damm+råtta Sjö+stjärna Mus+matta Orm+bunke Snö+uggla Sten+bock
    Mask+ros Vatten+fall Gräs+matta Sol+fjäder Regn+moln Snö+boll Is+bit Träd+koja
    Regn+jacka Sol+hatt Gummi+stövel Snö+lykta Sand+slott Is+glass Vatten+melon Sol+stol

    Hand+väska Hals+band Arm+band Rygg+säck Natt+linne Sol+glasögon Blixt+lås Ögon+lapp
    Tand+kräm Hand+duk Hår+borste Bad+kar Bad+mössa Tvätt+maskin Gås+penna Hår+band
    Säng+lampa Tak+lampa Klocktorn Brev+låda Nyckel+ring Glas+burk Bok+märke Trä+hus
    Spargris Guld+ring Skatt+kista Pussel+bit Troll+stav Tand+fé Sov+säck Mat+bord
    Jul+gran Jul+tomte Jul+klapp Skum+tomte Peppar+kaka Pappersbåt Socker+bit Vatten+kanna
    Bad+boll Gummi+anka Fot+spår Godis+påse Sand+låda Gunghäst Sten+hus Dock+hus

    Kött+bulle Korv+bröd Glass+pinne Kanel+bulle Hallon+saft Smör+kniv Choklad+boll Fisk+soppa
    Te+kopp Te+påse Kaffe+kopp Glass+bil Mjölk+glas Päron+träd Ägg+kopp Majs+kolv
    Hus+bil Hus+vagn Polis+bil Brand+bil Last+bil Motor+cykel Snö+plog Bil+nyckel
    Cykel+hjälm Cykel+lås Segel+båt Motor+båt Luft+ballong Spår+vagn Rymd+skepp Flyg+plan
    Boll+hav Pingis+rack Basket+boll Tennis+boll Mål+vakt Hockey+puck Pingvin Skateboard
    Träd+topp Skidbacke Bad+ring Pulka Surfbräda Hopp+rep Fall+skärm Pil+båge

    Bok+mask Nyckel+piga Häst+svans Skal+bagge Blå+val Sjö+ko Nalle+björn Får+ull
    Is+berg Löv+hög Fågel+bad Vatten+kran Sten+mur Djur+park Ren+horn Sand+papper
    Apelsin+juice Kokos+nöt Ost+macka Fisk+ben Lök+ring Mat+låda Popcorn Blå+bär
    Drag+spel Skinn+jacka Fot+bad Sten+bro Hus+tak Stol+ben Is+hockey Glas+kula

    Kaktus Hjärta Krona Robot Banan Tårta Gitarr Paraply
    Kanin Fjäril Uggla Haj Groda Elefant Papegoja Giraff
    Katt Hund Snigel Spindel Krokodil Enhörning Dinosaurie Delfin
    Spöke Pirat Häxa Drake Raket Slott Troll Clown
    Morot Glass Citron Pizza Svamp Körsbär Ananas Pannkaka
    Ankare Stege Kamera Trumma Nyckel Ficklampa Fönster Sax
    Cykel Ballong Helikopter Ubåt Traktor Ambulans Kompass Klocka
    Strumpa Skjorta Stövel Kjol Mössa Vante Hatt Keps
  `.trim().split(/\s+/).map(s=>s.split('+'))
  const words = cards.map(parts=>parts.join(''))
  const hints = new Map(cards.filter(parts=>parts.length===2).map(parts=>[parts.join(''),parts.join(' + ')]))
  const parts = word=>hints.get(word)

  const packs={mixed:'Blandat',short:'Korta ord',rebus:'Bildrebus'}
  const clocks=[0,30,60,90]
  const indices=words.map((_,j)=>j)
  function settings({pack='mixed',seconds=0}={}) {
    if(typeof pack!=='string'||!Object.hasOwn(packs,pack)||!clocks.includes(seconds)) throw Error('Ogiltiga spelval')
    return {game:'relay',pack,seconds}
  }
  function start(n,previous,options,now=Date.now()) {
    const {pack,seconds}=settings(options)
    const pool=indices.filter(j=>pack==='short'?words[j].length<=6:pack==='rebus'?hints.has(words[j]):true)
    // Alla i rummet får nya ord tills högen tar slut. Variera också
    // bilddelarna inom samma runda när det finns flera ord att välja på.
    const hand=[], roots=new Set()
    let left=previous?.left.slice()??indices.slice()
    for(let i=0;i<n;i++){
      // Fyll på bara den valda högen. Ord som nyss använts i en
      // annan kategori kommer också sist i kön.
      const fresh=j=>!hand.includes(j)&&!previous?.hand.includes(j)
      let available=pool.filter(j=>left.includes(j)&&fresh(j))
      if(!available.length){
        left.push(...pool.filter(j=>!left.includes(j)))
        available=pool.filter(fresh)
      }
      const distinct=available.filter(j=>cards[j].every(part=>!roots.has(part.toLowerCase())))
      const choices=distinct.length?distinct:available
      const pick=choices[Math.floor(Math.random()*choices.length)]
      left.splice(left.indexOf(pick),1)
      hand.push(pick)
      for(const part of cards[pick]) roots.add(part.toLowerCase())
    }
    const chains=hand.map(j=>[{text:words[j]}])
    const g={chains,deck:{left,hand},step:0,turns:n===1?3:n,ready:[],page:0}
    if(seconds) Object.assign(g,{seconds,deadline:now+seconds*1000})
    return g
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
  function send(g,i,value,skip=false,now=Date.now()) {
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
    if(g.ready.length===g.chains.length){
      g.step++
      g.ready=[]
      if(g.seconds&&g.step<g.turns) g.deadline=now+g.seconds*1000
      else delete g.deadline
    }
  }
  function skip(g,now) {
    const missing=g.chains.map((_,j)=>j).filter(j=>!g.ready.includes(j))
    for(const j of missing) send(g,j,null,true,now)
  }
  // Mobilen skickar på noll. Ge redan skickade svar tid att nå värden.
  const grace=2000
  function expire(g,now) {
    if(!g.deadline||now<g.deadline+grace) return false
    skip(g,now)
    return true
  }
  function phase(g) {
    const count=g.chains.reduce((draw,_,i)=>draw+Number(task(g,i).draw),0)
    return count===g.chains.length?'draw':count?'both':'guess'
  }
  function reveal(g) {
    const index=Math.floor(g.page/(g.turns+1)), stage=g.page%(g.turns+1)
    return {index,stage,items:g.chains[index].slice(0,stage+1),last:g.page===(g.turns+1)*g.chains.length-1}
  }
  return {start,task,send,reveal,parts,packs,clocks,settings,skip,expire,phase,grace}
})()
if(typeof module!=='undefined') module.exports=Relay
