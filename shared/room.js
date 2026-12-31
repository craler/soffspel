const game=require('../games/ritstafetten/game.js')
const TickGame=require('../games/tick/game.js')
const KlurGame=require('../games/klurklubben/game.js')
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('')
const onlineMs=15000
class Room {
  host=token()
  closed=false
  players=[]
  usedIds=new Set()
  version=0
  lobbyVersion=0
  constructor(now=Date.now){
    this.now=now
    this.used=now()
  }
  join(name,joinId){
    if(this.closed) throw Error('Rummet finns inte kvar')
    name=typeof name==='string'?name.normalize().trim().slice(0,16).trimEnd():''
    if(joinId!==undefined){
      if(typeof joinId!=='string'||!/^[0-9a-f]{32}$/i.test(joinId)) throw Error('Ogiltigt anslutnings-ID')
      joinId=joinId.toLowerCase()
      // Ett tappat svar får hämtas igen, men en borttagen plats får aldrig återskapas.
      if(this.usedIds.has(joinId)){
        const player=this.players.find(p=>p.joinId===joinId)
        if(!player) throw Error('Platsen finns inte kvar')
        if(player.name!==name) throw Error('Anslutningen har redan ett namn')
        this.used=player.seen=this.now()
        return player.key
      }
    }
    if(this.g||this.players.length>=8) throw Error('Spelet är igång eller rummet är fullt')
    if(!name||this.players.some(p=>p.name.toLowerCase()===name.toLowerCase())) throw Error('Välj ett annat namn')
    const key=token()
    let avatar=0
    while(this.players.some(p=>p.avatar===avatar)) avatar++
    this.used=this.now()
    this.players.push({name,key,avatar,joinId,seen:this.used})
    if(joinId) this.usedIds.add(joinId)
    this.version++
    return key
  }
  act({key,op,version,value}){
    if(this.closed) throw Error('Rummet finns inte kvar')
    const host=key===this.host,i=this.players.findIndex(p=>p.key===key)
    if(!host&&i<0) throw Error('Platsen finns inte kvar')
    this.used=this.now()
    if(!host) this.players[i].seen=this.used
    const g=this.g,n=this.players.length
    if(op!=='poll'){
      // Den egna nyckeln följer platsen även när andra lämnar eller ansluter.
      if(op==='leave'&&!host&&!g&&Number.isSafeInteger(version)&&version>=this.lobbyVersion&&version<=this.version){
        this.players.splice(i,1)
        this.version++
        return {left:true}
      }
      if(version!==this.version) throw Error('Omgången har ändrats')
      if(host&&op==='close'){
        this.closed=true
        this.host=null
        this.g=null
        this.players=[]
        this.usedIds.clear()
        return {closed:true}
      }
      if(host&&op==='start'&&!g&&(value==='tick'||value?.game==='tick')){
        if(value.mode!==undefined&&value.mode!=='live') throw Error('Okänt spelläge')
        if(value!=='tick'&&value.level===undefined&&!value.mode) throw Error('Välj nivå 1–5')
        this.g=TickGame.start(n,this.used,this.previousTick,value.level,value.mode)
        this.previousTick=TickGame.history(this.g,this.previousTick)
      }
      else if(host&&op==='start'&&!g&&value?.game==='klur') {
        this.g=KlurGame.start(n,this.used,value,this.previousKlur)
      }
      else if(host&&op==='start'&&!g&&value===undefined&&n>=3){
        this.g=game.start(n,this.relayDeck)
        this.relayDeck=this.g.deck
      }
      else if(host&&op==='remove'&&!g&&Number.isInteger(value)&&this.players[value]) this.players.splice(value,1)
      else if(host&&op==='reset'){
        this.g=null
        this.lobbyVersion=this.version+1
      } else if(g?.game==='klur'){
        if(!KlurGame.expire(g,this.used) && !KlurGame.act(g,i,op,value,this.used)) return this.view(i)
      } else if(g?.game==='tick'){
        // Spelarna kan be att få se serienumret utan att lämna soffan.
        // Varje mobil kan vända en gång per relevant gåta. Värden behåller fri rotation.
        if(!host&&op==='inspect'&&TickGame.canInspect(g)){
          if(TickGame.expire(g,this.used)) this.version++
          else {
            g.inspections??=[]
            if(!g.inspections.includes(i)) g.inspections.push(i)
          }
          return this.view(i)
        }
        if(host||op!=='tick') throw Error('Ogiltigt val')
        if(!TickGame.answer(g,i,value,this.used)) return this.view(i)
      } else if(g&&g.step<g.turns){
        if(!host&&op==='send'){
          game.send(g,i,value)
          if(g.ready.length) return this.view(i)
        } else if(host&&op==='skip'){
          const missing=this.players.map((_,j)=>j).filter(j=>!g.ready.includes(j))
          for(const j of missing) game.send(g,j,null,true)
        } else throw Error('Ogiltigt val')
      } else if(!host&&g&&op==='react'){
        if(!Number.isInteger(value)||value<0||value>2) throw Error('Välj en stämpel')
        // Ett omsänt tryck är ofarligt. En stämpel påverkar aldrig bildspelets version.
        g.reactions??=Array(n).fill(null)
        if(g.reactions[i]===null) g.reactions[i]=value
        return this.view(i)
      } else if(host&&g&&op==='revealChain'){
        const remaining=g.turns-game.reveal(g).stage
        if(!remaining) throw Error('Ogiltigt val')
        g.page+=remaining
      } else if(host&&g&&op==='next'&&!game.reveal(g).last) g.page++
      else if(host&&g&&op==='prev'&&g.page) g.page--
      else throw Error('Ogiltigt val')
      if(this.g?.game==='klur' && this.g.phase==='question'){
        const id=this.g.deck[this.g.index].id
        this.previousKlur=[...(this.previousKlur||[]).filter(old=>old!==id),id]
      }
      if(g?.reactions) delete g.reactions
      this.version++
    }
    return this.view(i)
  }
  view(i){
    const g=this.g,now=this.now()
    if(g?.game==='tick'&&TickGame.expire(g,now)) this.version++
    if(g?.game==='klur'&&KlurGame.expire(g,now)) this.version++
    const state={version:this.version,i,names:this.players.map(p=>p.name),
      avatars:this.players.map(p=>p.avatar),online:this.players.map(p=>now-p.seen<onlineMs)}
    if(!g) return state
    if(g.game==='klur') return {...state,klur:KlurGame.view(g,i,now)}
    if(g.game==='tick'){
      const tick=TickGame.view(g,i,now)
      if(g.inspections&&TickGame.canInspect(tick)){
        if(i<0) tick.inspections=g.inspections.length
        else if(g.inspections.includes(i)) tick.inspected=true
      }
      return {...state,tick}
    }
    if(g.step===g.turns){
      const show=game.reveal(g)
      if(i<0){
        const reactions=[0,0,0]
        for(const value of g.reactions||[]) if(value!==null) reactions[value]++
        return {...state,show,reactions}
      }
      return {...state,show:true,galleryIndex:show.index,galleryStep:show.stage,reaction:g.reactions?.[i]??null}
    }
    return {...state,step:g.step,turns:g.turns,ready:g.ready.slice(),
      task:i>=0&&!g.ready.includes(i)?game.task(g,i):null}
  }
}
module.exports=Room
