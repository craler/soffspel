// Händelser i TICK! Värden äger klockan, rollerna och det som öppnar nästa lås.
// En telefon får bara sin del av uppdraget genom view().
const TickEvents = (() => {
  const extraSeconds=90, cost=15, skipCost=60, balanceMs=1400
  const signs=['Blixt','Timglas','Stjärna','Måne','Krona','Nyckel']
  // Ordningen följer de åtta svenska inspelningarna i telefon/.
  const calls=[[3,0,5],[4,2,1],[5,1,0],[2,3,4],[1,4,3],[0,5,2],[4,0,1],[2,5,3]]
  const points=[[18,33],[44,23],[72,21],[18,78],[50,65],[83,72]]
  const drawer=4
  const range=n=>Array.from({length:n},(_,i)=>i)
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  function requireMove(ok){
    if(!ok) throw Error('Det draget gäller inte längre')
  }
  // Frekvenser anges i tiondels MHz. Byt sökband och första siffra mellan
  // sändningar. Siffrorna kan upprepas och en inledande nolla är giltig.
  const bandStarts=[880,920,960,1000,1040]
  const onStation=(f,target)=>Number.isInteger(f)&&Math.abs(f-target)<=1
  const strength=(f,target)=>onStation(f,target)?1:Math.max(0,1-Math.abs(f-target)/29)
  const meter=(f,target)=>Math.max(1,Math.round(10*strength(f,target)))
  function broadcast(previous,shuffle,tuner,writer){
    const band=shuffle(bandStarts.filter(f=>f!==previous?.band))[0]
    const frequency=band+6+shuffle(range(29))[0]
    const digits=range(10)
    const first=shuffle(digits.filter(d=>d!==previous?.first))[0]
    const rest=range(3).map(()=>shuffle(digits)[0])
    if(rest.every(n=>n===first))rest[2]=(first+1)%10
    return {tuner,writer,band,frequency,code:String(first)+rest.join(''),tuned:false,seq:0}
  }
  function init(g,previous,shuffle,solo=false,air=false){
    // Samtliga får samtalet och lampan en gång var i varje varv. Vid nytt
    // varv blandas paren på nytt, oberoende av vem som klipper först.
    const n=g.order.length
    let turns=previous?.size===n?previous.turns.slice():[]
    if(!turns.length){
      const seats=shuffle(g.order)
      turns=seats.map((i,k)=>[i,seats[(k+1)%n]])
      const first=turns.findIndex(([i,j])=>i!==previous?.caller&&j!==previous?.lamp)
      if(first>0) turns.push(...turns.splice(0,first))
    }
    const [caller,lamp]=solo?[0,0]:turns.shift()
    const a={phase:'puzzle',after:previous?.after===1?2:1,solo,turns,damage:0,spent:0,bid:0}
    // I Par i tur lånar vi bara händelsens två roller mellan gåtorna.
    // Övriga steg har fortfarande en fråga, en bild och ett enda klipp.
    if(g.duos)g.extraTask=a
    else g.live=a
    if(air){
      a.radio=broadcast(previous?.station,shuffle,caller,lamp)
      a.calls=previous?.calls?.slice()||[]
      a.lastCall=previous?.lastCall
      return
    }
    if(previous?.station)a.station=previous.station
    const deck=previous?.calls?.length?previous.calls:range(calls.length)
    const call=shuffle(deck.filter(i=>i!==previous?.lastCall))[0]
    const recipients=solo||n===2||g.duos?[caller]:g.order.filter(i=>i!==caller&&i!==lamp)
    const slots=range(6).map(k=>recipients[Math.floor(k*recipients.length/6)])
    const wall=shuffle(range(signs.length))
    // Ett av de tre efterfrågade sifferparen ligger alltid under klockans lucka.
    const hidden=wall.indexOf(shuffle(calls[call])[0])
    ;[wall[drawer],wall[hidden]]=[wall[hidden],wall[drawer]]
    const pairs=shuffle(range(90)).slice(0,6).map(n=>String(10+n))
    const tiles=wall.map((s,k)=>({mark:signs[s],pair:pairs[k]}))
    const order=calls[call].map(s=>wall.indexOf(s))
    a.blackout={caller,lamp,slots,tiles,order,call,lit:[],beam:[50,44],seq:0,picked:false}
    a.calls=deck.filter(i=>i!==call)
  }
  function extraPair(g){
    const a=g.live||g.extraTask
    if(!g.duos||!a)return
    const {radio:r,blackout:b,after}=a
    return r?{after,kind:'radio',ask:r.tuner,show:r.writer}:
      {after,kind:'uv',ask:b.caller,show:b.lamp}
  }
  function history(g){
    const a=g.live||g.extraTask,r=a.radio
    const kept={lastCall:a.blackout?.call??a.lastCall,calls:a.calls.slice(),after:a.after,
      caller:r?r.tuner:a.blackout.caller,lamp:r?r.writer:a.blackout.lamp,size:g.order.length,turns:a.turns.slice()}
    if(r||a.station)kept.station=r?{band:r.band,first:Number(r.code[0])}:a.station
    return kept
  }
  function reset(g,phase){
    const a=g.live
    a.phase=phase
    delete a.proposal
    delete a.help
    delete a.fault
    g.ready=[]
    for(const seat of g.seats) Object.assign(seat,{attempt:0,lastWrong:null,retryAt:0})
    if(g.duos&&phase==='puzzle'){
      g.extraTask=a
      delete g.live
    }
  }
  function enter(g){
    if(g.extraTask){
      if(g.extraTask.after!==g.stage)return
      g.live=g.extraTask
      delete g.extraTask
      // I blandade rundor gäller lobbyns starttid tills extrauppdraget
      // börjar. Äldre sparade rundor fick tiden redan vid start.
      if(g.mix)g.deadline+=extraSeconds*1000
    }
    const event=g.live.radio?'broadcast':'blackout'
    reset(g,g.live.after===g.stage?event:'puzzle')
  }

  // Ett fel kan slå ut belysningen. Den som hade bilden kan starta om
  // den direkt med TV:ns tre siffror. Reservkraften tar över efter 12 s.
  function trip(g,i,now,shuffle){
    const a=g.live
    if(a.phase!=='puzzle'||a.fault||a.tripped===g.stage) return
    a.tripped=g.stage
    a.fault={operator:a.solo?0:g.seats[i].source,sequence:shuffle([1,2,3]),until:now+12000,step:0,serial:0}
  }
  function upkeep(g,now){
    const a=g.live||g
    // En miss kan korta svarstiden medan den andra mobilen visar förslaget.
    if(a.proposal){
      const price=a.proposal.skip?skipCost:cost
      a.proposal.until=Math.min(a.proposal.until,g.deadline-price*1000)
      if(a.proposal.until<=now)delete a.proposal
    }
    if(a.fault?.until<=now){
      delete a.fault
      return g.ready.length===g.order.length
    }
    return false
  }
  function restore(g,i,value){
    const f=g.live.fault
    requireMove(f&&i===f.operator&&value.serial===f.serial&&valid(value.key-1,2)&&Number.isInteger(value.key))
    f.serial++
    f.step=value.key===f.sequence[f.step]?f.step+1:0
    if(f.step===f.sequence.length){
      delete g.live.fault
      if(g.ready.length===g.order.length) return 'advance'
    }
  }

  // Ett hopp gäller hela laget. I parläge får bara det aktiva paret besluta.
  // Varken en fristående övning, en händelse eller finalen kan hoppas över.
  function canSkip(g,i){
    if(g.status!=='playing'||g.skipped!==undefined||g.drill||g.stage>=g.modules.length-1||
      g.modules[g.stage]==='wires'||g.live&&g.live.phase!=='puzzle'||g.ready.length===g.order.length)return false
    const pair=g.duos?.[g.stage]
    return !pair||i===-1||pair.ask===i||pair.show===i
  }
  function skipView(g,i,now){
    if(!canSkip(g,i))return
    const a=g.live||g
    const info={bid:a.bid??0}
    if(g.practice||a.solo)info.solo=true
    if(a.proposal?.skip)info.proposal={by:a.proposal.by,leftMs:a.proposal.until-now}
    return info
  }
  // Ett förslag åt gången, även när båda köpen är möjliga. Pris och
  // behörighet avgörs på nytt hos värden vid själva godkännandet.
  function trade(g,i,v,now,alone=false){
    const a=g.live||g
    const skip=v.event==='skip',action=skip?v.action:v.event
    const price=skip?skipCost:cost
    const solo=alone||(skip?g.practice||a.solo:a.solo)
    requireMove(v.bid===(a.bid??0))
    if(skip)requireMove(v.stage===g.stage&&canSkip(g,i))
    else requireMove(g.live&&!a.help&&!(a.phase==='broadcast'&&a.radio.tuned))
    const offer=a.proposal
    if(offer)requireMove(!!offer.skip===skip&&offer.until>now)
    if(action==='decline'){
      requireMove(offer)
      delete a.proposal
      a.bid++
      return
    }
    requireMove(g.deadline-now>price*1000)
    if(action==='propose'){
      requireMove(!offer)
      a.proposal={by:i,until:now+15000}
      if(skip)a.proposal.skip=true
      a.bid=v.bid+1
      return
    }
    requireMove(action==='buy'&&(solo||(offer&&offer.by!==i)))
    delete a.proposal
    a.bid=v.bid+1
    g.deadline-=price*1000
    if(skip){
      g.skipped=g.stage
      return 'advance'
    }
    a.help=true
    a.spent+=cost
    if(a.phase==='blackout') return checkCode(g)
  }

  // Värden avgör själv när någon i paret har tappat kontakten.
  function passOver(g,now){
    const bid=(g.live||g).bid??0
    trade(g,-1,{event:'skip',action:'buy',stage:g.stage,bid},now,true)
  }

  function positions(b,i){
    return range(6).filter(k=>b.slots[k]===i)
  }
  function spot(x,y){
    return points.findIndex(([u,v])=>((u-x)/15)**2+((v-y)/20)**2<=1)
  }
  function search(g,i,v,now){
    const a=g.live,b=a.blackout
    if(v.event==='pickup'){
      requireMove(i===b.caller)
      b.picked=true
    }else if(v.event==='aim'){
      requireMove(i===b.lamp&&Number.isSafeInteger(v.seq)&&v.seq>b.seq&&valid(v.x,100)&&valid(v.y,100))
      b.seq=v.seq
      b.beam=[v.x,v.y]
      const k=spot(v.x,v.y)
      if(k!==-1&&!b.lit.includes(k)) b.lit.push(k)
    }else{
      const indexes=positions(b,i)
      requireMove(v.event==='code'&&indexes.length&&!g.ready.includes(i)&&v.attempt===g.seats[i].attempt&&now>=g.seats[i].retryAt)
      requireMove(typeof v.digits==='string'&&v.digits.length===indexes.length&&/^\d+$/.test(v.digits))
      const code=b.order.map(k=>b.tiles[k].pair).join('')
      if(v.digits!==indexes.map(k=>code[k]).join('')) return 'miss'
      g.ready.push(i)
    }
    return checkCode(g)
  }
  function checkCode(g){
    const a=g.live,b=a.blackout
    if(b.picked&&b.slots.every(p=>g.ready.includes(p))&&(a.help||b.order.every(k=>b.lit.includes(k)))){
      if(g.drill==='blackout') return 'won'
      reset(g,'puzzle')
      return 'changed'
    }
  }

  // Telefonen sköter bruset och ratten. Värden måste bekräfta frekvensen
  // innan rösten får sin kod. Bara skrivaren kan skicka tillbaka fyra siffror.
  function receive(g,i,v,now){
    const a=g.live,r=a.radio,seat=g.seats[i]
    if(v.event==='scan'){
      requireMove(i===r.tuner&&!r.tuned&&Number.isSafeInteger(v.seq)&&v.seq>r.seq&&valid(v.frequency-880,200)&&Number.isInteger(v.frequency))
      r.seq=v.seq
      r.dial=v.frequency
      return
    }
    if(v.event==='tune'){
      requireMove(i===r.tuner&&onStation(v.frequency,r.frequency))
      if(!r.tuned){
        r.tuned=true
        delete a.proposal
        a.bid++
      }
      return
    }
    requireMove(v.event==='transmit'&&r.tuned&&i===r.writer&&v.attempt===seat.attempt&&now>=seat.retryAt)
    requireMove(typeof v.digits==='string'&&/^\d{4}$/.test(v.digits)&&v.digits.length===4)
    if(v.digits!==r.code)return 'miss'
    if(g.drill==='broadcast')return 'won'
    reset(g,'puzzle')
    return 'changed'
  }

  // Två lag byter plats. I ett litet lag tar samma person först balansen
  // och sedan signalen. Större lag håller balansen medan läsaren ger tecken.
  function wave(g,number,now){
    const a=g.live,split=Math.ceil(g.order.length/2)
    const first=g.order.slice(0,split),second=g.order.slice(split)
    const crew=a.solo?[0]:(number===0?second:first)
    const cutters=a.solo?[0]:(number===0?first:second)
    if(!number) reset(g,'signal')
    else g.ready=[]
    a.signal={number,cutters,reader:crew[0],holders:crew.length>1?crew.slice(1):crew,
      stable:{},started:now,anchor:null,cueUntil:0}
  }
  const period=4400
  function windowMs(help){
    return help?[650,3650]:[1250,3050]
  }
  function dial(elapsed,help){
    const [from,to]=windowMs(help)
    const pos=(elapsed%period+period)%period
    return {pos,from,to,open:pos>=from&&pos<to}
  }
  const locked=(s,now)=>s.holders.filter(i=>s.stable[i]>now)
  function signal(g,i,v,now){
    const a=g.live,s=a.signal
    if(v.event==='steady'){
      requireMove(s.holders.includes(i)&&now>=s.started+balanceMs)
      const wasReady=locked(s,now).length===s.holders.length
      // Vid dubbla roller låses kulan mekaniskt så att mätaren kan läsas av.
      s.stable[i]=s.reader===i?g.deadline:now+6000
      if(!wasReady&&locked(s,now).length===s.holders.length){
        s.anchor=now
        s.cueUntil=0
      }
      return
    }
    requireMove(s.anchor!==null&&locked(s,now).length===s.holders.length)
    const {pos,from,to}=dial(now-s.anchor,a.help)
    if(v.event==='cue'){
      requireMove(s.reader===i&&pos>=from-120&&pos<to+150)
      s.cueUntil=now+Math.max(0,Math.min(1300,to-pos))
      return
    }
    const seat=g.seats[i]
    requireMove(v.event==='cut'&&s.cutters.includes(i)&&!g.ready.includes(i)&&seat.attempt===v.attempt&&now>=seat.retryAt)
    // Kort tolerans för att knapptrycket ska hinna till TV:n över wifi.
    if(pos<from-120||pos>to+280) return 'late'
    g.cut.push(seat.wire)
    g.ready.push(i)
    if(a.solo){
      for(const other of g.seats) if(!g.cut.includes(other.wire)) g.cut.push(other.wire)
      return 'won'
    }
    if(g.ready.length===s.cutters.length){
      if(s.number) return 'won'
      wave(g,1,now)
      return 'changed'
    }
  }

  function act(g,i,v,now){
    const a=g.live
    if(['propose','buy','decline'].includes(v.event)) return trade(g,i,v,now)
    if(v.event==='restore') return restore(g,i,v)
    if(a.phase==='broadcast') return receive(g,i,v,now)
    if(a.phase==='blackout') return search(g,i,v,now)
    if(a.phase==='signal') return signal(g,i,v,now)
    throw Error('Ogiltigt val')
  }

  // Ett första steg per instrument. På mobilen syns också partnerns
  // relevanta kort under köpt hjälp, aldrig hela lagets kort eller facit.
  function tip(id,x,clue,room){
    const labels='ABCDEFGH',directions=['upp','höger','ner','vänster']
    const first=x[0]
    const odds=n=>'Du söker ett '+(n%2?'udda':'jämnt')+' tal.'
    switch(id){
      case 'timers':return x<2?'Jämför A och B.':'Jämför C och D.'
      case 'radar':return x%2?'Svaret är vänster eller höger.':'Svaret är upp eller ner.'
      case 'pairs':return [0,2,3].includes(x)?'En av platserna är uppe till vänster.':'Lämna platsen uppe till vänster tom.'
      case 'signal':return 'Börja med '+['blixten','dödskallen','lågan','timglaset'][first]+'.'
      case 'switches':return 'Exakt '+x.filter(Boolean).length+' brytare ska stå upp.'
      case 'safe':return 'Börja med '+first+'. Följ sedan orden över de två andra hjulen.'
      case 'route':return 'Börja på '+(first+1)+' och dra till '+(x[1]+1)+'.'
      case 'gears':return 'Hjul B går '+(first?'medurs':'moturs')+'.'
      case 'pressure':case 'scope':case 'focus':case 'binary':case 'grid':case 'belts':return odds(x)
      case 'punch':return 'Leta på '+['översta','mellersta','nedersta'][Math.floor(x/3)]+' raden.'
      case 'fuses':return 'Första stubinen är '+labels[first]+'.'
      case 'radio':return 'Ställ första reglaget på '+first+'.'
      case 'mirror':case 'prism':return 'Tänd '+x.filter(Boolean).length+' lampor. Den första ska vara '+(first?'tänd':'släckt')+'.'
      case 'shadow':return 'En hög tand ska sitta på plats '+[1,1,2,3][x]+'.'
      case 'film':return x%2?'Pilen pekar snett.':'Pilen pekar rakt åt ett av de fyra grundhållen.'
      case 'balance':return 'Lodet med siffran 4 ska '+(x>=4?'vara med.':'ligga kvar.')
      case 'bolts':return x<2?'Välj spår eller kryss.':'Välj sexkant eller triangel.'
      case 'rings':return 'Den yttre pilen ska peka '+directions[first]+'.'
      case 'coolant':return 'Öppna bland annat rör '+labels[first]+'.'
      case 'lockpick':return 'Första tanden ska vara '+first+'.'
      case 'springs':return 'Fjäder A har kraften '+clue[0]*clue[1]+'. Jämför med B och C.'
      case 'pulse':return 'Första pulsen är '+(first?'lång':'kort')+'.'
      case 'relay':return 'Slå på '+x.filter(Boolean).length+' av de tre reläerna.'
      case 'antenna':return x%2?'Jämför öster och väster.':'Jämför norr och söder.'
      case 'patch':return 'Första svaret är uttag '+(first+1)+'.'
      case 'stamp':return x<2?'Titta på A och B.':'Titta på C och D.'
      case 'echo':return 'Första pausen är '+(clue[1]-clue[0])+' s.'
      case 'maze':return 'Gå först '+directions[first]+', sedan '+directions[x[1]]+'.'
      case 'crane':{
        const col=x.findIndex(v=>v>0)
        return 'Längst ner på spår '+(1+Math.floor(col/2))+' ska låda '+labels[x[col]-1]+' stå.'
      }
      case 'rover':return 'Börja med att '+['svänga vänster','gå framåt','svänga höger'][first]+'.'
      case 'sonar':return 'Första ekot finns vid nummer '+(1+Math.floor(first/3))+', ring '+(1+first%3)+'.'
      case 'tune':return 'Ställ in '+first+' hela varv.'
      case 'tape':return 'Spela först in '+labels[first]+' och sedan '+labels[x[1]]+'.'
      case 'ratchet':return 'Börja med att fånga '+(first+1)+'.'
      case 'wires':{
        const n=room.cables.length,shift=room.shift||0
        const base=(x-shift+n)%n
        const step=shift?' Flytta '+Math.abs(shift)+' steg '+(shift>0?'framåt.':'bakåt.'):' Läs numret på kabelkortet.'
        return 'Börja på bokstav '+labels[room.cables.indexOf(base)]+'.'+step
      }
    }
  }

  function view(g,i,now){
    const a=g.live,host=i===-1
    const info={phase:a.phase,damage:a.damage,spent:a.spent,help:!!a.help,bid:a.bid}
    if(a.solo) info.solo=true
    if(a.radio) info.air=true
    if(g.drill) info.drill=g.drill
    if(g.status!=='playing') return info
    if(a.proposal&&!a.proposal.skip) info.proposal={by:a.proposal.by,leftMs:a.proposal.until-now}
    if(a.fault){
      const f=a.fault
      info.fault={operator:f.operator,step:f.step,leftMs:f.until-now}
      if(host||a.solo) info.fault.sequence=f.sequence.slice()
      if(f.operator===i) info.fault.serial=f.serial
    }
    if(a.phase==='broadcast'){
      const {tuner,writer,tuned,band,frequency,code}=a.radio
      const level=tuned?10:a.radio.seq?meter(a.radio.dial,frequency):0
      Object.assign(info,{tuner,writer,tuned,level})
      if(i===writer)info.band=band
      if(i===tuner){
        info.frequency=frequency
        info.seq=a.radio.seq
        if(a.radio.seq)info.dial=a.radio.dial
        if(tuned)info.code=code
      }
    }else if(a.phase==='blackout'){
      const b=a.blackout
      Object.assign(info,{caller:b.caller,lamp:b.lamp,picked:b.picked,slots:b.slots.slice()})
      if(i===b.caller){
        info.call=b.call
        info.order=calls[b.call].map(k=>signs[k])
      }
      if(host||i===b.lamp) Object.assign(info,{beam:b.beam.slice(),lit:b.lit.slice(),seq:b.seq})
      if(host||a.solo) info.tiles=b.tiles.map(t=>({...t}))
      if(!host) info.positions=positions(b,i)
    }else if(a.phase==='signal'){
      const s=a.signal,steady=locked(s,now)
      Object.assign(info,{wave:s.number,reader:s.reader,holders:s.holders.slice(),cutters:s.cutters.slice(),steady})
      if(s.holders.includes(i)) info.holdMs=Math.max(0,(s.stable[i]||0)-now)
      if(s.cutters.includes(i)) info.wire=g.seats[i].wire
      if(s.anchor!==null&&steady.length===s.holders.length){
        if(i===s.reader) info.dialMs=now-s.anchor
        if(s.cutters.includes(i)) info.cueMs=Math.max(0,s.cueUntil-now)
      }
    }else if(a.help&&!host&&g.seats[i]){
      info.partner=g.seats[g.seats[i].source].clue.slice()
    }
    return info
  }
  return {init,extraPair,history,enter,reset,wave,act,upkeep,trip,view,tip,trade,passOver,skipView,skipCost,onStation,strength,meter,windowMs,dial,period,points,drawer,spot,extraSeconds,cost,balanceMs}
})()
if(typeof module!=='undefined') module.exports=TickEvents
