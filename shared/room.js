const game=require('../games/ritstafetten/game.js')
const TickGame=require('../games/tick/game.js')
const KlurGame=require('../games/klurklubben/game.js')
const BluffGame=require('../games/bluffbyran/game.js')
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('')
const onlineMs=15000
// Bara spelets kända inställningar får sparas i rummet och visas för andra.
function settings(value){
  if(value===undefined||value?.game==='relay') return game.settings(value)
  if(value==='tick'||value?.game==='tick') return TickGame.settings(value)
  if(value?.game==='bluff') return BluffGame.settings(value)
  if(value?.game==='klur') return KlurGame.settings(value)
  throw Error('Ogiltigt val')
}
class Room {
  host=token()
  closed=false
  players=[]
  usedIds=new Set()
  version=0
  lobbyVersion=0
  constructor(now=Date.now,value){
    this.lobby=settings(value)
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
      // En ny spelare kan ha hunnit hoppa in mellan två klick på TV:n.
      // Tillåt då ett spelval, men aldrig ett som redan ersatts eller avbrutits.
      if(host&&!g&&op==='setup'&&Number.isSafeInteger(version)&&version<=this.version&&
         version>=this.lobbyVersion&&version>=(this.settingsVersion??0)){
        this.lobby=settings(value)
        this.settingsVersion=++this.version
        return this.view(i)
      }
      if(version!==this.version) throw Error('Omgången har ändrats')
      // En indexerad plats får bara ändras med rätt version av hela spelarlistan.
      // Inställningen följer spelaren även om platsnumren ändras senare.
      if(host&&!g&&op==='bluffMode'&&this.lobby?.game==='bluff'){
        if(!Number.isInteger(value?.player)||!this.players[value.player]||!['write','cards'].includes(value.mode))
          throw Error('Välj en spelare och ett skrivsätt')
        this.players[value.player].bluffMode=value.mode
        this.version++
        return this.view(i)
      }
      if(host&&op==='close'){
        this.closed=true
        this.host=null
        this.g=null
        this.players=[]
        this.usedIds.clear()
        return {closed:true}
      }
      if(host&&op==='start'&&!g){
        const chosen=settings(value)
        if(chosen.game==='tick'){
          this.g=TickGame.start(n,this.used,this.previousTick,chosen.level,chosen.mode,chosen.extra)
          this.previousTick=TickGame.history(this.g,this.previousTick)
        }else if(chosen.game==='bluff'){
          this.g=BluffGame.start(n,this.used,chosen,this.previousBluff,this.players.map(p=>p.bluffMode))
        }else if(chosen.game==='klur'){
          this.g=KlurGame.start(n,this.used,chosen,this.previousKlur)
        }else{
          if(n<3) throw Error('Ritstafetten behöver 3–8 spelare')
          this.g=game.start(n,this.relayDeck,chosen,this.used)
          this.relayDeck=this.g.deck
        }
        this.lobby=chosen
      }
      else if(host&&op==='remove'&&!g&&Number.isInteger(value)&&this.players[value]) this.players.splice(value,1)
      else if(host&&op==='reset'){
        if(value!==undefined) this.lobby=settings(value)
        this.g=null
        this.lobbyVersion=this.version+1
      } else if(g?.game==='bluff'){
        if(!BluffGame.expire(g,this.used)&&!BluffGame.act(g,i,op,value,this.used)) return this.view(i)
      } else if(g?.game==='klur'){
        if(!KlurGame.expire(g,this.used) && !KlurGame.act(g,i,op,value,this.used,this.players.map((_,j)=>this.online(j)))) return this.view(i)
      } else if(g?.game==='tick'){
        // Spelarna kan be att få se serienumret utan att lämna soffan.
        // Varje mobil kan vända en gång per relevant gåta. Värden behåller fri rotation.
        if(!host&&op==='inspect'&&TickGame.canInspect(g)&&(!g.duos||g.duos[g.stage].ask===i)){
          if(TickGame.expire(g,this.used)) this.version++
          else {
            g.inspections??=[]
            if(!g.inspections.includes(i)) g.inspections.push(i)
          }
          return this.view(i)
        }
        if(host&&op==='tickSkip'){
          const pair=g.duos?.[g.stage]
          if(!pair||this.online(pair.ask)&&this.online(pair.show)) throw Error('Paret är på plats och bestämmer själva')
          TickGame.passOver(g,this.used)
        }
        else if(host||op!=='tick') throw Error('Ogiltigt val')
        else if(!TickGame.answer(g,i,value,this.used)) return this.view(i)
      } else if(g&&g.step<g.turns){
        if(!host&&op==='send'){
          if(!game.expire(g,this.used)) game.send(g,i,value,false,this.used)
          if(g.ready.length) return this.view(i)
        }else if(host&&op==='skip') game.skip(g,this.used)
        else throw Error('Ogiltigt val')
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
      if(this.g?.game==='bluff') this.previousBluff=this.g.history
      if(this.g?.game==='klur' && this.g.phase==='question'){
        const id=this.g.deck[this.g.index].id
        this.previousKlur=[...(this.previousKlur||[]).filter(old=>old!==id),id]
      }
      if(g?.reactions) delete g.reactions
      this.version++
    }
    return this.view(i)
  }
  online(i,now=this.now()){
    return now-this.players[i].seen<onlineMs
  }
  view(i){
    const g=this.g,now=this.now()
    if(g?.game==='tick'&&TickGame.expire(g,now)) this.version++
    if(g?.game==='bluff'&&BluffGame.expire(g,now)) this.version++
    if(g?.game==='klur'&&KlurGame.expire(g,now)) this.version++
    if(g?.chains&&game.expire(g,now)) this.version++
    const state={version:this.version,i,names:this.players.map(p=>p.name),
      avatars:this.players.map(p=>p.avatar),online:this.players.map((_,j)=>this.online(j,now))}
    if(!g){
      if(this.lobby?.game==='bluff'){
        if(i<0) state.bluffModes=this.players.map(p=>p.bluffMode||'write')
        else state.bluffMode=this.players[i].bluffMode||'write'
      }
      return {...state,lobby:{...this.lobby??game.settings()}}
    }
    if(g.game==='bluff') return {...state,bluff:BluffGame.view(g,i,now)}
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
    if(i<0) state.phase=game.phase(g)
    if(g.deadline) state.clock={seconds:g.seconds,remainingMs:Math.max(0,g.deadline-now)}
    return {...state,step:g.step,turns:g.turns,ready:g.ready.slice(),
      task:i>=0&&!g.ready.includes(i)?game.task(g,i):null}
  }
}
module.exports=Room
