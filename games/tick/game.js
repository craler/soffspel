const TickGame = (() => {
  const events=typeof module==='undefined'?TickEvents:require('./events.js')
  const locks=typeof module==='undefined'?TickLocks:require('./locks.js')
  const retryMs=1000
  const mixed={seconds:180,penalty:5}
  const levels=Object.freeze([
    {seconds:240,penalty:3},
    {seconds:180,penalty:5},
    {seconds:150,penalty:7},
    {seconds:120,penalty:10},
    {seconds:105,penalty:12}
  ].map(Object.freeze))
  function rules(level){
    // Blandat och äldre sparade rundor har ingen nivå.
    if(level===undefined) return mixed
    if(!Number.isInteger(level)||level<1||level>levels.length) throw Error('Välj nivå 1–5')
    return levels[level-1]
  }
  const random=n=>Math.floor(Math.random()*n)
  const indices=n=>Array.from({length:n},(_,i)=>i)
  const marks=Object.freeze(['Blixt','Dödskalle','Låga','Timglas'])
  const models=Object.freeze(['Paketet','Fältväskan','Flygbomben','Portföljen','Dynamiten'])
  const wireMarks=Object.freeze([...marks,'Stjärna','Måne','Krona','Nyckel'])
  const palette=Object.freeze(['#f64235','#36a5ff','#ffd33e','#30d58b','#cb81fc','#ff8e31','#f8f2de','#ff64b7'])
  const pairs=Object.freeze(['01','13','23','02','03','12'])
  // Samma regelpaket körs hos TV-värden på webben och i Node på Macen.
  // DOM-koden i respektive paket används först när en mobil bygger sin kontroll.
  const factories=typeof module==='undefined' ? [TickOptics,TickMechanics,TickSignals,TickCircuits,TickNavigation,TickFlow] :
    [require('./optics.js'),require('./mechanics.js'),require('./signals.js'),
      require('./circuits.js'),require('./navigation.js'),require('./flow.js')]
  const sets=factories.map(factory=>factory(shuffle))
  const kits=Object.assign(Object.create(null),...sets)
  const groups=sets.map(set=>Object.keys(set))
  const categories=[
    ['Optik',groups[0]],['Mekanik',groups[1]],['El',groups[2]],
    ['Koder',['safe','signal','punch','pairs','route','radio']],
    ['Mätare',['pressure','gears','fuses','switches','timers','radar']],
    ['Kretsar',groups[3]],['Styrning',groups[4]],['Takt',groups[5]]
  ]
  const category=new Map(categories.flatMap(([label,ids])=>ids.map(id=>[id,label])))
  const minigames=new Set(groups.slice(3).flat())
  const challenges=['timers','radar','pairs','signal','switches','safe','route',
    'pressure','gears','punch','fuses','radio',...Object.keys(kits)]
  const digits=indices(9).map(i=>i+1)
  const names=['blixten','dödskallen','lågan','timglaset']
  const timeQuestion=seconds=>'Vilken bomb visar 00:'+String(seconds).padStart(2,'0')+'?'
  const double=['en blixt','en dödskalle','en låga','ett timglas'].map(mark=>'Vilka två bomber har '+mark+'?')
  const questions={
    timers:['Vilken bomb smäller först?','Vilken bomb smäller sist?',null],
    radar:names.map(mark=>'Var är bomben med '+mark+'?'),
    pairs:['Vilka två bomber har samma märke?',null],
    signal:['I vilken ordning blinkar märkena?','Vilken är ordningen baklänges?'],
    switches:['Vilka pilar pekar upp?','Vilka pilar pekar ner?'],
    safe:locks.get(0).prompts,
    route:['Hur går spåret från A till B?','Hur går spåret från B till A?'],
    pressure:['Vilket tryck är högst?','Vilket tryck är lägst?','Hur stor är skillnaden?'],
    gears:['A går medurs. Hur går B, C och D?','A går moturs. Hur går B, C och D?'],
    punch:[],
    fuses:['Kortast först. I vilken ordning?','Längst först. I vilken ordning?'],
    radio:['Vilken kanal visar UV-märkena?','Vilken kanal blir det baklänges?'],
    wires:[...names,'stjärnan','månen','kronan','nyckeln'].map(mark=>'Vilken bokstav hör till '+mark+'?')
  }

  const uvMarks=locks.uvMarks
  const variants=(typeof module==='undefined'?TickVariants:require('./variants.js'))({
    shuffle,marks,names,pairs,uvMarks,validRoute
  })

  // Stegen hör till platser i rundan och påverkar inte vilka av de 45
  // gåtorna som dras. 0 = vanlig, 1 = klurig, 2 = svår.
  function grades(level){
    if(level===5)return [1,2,2]
    if(level===4)return [1,1,2]
    if(level===3)return [0,1,1]
    return [0,0,0]
  }
  function guide(id,question){
    if(!question)return
    return kits[id]?.guide?.(question)??variants.guide(id,question)
  }

  function punchAnswer(question,clue){
    const match=/^Vilket hål delar vi av ([1-9], [1-9], [1-9], [1-9])\?$/.exec(question)
    if(!match) return -1
    const holes=match[1].split(', ').map(value=>Number(value)-1)
    const shared=holes.filter(hole=>clue.includes(hole))
    return new Set(holes).size===4&&shared.length===1?shared[0]:-1
  }

  function solve(module,question,clue,roomHints){
    if(kits[module]) return kits[module].solve(question,clue,roomHints)
    if(!Array.isArray(clue)||typeof question!=='string'||!Array.isArray(questions[module])) return -1
    const advanced=variants.solve(module,question,clue,roomHints)
    if(advanced!==undefined)return advanced
    const index=questions[module].indexOf(question)
    if(module==='wires'){
      const letter=index<0?-1:clue.indexOf(wireMarks[index])
      const number=roomHints?.cables?.[letter]
      if(!Number.isInteger(number)) return -1
      const n=roomHints.cables.length
      // Flytta numret efter uppslag på lappen. Samma skift för alla bevarar unika svar.
      return (number+(roomHints.shift??0)+n)%n
    }
    if(module==='signal'){
      if(index<0||clue.length!==3||!clue.every(mark=>marks.includes(mark))) return -1
      const sequence=clue.map(mark=>marks.indexOf(mark))
      return index===1?sequence.reverse():sequence
    }
    if(module==='route'){
      if(index<0||!validRoute(clue)) return -1
      return index===1?clue.slice().reverse():clue.slice()
    }
    if(module==='pressure'){
      const [a,b]=clue
      if(index<0||clue.length!==2||a===b||!clue.every(d=>digits.includes(d))) return -1
      return [Math.max(a,b),Math.min(a,b),Math.abs(a-b)][index]
    }
    if(module==='gears'){
      if(index<0||clue.length!==3||!clue.every(x=>x===0||x===1)) return -1
      let direction=index===0?1:0
      return clue.map(between=>{
        if(!between) direction=1-direction
        return direction
      })
    }
    if(clue.length!==4) return -1
    if(module==='punch') return punchAnswer(question,clue)
    if(module==='fuses'||module==='radio'){
      if(index<0||new Set(clue).size!==4||!clue.every(d=>digits.includes(d))) return -1
      if(module==='fuses'){
        const order=indices(4).sort((i,j)=>clue[i]-clue[j])
        return index===0?order:order.reverse()
      }
      const channel=uvMarks(roomHints).map(i=>clue[i])
      if(channel.length!==2) return -1
      return index===0?channel:channel.reverse()
    }
    if(module==='timers'){
      if(index===0) return clue.indexOf(Math.min(...clue))
      if(index===1) return clue.indexOf(Math.max(...clue))
      return clue.findIndex(seconds=>timeQuestion(seconds)===question)
    }
    if(module==='radar') return index<0?-1:clue.indexOf(marks[index])
    if(module==='pairs') return pairs.findIndex(([a,b])=>clue[a]===clue[b]&&
      (index===0||question===double[marks.indexOf(clue[a])]))
    if(module==='switches'){
      // Äldre sparade rum kallade pilarna för brytare.
      const ask=index>=0?index:['Vilka brytare ska stå upp?','Vilka brytare ska stå ner?'].indexOf(question)
      if(ask>=0) return clue.map(bit=>ask===0?bit:1-bit)
    }
    if(module==='safe')return locks.solve(question,clue,roomHints)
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

  const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1
  function validRoute(path){
    return Array.isArray(path)&&path.length===5&&new Set(path).size===5&&
      indices(5).every(i=>Number.isInteger(path[i])&&path[i]>=0&&path[i]<9&&
        (!i||adjacent(path[i-1],path[i])))
  }

  function routes(){
    const cells=indices(9),deck=[]
    function walk(path,turns){
      const last=path.at(-1),prev=path.at(-2)
      if(path.length===5){
        // Ta bara med spåret en gång. Vilken ände som är A lottas vid utdelning.
        if(turns>=2&&path[0]<last) deck.push(path)
        return
      }
      for(const cell of cells){
        if(path.includes(cell)||!adjacent(last,cell)) continue
        const turn=prev!==undefined&&last-prev!==cell-last
        walk([...path,cell],turns+Number(turn))
      }
    }
    for(const start of cells) walk([start],0)
    return deck
  }
  const decks={
    radar:permutations(marks),
    route:routes(),
    pressure:digits.flatMap((a,i)=>digits.slice(i+1).map(b=>[a,b])),
    gears:indices(8).map(i=>indices(3).map(j=>(i>>j)&1)),
    punch:indices(512).map(mask=>indices(9).filter(i=>mask&(1<<i))).filter(card=>card.length===4),
    signal:marks.flatMap(a=>marks.filter(b=>b!==a).flatMap(b=>
      marks.filter(c=>c!==b).map(c=>[a,b,c]))),
    switches:indices(14).map(i=>indices(4).map(j=>((i+1)>>j)&1))
  }

  // Dra utan återläggning. Även vid åtta spelare får alla olika bilder.
  function puzzles(module,n,lock,grade){
    if(kits[module])return kits[module].deal(n,grade)
    const cards=baseCards(module,n,lock,grade)
    if(!grade||module==='wires')return cards
    if(module==='safe')return locks.adjust(cards,grade,shuffle)
    return variants.deal(module,cards,grade,decks.punch)
  }

  function baseCards(module,n,lock,grade){
    const slots=indices(n)
    const prompts=shuffle(module==='safe'?locks.get(lock).prompts:questions[module])
    const prompt=i=>prompts[i%prompts.length]
    if(module==='timers'){
      const times=shuffle(indices(55).map(i=>i+5))
      return slots.map(i=>{
        const clue=times.slice(i*4,i*4+4)
        return {clue,question:prompt(i)||timeQuestion(clue[random(4)])}
      })
    }
    if(module==='pairs'){
      const deck=shuffle(decks.radar)
      return slots.map(i=>{
        const [repeated,b,c]=deck[i],singles=[b,c]
        const pair=pairs[random(pairs.length)]
        const clue=indices(4).map(j=>pair.includes(String(j))?repeated:singles.shift())
        return {clue,question:prompt(i)||double[marks.indexOf(repeated)]}
      })
    }
    if(module==='punch'){
      // Varje kort har 40 möjliga motkort. Dra frågorna ur de kort som
      // inte redan används, med precis ett överlappande hål per fråga.
      const deck=shuffle(decks.punch)
      const clues=deck.splice(0,n)
      if(grade)return clues.map(card=>({clue:card.slice()}))
      return clues.map(clue=>{
        const index=deck.findIndex(card=>card.filter(i=>clue.includes(i)).length===1)
        const [card]=deck.splice(index,1)
        return {clue:clue.slice(),question:'Vilket hål delar vi av '+card.map(i=>i+1).join(', ')+'?'}
      })
    }
    if(['safe','wires','fuses','radio'].includes(module)){
      const wires=module==='wires'
      const pool=wires?wireMarks:module==='safe'?indices(10):digits
      const first=shuffle(pool)
      // Varje bokstav efterfrågas exakt en gång. Bordets karta kopplar
      // bokstäverna till var sitt nummer, även om två bilder har samma märke.
      const letters=shuffle(slots)
      return slots.map(i=>{
        const rest=shuffle(pool.filter(x=>x!==first[i]))
        // De svåra stubinerna sorteras först efter jämna och udda längder.
        if(grade===2&&module==='fuses'&&rest.slice(0,3).every(x=>x%2===first[i]%2)){
          const different=rest.findIndex(x=>x%2!==first[i]%2)
          ;[rest[2],rest[different]]=[rest[different],rest[2]]
        }
        const clue=[first[i],...rest.slice(0,wires?n-1:3)]
        const question=wires?questions.wires[wireMarks.indexOf(clue[letters[i]])]:prompt(i)
        return {clue,question}
      })
    }
    const deck=shuffle(grade?decks[module].filter(c=>variants.accepts(module,c,grade)):decks[module])
    return slots.map(i=>{
      const clue=deck[i].slice()
      if((module==='route'||module==='pressure')&&random(2)) clue.reverse()
      return {clue,question:prompt(i)}
    })
  }

  function hints(n,level){
    const cables=shuffle(indices(n))
    if(n>2&&cables.every((value,i)=>value===i)) cables.push(cables.shift())
    const digits=shuffle(indices(10))
    if(level>=4){
      // Lika chans åt båda håll, oavsett skyltens tal. Lika siffror betyder bakåt.
      const steps=1+random(n-1),forward=random(2)===1
      const last=digits.find(d=>(d>steps)===forward)
      const serial=digits.filter(d=>d!==last).slice(0,2).join('')+last
      return {serial,wall:String(steps),cables,shift:forward?steps:-steps}
    }
    const roomHints={serial:digits.slice(0,3).join(''),wall:String(random(10)),cables}
    if(level===3) roomHints.shift=random(2)?1:-1
    return roomHints
  }

  // Ett kort per kategori. Om det finns lika många kort av en sort
  // som rundor kvar behöver ett av dem komma med nu, annars tvingas
  // sista rundan ta två. Låt den blandade ordningen avgöra i övrigt.
  function differentCards(cards,count,rounds){
    const first=new Map(),sizes=new Map()
    for(const id of cards){
      const type=category.get(id)
      if(!first.has(type))first.set(type,id)
      sizes.set(type,(sizes.get(type)||0)+1)
    }
    const needed=type=>Number(sizes.get(type)>=rounds)
    const types=[...first.keys()].sort((a,b)=>needed(b)-needed(a))
    const result=types.slice(0,count).map(type=>first.get(type))
    // Kortleken i ett äldre rum kan redan ha slut på vissa kategorier.
    if(result.length<count)result.push(...cards.filter(id=>!result.includes(id)).slice(0,count-result.length))
    return result
  }

  function bomb(n,previous,level){
    const available=indices(models.length).filter(id=>id!==previous?.model)
    // Dra hela kortleken innan någon gåta återkommer. Vid omblandning
    // sparar vi förra trion till senare så att gränsen inte märks.
    let remaining=challenges.filter(id=>previous?.remaining?.includes(id))
    if(remaining.length<3) remaining=challenges
    const draw=remaining.filter(id=>!previous?.modules?.includes(id))
    const deck=shuffle(draw.length>=3 ? draw : remaining)
    // Fyra av fem rundor får ett minispel, på olika platser i rundan.
    // Ett gammalt sparat rum kan ha en kortlek utan minispel kvar.
    const hands=deck.filter(id=>minigames.has(id))
    const cards=deck.filter(id=>!minigames.has(id))
    const handsCount=hands.length&&remaining.length%15!==3 ? 1 : 0
    const pick=Math.min(hands.length,Math.max(handsCount,3-cards.length))
    const selected=differentCards(cards,3-pick,remaining.length/3)
    const modules=shuffle([...selected,...hands.slice(0,pick)])
    remaining=remaining.filter(id=>!modules.includes(id))
    modules.push('wires')
    const model=level===undefined?available[random(available.length)]:level-1
    // Första utförandet lottas. Nästa gång samma modell dyker upp
    // växlar vi utförande men lottar fortfarande övriga detaljer.
    let seed=random(65536)
    const last=previous?.variants?.[model]
    if(last!==undefined && (seed & 1)===last) seed^=1
    const colors=shuffle(palette).slice(0,n),roomHints=hints(n,level)
    if(modules.includes('safe'))roomHints.lock=locks.next(previous?.locks,shuffle)
    return {modules,remaining,model,seed,colors,cut:[],roomHints}
  }

  // Värden behåller kortlekarna, turordningen och senaste utförande per modell.
  // Varken spelarnas privata bilder eller svar följer med till nästa runda.
  function history(g,previous){
    const variants={...previous?.variants,[g.model]:g.seed & 1}
    const kept={model:g.model,modules:g.modules.slice(),remaining:g.remaining.slice(),variants}
    const seen=locks.keep(previous?.locks,g.roomHints.lock)
    if(seen)kept.locks=seen
    const mix=g.mix||previous?.mix
    if(mix)kept.mix={last:mix.last,remaining:mix.remaining.slice()}
    if(g.live||g.extraTask) kept.events=events.history(g)
    else if(previous?.events) kept.events=previous.events
    return kept
  }

  // Ett kort per start, även om rundan sedan avbryts. Blanda om alla
  // tre kort tillsammans och undvik samma utfall på båda sidor om skarven.
  function drawExtra(previous){
    let remaining=previous?.remaining?.slice()||[]
    if(!remaining.length){
      remaining=shuffle(['none','uv','radio'])
      if(remaining[0]===previous?.last)remaining.push(remaining.shift())
    }
    const last=remaining.shift()
    return {last,remaining}
  }

  function settings(value){
    const {level,extra=0}=value
    // En återöppnad lobby från den tidigare versionen får också blandningen.
    const mode=['duoRadio','duoUV'].includes(value.mode)?'duo':value.mode
    if(mode!==undefined&&!['live','air','duo'].includes(mode)) throw Error('Okänt spelläge')
    if(value!=='tick'&&level===undefined&&!mode&&value.extra===undefined) throw Error('Välj nivå 1–5')
    rules(level)
    if(extra!==0&&extra!==60) throw Error('Välj 0 eller 60 extra sekunder')
    return {game:'tick',level,mode,extra}
  }
  function start(n,now=Date.now(),previous,level,mode,extra=0,practice=false){
    if(!Number.isInteger(n)||n<2||n>8) throw Error('TICK! behöver 2–8 spelare')
    if(extra!==0&&extra!==60) throw Error('Välj 0 eller 60 extra sekunder')
    const air=mode==='air'||mode==='airSolo'
    const live=air||mode==='live'||mode==='solo'
    const durationMs=(rules(level).seconds+extra+(n>4?30:0)+(live?events.extraSeconds:0))*1000
    const g={game:'tick',...bomb(n,previous,level),order:shuffle(indices(n)),status:'playing',
      stage:0,deadline:now+durationMs,mistakes:0}
    if(level!==undefined) g.level=level
    if(level>=3)g.grades=shuffle(grades(level))
    if(practice)g.practice=true
    if(mode==='duo'){
      g.duos=pairTurns(g.order)
      g.mix=drawExtra(previous?.mix)
      if(g.mix.last!=='none')events.init(g,previous?.events,shuffle,practice,g.mix.last==='radio')
    }else if(live)events.init(g,previous?.events,shuffle,practice||mode==='solo'||mode==='airSolo',air)
    deal(g)
    return g
  }

  // Enbart för lokal övning. I sladdövningen löser man fyra olika kort i följd.
  function exercise(module,model,now=Date.now(),previous,prop,grade=0){
    if(['blackout','finale','broadcast'].includes(module)){
      const radio=module==='broadcast'
      const g=start(2,now,radio?previous:undefined,undefined,radio?'airSolo':'solo')
      if(Number.isInteger(model)&&models[model]) g.model=model
      g.drill=module
      g.modules=[module==='finale'?'wires':'safe']
      deal(g)
      if(module!=='finale') events.reset(g,module)
      else {
        g.seats.forEach((seat,i)=>{seat.wire=i})
        events.wave(g,0,now)
      }
      return g
    }
    if(!Object.hasOwn(questions,module)&&!kits[module]) throw Error('Okänd övning')
    const g=start(module==='wires'?4:2,now)
    if(Number.isInteger(model)&&models[model]) g.model=model
    g.modules=[module]
    if(module!=='wires'&&(grade===1||grade===2))g.grades=[grade]
    if(module==='safe'){
      const requested=prop&&locks.ids.find(i=>prop==='sign'?locks.get(i).type==='range':locks.get(i).prop===prop)
      g.roomHints.lock=requested||locks.next(previous,shuffle)
    }else delete g.roomHints.lock
    deal(g)
    return g
  }

  function canInspect(g){
    const id=g.modules?.[g.stage]
    return g.status==='playing'&&(!g.live||g.live.phase==='puzzle')&&(id==='safe'||(g.level>=4&&id==='wires'))
  }

  // Åtta platser räcker för att alla ska få minst
  // en tur. Sprid både frågan och bilden även för små sällskap.
  function pairTurns(order){
    const schedule={
      2:[0,1,1,0,0,1,1,0],
      3:[0,1,2,0,1,2,0,1],
      4:[0,1,2,3,1,2,3,0],
      5:[0,1,2,3,4,0,1,2],
      6:[0,1,2,3,4,5,1,2],
      7:[0,1,2,3,4,5,6,0],
      8:[0,1,2,3,4,5,6,7]
    }[order.length]
    return indices(4).map(k=>({ask:order[schedule[2*k]],show:order[schedule[2*k+1]]}))
  }

  function deal(g){
    // Flytta ledtråden ett steg längre runt samma bord för varje nytt lås.
    const {order,stage}=g,n=order.length
    const pair=g.duos?.[stage]
    const distance=pair?(order.indexOf(pair.ask)-order.indexOf(pair.show)+n)%n:1+stage%(n-1)
    g.ready=[]
    g.seats=[]
    delete g.inspections
    delete g.proposal
    order.forEach((i,k)=>{
      g.seats[i]={
        target:order[(k+distance)%n],source:order[(k+n-distance)%n],
        attempt:0,lastWrong:null,retryAt:0
      }
    })
    // För få kort av svåraste sorten? Det aktiva paret har alltid förtur.
    const grade=g.grades?.[stage]??0
    const practiceSource=g.modules.length===1?g.seats[0].source:0
    const first=grade?(pair?.show??practiceSource):0
    puzzles(g.modules[stage],n,g.roomHints.lock,grade).forEach(({clue,question},i)=>{
      const seat=g.seats[(i+first)%n]
      seat.clue=clue
      g.seats[seat.target].question=question
    })
  }

  function expire(g,now=Date.now()){
    // Äldre sparade rum hade tre fasta lås. Behåll tiden och framstegen,
    // men byt rumsversion så att gamla knapptryckningar inte kan räknas.
    const legacy=!g.modules||!g.roomHints
    if(!g.modules){
      Object.assign(g,bomb(g.order.length,undefined,g.level))
      g.modules=['timers','radar','pairs','wires']
      if(g.status==='won'){
        g.stage=3
        g.cut=indices(g.order.length)
      }
    }else if(!g.roomHints){
      g.roomHints=hints(g.order.length,g.level)
      if(g.status==='playing'&&['safe','wires'].includes(g.modules[g.stage])){
        g.cut=[]
        deal(g)
      }
    }
    if(g.status!=='playing') return legacy
    if(now>=g.deadline){
      g.status='lost'
      g.remainingMs=0
      return true
    }
    if(events.upkeep(g,now)) return advance(g,now)
    if(typeof g.seats[0].clue==='number'){
      deal(g)
      return true
    }
    return legacy
  }

  function validChoice(module,choice,n){
    if(kits[module]){
      if(Array.isArray(choice)){
        for(let i=0;i<choice.length;i++) if(!Number.isInteger(choice[i])) return false
      }else if(!Number.isInteger(choice)) return false
      return kits[module].valid(choice)
    }
    if(module==='route') return validRoute(choice)
    const within=(value,limit)=>Number.isInteger(value)&&value>=0&&value<limit
    const sequences={signal:[3,4],switches:[4,2],safe:[3,10],gears:[3,2],fuses:[4,4],radio:[2,10]}
    if(sequences[module]){
      const [len,limit]=sequences[module]
      return Array.isArray(choice)&&choice.length===len&&indices(len).every(i=>within(choice[i],limit))
        &&(module!=='fuses'||new Set(choice).size===4)
    }
    const limits={timers:4,radar:4,pairs:pairs.length,wires:n,pressure:10,punch:9}
    return within(choice,limits[module])
  }

  const copy=value=>Array.isArray(value)?value.slice():value

  function win(g,now){
    g.status='won'
    g.remainingMs=g.deadline-now
    return true
  }
  function advance(g,now){
    if(g.stage===g.modules.length-1){
      if(!g.live) return win(g,now)
      events.wave(g,0,now)
    }else{
      g.stage++
      deal(g)
      if(g.live||g.extraTask) events.enter(g)
    }
    return true
  }
  function miss(g,i,value,seconds,now){
    const seat=g.seats[i]
    seat.attempt++
    seat.lastWrong=copy(value)
    seat.retryAt=now+retryMs
    g.mistakes++
    g.deadline-=seconds*1000
    if(g.live){
      g.live.damage+=seconds
      events.trip(g,i,now,shuffle)
    }
    return expire(g,now)
  }

  // Bara ett nytt lås eller slutresultat byter version för hela rummet.
  // Varje mobil har dessutom en egen räknare så en miss bara kostar en gång.
  function answer(g,i,value,now=Date.now()){
    if(expire(g,now)) return true
    const seat=g.seats[i]
    if(g.status!=='playing'||!Number.isInteger(i)||!seat) throw Error('Ogiltigt val')
    if(value?.event==='skip'){
      return events.trade(g,i,value,now)==='advance'?advance(g,now):false
    }
    if(g.duos){
      const pair=g.live?events.extraPair(g):g.duos[g.stage]
      if(pair.ask!==i&&!(g.live&&pair.show===i))throw Error('Det är inte din tur')
    }
    if(g.live&&value?.event){
      switch(events.act(g,i,value,now)){
        case 'won': return win(g,now)
        case 'advance': return advance(g,now)
        case 'changed': return true
        case 'miss': return miss(g,i,value.digits,rules(g.level).penalty,now)
        case 'late': return miss(g,i,'cut',2,now)
        default: return false
      }
    }
    if(g.live&&g.live.phase!=='puzzle') throw Error('Ogiltigt val')
    const {choice,attempt}=value??{}
    const module=g.modules[g.stage]
    if(!validChoice(module,choice,g.seats.length)) throw Error('Ogiltigt val')
    if(g.ready.includes(i)||attempt!==seat.attempt) throw Error('Försöket gäller inte längre')
    if(now<seat.retryAt) throw Error('Vänta lite innan du provar igen')
    if(module==='wires'&&g.cut.includes(choice)) throw Error('Sladden är redan klippt')
    const correct=solve(module,seat.question,g.seats[seat.source].clue,g.roomHints)
    if(Array.isArray(correct)?choice.length!==correct.length||!correct.every((x,j)=>choice[j]===x):choice!==correct){
      return miss(g,i,choice,rules(g.level).penalty,now)
    }
    g.ready.push(i)
    if(module==='wires'){
      if(g.live) seat.wire=choice
      else g.cut.push(choice)
    }
    if(!g.duos&&(g.ready.length<g.seats.length||g.live?.fault)) return false
    return advance(g,now)
  }

  function passOver(g,now=Date.now()){
    if(expire(g,now)) return
    events.passOver(g,now)
    advance(g,now)
  }

  function view(g,i,now=Date.now()){
    expire(g,now)
    const {status,stage,mistakes,model,seed}=g
    const state={status,stage,remainingMs:g.remainingMs??(g.deadline-now),ready:g.ready.slice(),mistakes,
      model,seed,modules:g.modules.slice(),colors:g.colors.slice(),cut:g.cut.slice()}
    if(g.level!==undefined) state.level=g.level
    const grade=g.grades?.[stage]
    if(grade&&status==='playing'&&(!g.live||g.live.phase==='puzzle')){
      state.grade=grade
      if(i===-1&&g.duos){
        const lead=guide(g.modules[stage],g.seats[g.duos[stage].ask].question)?.lead
        if(lead)state.lead=lead
      }
    }
    if(g.duos){
      state.duos=g.duos.map(pair=>({...pair}))
      const pair=events.extraPair(g)
      if(pair)state.extraTask=pair
    }
    if(g.skipped!==undefined)state.skipped=g.skipped
    const skip=events.skipView(g,i,now)
    if(skip)state.skip=skip
    if(g.live){
      const pair=state.extraTask
      if(g.mix)state.bonusSeconds=events.extraSeconds
      if(pair&&i>=0&&i!==pair.ask&&i!==pair.show){
        state.live={phase:g.live.phase,waiting:true}
      }else state.live=events.view(g,i,now)
    }
    if(g.modules[stage]==='safe'&&g.roomHints.lock&&status==='playing'&&(!g.live||g.live.phase==='puzzle'))
      state.lock=g.roomHints.lock
    if(i===-1) state.roomHints={...g.roomHints,cables:g.roomHints.cables.slice()}
    if(status!=='playing'||!Number.isInteger(i)||!g.seats[i]) return state
    const {clue,question,target,source,attempt,lastWrong,retryAt}=g.seats[i]
    if(state.live?.waiting)return state
    if(g.live&&g.live.phase!=='puzzle')return {...state,attempt,retryMs:Math.max(0,retryAt-now)}
    if(g.duos){
      const {ask,show}=g.duos[stage]
      if(i===ask) return {...state,question,source,attempt,lastWrong:copy(lastWrong),retryMs:Math.max(0,retryAt-now)}
      if(i===show) return {...state,clue:clue.slice(),target}
      return state
    }
    if(state.live?.partner){
      const id=g.modules[g.stage],card=state.live.partner
      state.live.tip=kits[id]?.tip?.(card,question)??events.tip(id,solve(id,question,card,g.roomHints),card,g.roomHints)
    }
    return {...state,clue:clue.slice(),question,target,source,attempt,lastWrong:copy(lastWrong),retryMs:Math.max(0,retryAt-now)}
  }

  return {start,settings,grades,guide,history,exercise,answer,passOver,expire,view,solve,canInspect,uvMarks,pairs,marks,wireMarks,palette,models,levels,kits,groups,categories,challenges}
})()
if(typeof module!=='undefined') module.exports=TickGame
