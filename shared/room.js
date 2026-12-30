const game=require('../games/ritstafetten/game.js')
const {randomBytes}=require('node:crypto')
const token=()=>randomBytes(24).toString('hex')
class Room {
  host=token()
  players=[]
  version=0
  used=Date.now()
  join(name){
    if(this.g||this.players.length>=8) throw Error('Spelet är igång eller rummet är fullt')
    name=String(name||'').trim().slice(0,16)
    if(!name||this.players.some(p=>p.name.toLowerCase()===name.toLowerCase())) throw Error('Välj ett annat namn')
    const key=token()
    this.players.push({name,key})
    return key
  }
  act({key,op,version,value}){
    const host=key===this.host,i=this.players.findIndex(p=>p.key===key)
    if(!host&&i<0) throw Error('Platsen finns inte kvar')
    this.used=Date.now()
    const g=this.g,n=this.players.length
    if(op!=='poll'){
      if(version!==this.version) throw Error('Omgången har ändrats')
      if(host && op==='start'&&!g&&n>=3) this.g=game.start(n)
      else if(host&&op==='remove'&&!g&&Number.isInteger(value)&&this.players[value]) this.players.splice(value,1)
      else if(host&&op==='reset') this.g=null
      else if(g&&g.step<g.turns){
        if(!host&&op==='send'){
          game.send(g,i,value)
          if(g.ready.length) return this.view(i)
        } else if(host&&op==='skip'){
          const missing=this.players.map((_,j)=>j).filter(j=>!g.ready.includes(j))
          for(const j of missing) game.send(g,j,null,true)
        } else throw Error('Ogiltigt val')
      } else if(host&&g&&op==='next'&&!game.reveal(g).last) g.page++
      else if(host&&g&&op==='prev'&&g.page) g.page--
      else throw Error('Ogiltigt val')
      this.version++
    }
    return this.view(i)
  }
  view(i){
    const g=this.g
    const state={version:this.version,names:this.players.map(p=>p.name),i}
    if(!g) return state
    if(g.step===g.turns) return {...state,show:i<0?game.reveal(g):true}
    return {...state,step:g.step,turns:g.turns,ready:g.ready.slice(),
      task:i>=0&&!g.ready.includes(i)?game.task(g,i):null}
  }
}
module.exports=Room
