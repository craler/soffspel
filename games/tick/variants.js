// Nya regler för de befintliga mätarna och kodkorten. Frågan identifierar
// regeln även efter en återanslutning. Inget facit skickas till telefonerna.
const TickVariants=({shuffle,marks,names,pairs,uvMarks,validRoute})=>{
  const bank=new Map()
  const byQuestion=new Map()
  function add(id,grade,question,read,hint,help){
    if(!bank.has(id))bank.set(id,[[],[],[]])
    bank.get(id)[grade].push(question)
    byQuestion.set(question,{id,grade,read,guide:{hint,help:help||hint}})
  }

  const order=c=>[0,1,2,3].sort((a,b)=>c[a]-c[b])
  for(const [rank,word] of [[1,'som nummer två'],[2,'näst sist']]){
    add('timers',1,`Vilken bomb smäller ${word}?`,c=>order(c)[rank],
      'Be om alla fyra tiderna. Välj bokstaven.',
      'Ordna tiderna från kortast till längst. Välj den andra eller tredje tiden enligt frågan.')
  }
  for(const [skip,word,seconds] of [[0,'kortaste',20],[3,'längsta',40],[3,'längsta',25],[0,'kortaste',35]]){
    add('timers',2,`Stryk ${word} tiden. Vilken är närmast ${seconds} s?`,c=>{
      const ids=order(c)
      ids.splice(skip,1)
      return ids.sort((a,b)=>Math.abs(c[a]-seconds)-Math.abs(c[b]-seconds)||c[a]-c[b])[0]
    },'Vid lika avstånd, välj den kortare tiden.',
    'Ta bort en tid enligt frågan. Jämför avståndet till den angivna tiden för de tre andra. Vid lika avstånd vinner den kortare tiden.')
  }
  for(const [i,mark] of names.entries()){
    for(const [turn,word] of [[1,'medurs'],[3,'moturs']]){
      add('radar',1,`Ett kvarts varv ${word} från ${mark}?`,c=>(c.indexOf(marks[i])+turn)%4,
        'Hitta märket. Vrid sedan ett steg.',
        'Börja där märket sitter. Medurs är upp, höger, ner, vänster och tillbaka upp. Moturs går åt andra hållet.')
    }
    for(const [j,next] of names.entries())if(i!==j){
      add('radar',2,`Från ${mark} till ${next}. Samma hopp igen?`,c=>{
        const a=c.indexOf(marks[i]),b=c.indexOf(marks[j])
        return (b+b-a+4)%4
      },'Räkna steg medurs. Fortsätt från andra märket.',
      'Be om båda lägena. Räkna kvartsvarven medurs mellan dem. Gå lika långt till från det andra märket och lås riktningen.')
    }
  }

  const pair=(c,transform,single=false)=>pairs.indexOf(c.flatMap((m,i)=>
    (c.indexOf(m)===c.lastIndexOf(m))===single?[transform(i)]:[]).sort().join(''))
  add('pairs',1,'Vilka märken finns bara en gång?',c=>pair(c,i=>i,true),
    'Markera de två ensamma märkenas platser.')
  add('pairs',1,'Byt plats på raderna. Var är paret nu?',c=>pair(c,i=>i^2),
    'Flytta övre raden ner och nedre raden upp.')
  add('pairs',1,'Byt plats på kolumnerna. Var är paret nu?',c=>pair(c,i=>i^1),
    'Byt vänster och höger i båda raderna.')

  // Vrids kring brädets mitt. Samma omräkning fungerar på båda storlekarna.
  const rotation=(size,clockwise)=>i=>clockwise?
    (i%size)*size+size-1-Math.floor(i/size):
    (size-1-i%size)*size+Math.floor(i/size)
  for(const clockwise of [false,true]){
    const word=clockwise?'medurs':'moturs'
    const corner=clockwise?'uppe till höger':'nere till vänster'
    add('pairs',2,`Vrid ett kvarts varv ${word}. Var är paret?`,c=>pair(c,rotation(2,clockwise)),
      `Övre vänstra hörnet hamnar ${corner}.`,
      'Vrid hela bilden ett kvarts varv. Markera de nya platserna för de två likadana märkena.')
    add('route',2,`Vrid kartan ett kvarts varv ${word}. Följ B → A.`,c=>c.map(rotation(3,clockwise)).reverse(),
      `Övre vänstra hörnet hamnar ${corner}.`,
      'Vrid hela spåret runt mitten. Börja sedan på B:s nya plats och följ fem punkter till A.')
  }
  add('route',1,'Spegla spåret A → B i sidled.',c=>c.map(i=>i+2-2*(i%3)),
    'Byt vänster och höger. Mittenkolumnen är kvar.')
  add('route',1,'Spegla spåret A → B på höjden.',c=>c.map(i=>i+6-6*Math.floor(i/3)),
    'Byt översta och nedersta raden. Mitten är kvar.')

  const signal=c=>c.map(m=>marks.indexOf(m))
  add('signal',1,'Flytta första blinkningen sist.',c=>signal([c[1],c[2],c[0]]),
    'Låt de två andra behålla sin ordning.')
  add('signal',1,'Flytta sista blinkningen först.',c=>signal([c[2],c[0],c[1]]),
    'Låt de två andra behålla sin ordning.')
  for(const [a,b,word] of [[2,0,'sista och första'],[0,1,'första och andra'],[2,1,'sista och andra']]){
    add('signal',2,`Sänd märket som saknas, sedan ${word}.`,c=>
      signal([marks.find(m=>!c.includes(m)),c[a],c[b]]),'Jämför de tre blinkningarna med dina fyra knappar.',
      'Tryck först på märket som aldrig blinkade. Räkna sedan platserna i den ursprungliga följden.')
  }

  for(const [step,side,wrap] of [[1,'höger','Efter 4 kommer 1.'],[3,'vänster','Före 1 kommer 4.']]){
    add('switches',1,`Flytta alla uppåtpilar ett steg åt ${side}.`,c=>c.map((_,i)=>c[(i+4-step)%4]),
      wrap+' Fäll upp de nya numren.')
    for(const same of [true,false]){
      const compare=same?'åt samma håll som':'åt motsatt håll mot'
      add('switches',2,`Vilka pekar ${compare} grannen till ${side}?`,
        c=>c.map((x,i)=>Number((x===c[(i+step)%4])===same)),wrap+' Fäll upp dem som stämmer.',
        `Jämför varje pil med pilen till ${side}. ${wrap} Jämför alltid i originalbilden. Slå bara på de nummer som uppfyller villkoret.`)
    }
  }
  add('pressure',1,'Vilket tryck ligger mitt emellan?',([a,b])=>Math.ceil((a+b)/2),
    'Avrunda uppåt till närmaste heltal.','Lägg ihop värdena och dela med två. Ett halvt steg avrundas uppåt.')
  add('pressure',1,'Hur mycket saknas från högsta trycket till 10?',c=>10-Math.max(...c),
    'Läs båda mätarna. Ställ in det som saknas.')
  add('pressure',2,'Ta 10 minus skillnaden mellan trycken.',([a,b])=>10-Math.abs(a-b),
    'Räkna först högsta minus lägsta.')
  add('pressure',2,'Dubbla skillnaden mellan trycken.',([a,b])=>2*Math.abs(a-b),
    'Räkna högsta minus lägsta. Dubbla svaret.')

  function gears(c,direction,extra){
    return c.map((idler,i)=>{
      if(!idler)direction=1-direction
      if(i===extra)direction=1-direction
      return direction
    })
  }
  for(const [start,word] of [[0,'moturs'],[1,'medurs']]){
    for(const [gap,where] of ['A och B','B och C','C och D'].entries()){
      add('gears',1,`A går ${word}. Lägg till ett hjul mellan ${where}.`,c=>gears(c,start,gap),
        'Räkna även det extra hjulet. Ställ B, C och D.',
        'Utgå från bilden. Tänk dig ett extra litet hjul på angiven plats, även om det redan finns ett där. Varje möte vänder riktningen.')
    }
    const other=start?'moturs':'medurs'
    add('gears',2,`Jämnt antal småhjul? A går ${word}. Annars ${other}.`,
      c=>gears(c,c.filter(Boolean).length%2?1-start:start),
      'Noll är jämnt. Ställ B, C och D.',
      'Räkna alla små hjul för att avgöra hur A snurrar. Gå sedan från A till D. Varje möte med ett nytt hjul vänder riktningen.')
  }
  for(const shortest of [true,false]){
    const [first,second]=shortest?['kortast','längst']:['längst','kortast']
    const direction=shortest?1:-1
    add('fuses',1,`Växla mellan ${first} och ${second}.`,c=>{
      const [a,b,m,d]=order(c)
      return shortest?[a,d,b,m]:[d,a,m,b]
    },`Börja med den ${shortest?'kortaste':'längsta'}. Välj bland dem som är kvar.`)
    for(const even of [true,false]){
      const word=even?'Jämna':'Udda'
      add('fuses',2,`${word} längder först. ${first[0].toUpperCase()+first.slice(1)} först i varje grupp.`,
        c=>order(c).sort((a,b)=>(even?1:-1)*(c[a]%2-c[b]%2)||direction*(c[a]-c[b])),
        'Tryck på alla fyra bokstäverna.',
        'Dela längderna i jämna och udda. Sortera inom varje grupp innan du anger bokstäverna. Följ ordningen i frågan.')
    }
  }
  for(const [delta,word] of [[1,'Öka'],[-1,'Minska']]){
    add('radio',1,`${word} båda UV-siffrorna med ett.`,(c,room)=>
      uvMarks(room).map(i=>(c[i]+delta+10)%10),delta===1?'Läs från vänster på väggen. Efter 9 kommer 0.':'Läs från vänster på väggen. Före 1 kommer 0.',
      'Slå upp väggens två märken på kortet från vänster. Justera varje siffra för sig innan du ställer in kanalen.')
    const rank=delta===1?'Lägst':'Högst'
    add('radio',2,`Ta märkena som saknas på UV-väggen. ${rank} först.`,
      (c,room)=>c.filter((_,i)=>!uvMarks(room).includes(i)).sort((a,b)=>delta*(a-b)),
      'Stryk väggens två märken på kortet.',
      'Leta upp båda UV-märkena. Använd de två andra siffrorna på kortet. Ställ in den första på övre reglaget och den andra på nedre.')
  }

  // Hålkortet med knappar är alltid stilla. Spegla eller vrid bara bilden.
  // Exakt ett överlapp efter flytten. Ge i första hand ett hål som flyttas.
  const punches=[
    ['Byt vänster och höger på bilden. Vilket hål matchar?',i=>i+2-2*(i%3)],
    ['Byt översta och nedersta raden. Vilket hål matchar?',i=>i+6-6*Math.floor(i/3)],
    ['Vrid bilden ett kvarts varv medurs. Vilket hål matchar?',rotation(3,true)],
    ['Vrid bilden ett kvarts varv moturs. Vilket hål matchar?',rotation(3,false)]
  ]
  const punchRule=q=>punches.find(([text])=>q.startsWith(text+' · '))
  function answerPunch(rule,q,clue){
    const digits=q.slice(rule[0].length+3)
    if(!/^[1-9](, [1-9]){3}$/.test(digits))return -1
    const buttons=digits.split(', ').map(n=>Number(n)-1)
    const common=clue.map(rule[1]).filter(h=>buttons.includes(h))
    return new Set(buttons).size===4&&common.length===1?common[0]:-1
  }
  function punchCards(cards,grade,deck){
    const rules=shuffle(punches.slice(2*grade-2,2*grade))
    const pool=shuffle(deck.filter(card=>!cards.some(({clue})=>card.join()===clue.join())))
    return cards.map(({clue},i)=>{
      const [text,move]=rules[i%rules.length]
      const moved=clue.map(move)
      const matches=card=>card.filter(h=>moved.includes(h))
      let k=pool.findIndex(card=>{
        const match=matches(card)
        return match.length===1&&move(match[0])!==match[0]
      })
      // En spegling kan lämna tre av fyra hål stilla. I ett fullt rum
      // kan andra spelare då ha fått alla kort som matchar det fjärde.
      if(k<0)k=pool.findIndex(card=>matches(card).length===1)
      const [buttons]=pool.splice(k,1)
      return {clue,question:text+' · '+buttons.map(n=>n+1).join(', ')}
    })
  }

  // Ett kort ska gå att besvara med reglagen. Välj kort ur rätt del av
  // leken i stället för att gissa tills ett slumpförsök passar.
  function accepts(id,clue,grade){
    if(grade!==2)return true
    if(id==='signal')return new Set(clue).size===3
    if(id==='switches')return clue.some((x,i)=>x===clue[(i+1)%4])
    if(id==='pressure')return Math.abs(clue[0]-clue[1])<=4
    return true
  }
  function deal(id,cards,grade,punchDeck){
    if(id==='punch')return punchCards(cards,grade,punchDeck)
    const prompts=shuffle(bank.get(id)[grade])
    return cards.map(({clue},i)=>({clue,question:prompts[i%prompts.length]}))
  }

  const digits=(c,max=9)=>c.every(d=>Number.isInteger(d)&&d>=1&&d<=max)
  const bits=c=>c.every(d=>d===0||d===1)
  const valid={
    timers:c=>c.length===4&&digits(c,59)&&new Set(c).size===4,
    radar:c=>c.length===4&&c.every(m=>marks.includes(m))&&new Set(c).size===4,
    pairs:c=>c.length===4&&c.every(m=>marks.includes(m))&&new Set(c).size===3,
    signal:c=>c.length===3&&c.every(m=>marks.includes(m)),
    route:validRoute,
    gears:c=>c.length===3&&bits(c),
    switches:c=>c.length===4&&bits(c),
    pressure:c=>c.length===2&&digits(c)&&c[0]!==c[1],
    punch:c=>c.length===4&&new Set(c).size===4&&c.every(i=>Number.isInteger(i)&&i>=0&&i<9),
    fuses:c=>c.length===4&&digits(c)&&new Set(c).size===4,
    radio:(c,r)=>c.length===4&&digits(c)&&new Set(c).size===4&&uvMarks(r).length===2
  }
  function solve(id,question,clue,room){
    const punch=id==='punch'&&punchRule(question)
    const rule=byQuestion.get(question)
    if(!punch&&rule?.id!==id)return
    if(!valid[id](clue,room))return -1
    if(punch)return answerPunch(punch,question,clue)
    if(!accepts(id,clue,rule.grade))return -1
    return rule.read(clue,room)
  }
  function guide(id,question){
    const punch=id==='punch'&&punchRule(question)
    if(punch)return {prompt:punch[0],hint:'Håll knappkortet stilla.',
      help:'Flytta bara hålen på bilden. Välj sedan det enda hål som stämmer med en knapp på ditt kort.'}
    const rule=byQuestion.get(question)
    if(rule?.id===id)return rule.guide
  }
  return {deal,accepts,solve,guide}
}
if(typeof module!=='undefined')module.exports=TickVariants
