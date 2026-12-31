// Själva kodlåset har en egen kortlek. Schemat är offentligt, men bilden
// och rummets avläsningar möts först hos värden när ett svar kontrolleras.
const TickLocks=(()=>{
  const marks=['blixten','dödskallen','lågan','timglaset']
  const order=[0,1,2,3]
  const pairs=order.flatMap(i=>order.slice(i+1).map(j=>[i,j]))
  const between=(i,j)=>marks[i]+' och '+marks[j]
  const sorted=c=>c.slice().sort((a,b)=>a-b)
  const withoutUV=(c,v)=>c.filter((_,i)=>!v.uv.includes(i))
  function nearest(card,hour,preferHigh){
    const digits=sorted(card)
    if(preferHigh)digits.reverse()
    const least=Math.min(...digits.map(x=>Math.abs(x-hour)))
    return digits.find(d=>Math.abs(d-hour)===least)
  }
  const bank={
    mark:marks.map((m,i)=>['Vilken siffra har '+m+'?',card=>card[i]]),
    rank:['lägst','näst lägst','näst högst','högst'].map((m,i)=>
      ['Vilken siffra är '+m+' på kortet?',card=>sorted(card)[i]]),
    count:[
      ['Hur många siffror är jämna?',c=>c.filter(x=>x%2===0).length],
      ['Hur många siffror är udda?',c=>c.filter(x=>x%2).length],
      ['Hur många siffror är över 4?',c=>c.filter(x=>x>4).length],
      ['Hur många siffror är under 5?',c=>c.filter(x=>x<5).length]
    ],
    diff:pairs.map(([i,j])=>['Vad skiljer '+between(i,j)+' i värde?',c=>Math.abs(c[i]-c[j])]),
    high:pairs.map(([i,j])=>['Högsta siffran av '+between(i,j)+'?',c=>Math.max(c[i],c[j])]),
    low:pairs.map(([i,j])=>['Lägsta siffran av '+between(i,j)+'?',c=>Math.min(c[i],c[j])]),
    add:pairs.map(([i,j])=>['Lägg ihop '+between(i,j)+'. Sista siffran?',c=>(c[i]+c[j])%10]),
    uv:[
      ['Vilka siffror har UV-märkena från vänster?',(c,v)=>v.uv.map(i=>c[i])],
      ['Vilka siffror har UV-märkena från höger?',(c,v)=>v.uv.map(i=>c[i]).reverse()]
    ],
    range:[
      ['Vilka är de två lägsta siffrorna?',c=>sorted(c).slice(0,2)],
      ['Vilka är de två högsta siffrorna?',c=>sorted(c).slice(2)],
      ['Vilka är de två mittersta siffrorna i storleksordning?',c=>sorted(c).slice(1,3)]
    ],
    unlit:[
      ['Av de två som saknas på väggen, vilken är störst?',(c,v)=>Math.max(...withoutUV(c,v))],
      ['Av de två som saknas på väggen, vilken är minst?',(c,v)=>Math.min(...withoutUV(c,v))]
    ],
    spread:marks.map((m,i)=>['Stryk '+m+'. Störst minus minst?',c=>{
      const rest=c.filter((_,j)=>j!==i)
      return Math.max(...rest)-Math.min(...rest)
    }]),
    compare:marks.flatMap((m,i)=>[
      ['Hur många har högre värde än '+m+'?',c=>c.filter(x=>x>c[i]).length],
      ['Hur många har lägre värde än '+m+'?',c=>c.filter(x=>x<c[i]).length]
    ]),
    turn:marks.map((m,i)=>['Ett halvt varv från '+m+' på sifferhjulet?',c=>(c[i]+5)%10]),
    clock:[
      ['Närmast timmen på vägguret? Vid lika, ta lägre.',(c,v)=>nearest(c,v.hour,false)],
      ['Närmast timmen på vägguret? Vid lika, ta högre.',(c,v)=>nearest(c,v.hour,true)]
    ],
    tracks:[
      ['Följ de tre lägsta. Börja med den lägsta.',[0,1,2]],
      ['Följ de tre högsta. Börja med den högsta.',[3,2,1]],
      ['Hoppa över den högsta. Läs resten i fallande ordning.',[2,1,0]],
      ['Hoppa över den lägsta. Läs resten i stigande ordning.',[1,2,3]]
    ].map(([text,ranks])=>[text,(c,v)=>{
      const digits=sorted(c)
      return ranks.map(r=>v.ends[v.routes[c.indexOf(digits[r])]])
    }]),
    disc:marks.flatMap((m,i)=>[
      ['Ett steg medurs från '+m+' på skivan?',(c,v)=>v.disc[(v.disc.indexOf(c[i])+1)%10]],
      ['Ett steg moturs från '+m+' på skivan?',(c,v)=>v.disc[(v.disc.indexOf(c[i])+9)%10]]
    ]),
    lamps:[
      ['Vilka siffror blinkar på väggen? Läs i turordning.',(c,v)=>v.lamps.map(i=>c[i])],
      ['Läs väggens ljus baklänges med kortet.',(c,v)=>v.lamps.map(i=>c[i]).reverse()]
    ]
  }
  const plans=[]
  function plan(type,prop,wheels,hint,help,read,rear=false){
    const tasks=bank[type], slots=wheels.split('/').map(w=>w.split(':'))
    const sources=slots.map(w=>w[0]),labels=slots.map(w=>w[1])
    plans.push({type,prop,labels,sources,hint,help,read,rear,
      prompts:tasks.map(([q])=>q),tasks})
  }
  // 0 används bara av sparade rum från före de nya låsen.
  plan('mark','plate','Kortet:Märket/Skylt:Rumsnr/Serienr:Sista','Läs skylten BEVISRUM. Vänd för serienumret.',
    'Fråga efter märket. Läs skylten och sista siffran i serienumret.',
    (x,v)=>[x,v.wall,v.last],true)

  plan('rank','holes','Kortet:Svar/Hålplåt:Hål/Hålplåt:Streck','Räkna hålen och strecken på plåten på väggen.',
    'Läs kortet i storleksordning. Räkna de runda hålen och sedan de lodräta strecken på plåten.',
    (x,v)=>[x,v.holes,v.lines])
  plan('diff','plate','Lapp:B/Kortet:Skillnad/Lapp:A','Läs B och A på kabelkortet på bordet.',
    'Läs numret vid B på lappen. Räkna större minus mindre på kompisens kort. Läs numret vid A.',
    (x,v)=>[v.b,x,v.a])
  plan('uv','uv','UV + kort:Märke 1/UV + kort:Märke 2/Bomben:Sladdar','Slå upp väggens UV-märken på kortet. Räkna sladdarna.',
    'Börja på den sida frågan anger. Översätt båda märkena med kompisens kort. Räkna sladdarna på bomben.',
    (x,v)=>[...x,v.n])
  plan('count','plate','Serienr:Sista/Kortet:Antal/Serienr:Första','Vänd bomben för serienumret. Noll är jämnt.',
    'Vänd bomben. Ta sista siffran i serienumret, kompisens antal och sedan första siffran i serienumret. Noll är jämnt.',
    (x,v)=>[v.last,x,v.first],true)
  plan('high','dials','Mätare:Vänster/Mätare:Höger/Kortet:Störst','Läs visarna på väggen från vänster.',
    'Läs av visarna från vänster till höger. Ta den större av de två efterfrågade siffrorna på kortet.',
    (x,v)=>[v.left,v.right,x])
  plan('add','date','Kortet:Ental/Datum:Månad/Serienr:Mitten','Se datumstämpeln på väggen. Vänd för serienumret.',
    'Ta sista siffran i summan, månadens nummer i stämpeln och siffran i mitten av bombens serienummer.',
    (x,v)=>[x,v.month,v.middle],true)
  plan('range','plate','Kortet:Lägre/Skylt:Rumsnr/Kortet:Högre','Sätt numret på skylten BEVISRUM mellan dem.',
    'Sortera de fyra siffrorna på kortet. Välj de två i frågan och sätt den lägre till vänster och den högre till höger. I mitten ska numret på väggskylten BEVISRUM stå.',
    (x,v)=>[x[0],v.wall,x[1]])
  plan('low','holes','Hålplåt:Streck/Kortet:Minst/Lapp:A','Räkna strecken på plåten. Läs A på kabelkortet.',
    'Räkna bara de lodräta strecken på plåten. Ta den mindre av siffrorna på kortet och läs numret vid A på lappen.',
    (x,v)=>[v.lines,x,v.a])
  plan('unlit','uv','UV + kort:Vänster/Kortet:Svar/UV + kort:Höger','Matcha väggens två UV-märken med kortet.',
    'Läs märkena på väggen från vänster med hjälp av kortet. Frågan avgör vilken av kortets andra två siffror som ska stå i mitten.',
    (x,v,c)=>[c[v.uv[0]],x,c[v.uv[1]]])
  plan('spread','dials','Kortet:Skillnad/Mätare:Skillnad/Serienr:Mitten','Ta även skillnaden mellan väggens visare. Vänd för serienumret.',
    'Ta största minus minsta av de tre kvarvarande siffrorna. Ta sedan högre minus lägre på mätarna. Läs sedan mitten av serienumret.',
    (x,v)=>[x,Math.abs(v.left-v.right),v.middle],true)
  plan('compare','date','Datum:Dag 1/Datum:Dag 2/Kortet:Antal','Läs båda siffrorna under DAG på stämpeln på väggen.',
    'Läs båda siffrorna under DAG på stämpeln, även en inledande nolla. Räkna sedan hur många av de andra märkena som stämmer med frågan.',
    (x,v)=>[Math.floor(v.day/10),v.day%10,x])
  plan('turn','plate','Bomben:Sladdar/Kortet:+5 steg/Serienr:Summa','Räkna sladdarna. Addera siffrorna bak och ta entalet.',
    'Räkna sladdarna. Ställ mitthjulet på märkets siffra och gå fem steg framåt. Efter 9 kommer 0. Lägg ihop baksidans tre siffror och behåll entalet.',
    (x,v)=>[v.n,x,(v.first+v.middle+v.last)%10],true)

  plan('clock','clock','Klocka:Minut 1/Klocka:Minut 2/Kortet:Närmast','Läs minuternas två siffror på vägguret. Jämför timmen med kortet.',
    'Läs minuterna med två siffror. Använd sedan den senast passerade heltimmen. Vid 3.40 skriver ni 4 och 0 och letar efter kortets siffra närmast 3.',
    (x,v)=>[Math.floor(v.minute/10),v.minute%10,x])
  plan('tracks','tracks','Tavlan:Spår 1/Tavlan:Spår 2/Tavlan:Spår 3','Sortera kortet. Följ märkenas spår åt höger på tavlan.',
    'Ordna märkena efter siffrorna på kortet. Följ vart och ett av de tre valda märkenas spår från vänster till höger. Behåll spåret genom korsningarna.',
    x=>x)
  plan('disc','disc','Skivan:Vid pilen/Skivan:Granne/Bomben:Sladdar','Hitta märkets siffra på skivan. Räkna sladdarna.',
    'Läs siffran vid pilen. Hitta sedan märkets siffra på skivan. Gå ett steg i riktningen som står i frågan och läs grannen. Räkna till sist sladdarna.',
    (x,v)=>[v.disc[0],x,v.n])
  plan('lamps','lamps','Kortet:Ljus 1/Kortet:Ljus 2/Kortet:Ljus 3','Matcha lamporna på väggen med kortets märken.',
    'Tre lampor tänds i tur och ordning, sedan kommer en paus. Hitta lampornas märken på kortet. Skriv siffrorna i den ordning frågan anger. Förstora tavlan för en stillbild.',
    x=>x)

  const ids=plans.map((_,i)=>i).slice(1)
  const get=id=>plans[ids.includes(id)?id:0]
  // Alla 16 låstyper får vara kvar även på högsta nivån. Efter den
  // vanliga avläsningen justeras ett eller två av de tre hjulen.
  const shifts=[[],[],[]]
  for(const sign of [-1,1])for(let i=0;i<3;i++){
    const one=[0,0,0]
    one[i]=sign
    shifts[1].push(one)
    for(let j=0;j<3;j++)if(j!==i){
      const two=one.slice()
      two[j]=-2*sign
      shifts[2].push(two)
    }
  }
  const label=n=>n<0?'−'+(-n):n>0?'+'+n:'0'
  const corrections=new Map(shifts.flat().map(row=>[row.map(label).join(' '),row]))
  function adjust(cards,grade,shuffle){
    const choices=shuffle(shifts[grade])
    return cards.map(({clue,question},i)=>({
      clue,question:question+' · Vrid '+choices[i%choices.length].map(label).join(' ')
    }))
  }
  function split(question){
    const [base,turns]=question.split(' · Vrid ')
    return {base,turns:corrections.get(turns)}
  }

  // Formuleringen som skickades ut finns kvar för redan startade rum.
  // Rubrikerna förklarar var varje hjul hämtar sin siffra, utan att läsa av rummet.
  function guide(id,full){
    const {base:question,turns}=split(full)
    const plan=get(id), labels=plan.labels.slice(), sources=plan.sources
    let prompt=question
    if(plan.type==='range'){
      const i=plan.prompts.indexOf(question)
      const ranks=[['Lägst','Näst lägst'],['Näst högst','Högst'],['Näst lägst','Näst högst']][i]
      if(ranks){
        labels[0]=ranks[0]
        labels[2]=ranks[1]
        prompt=['Vilka två siffror är lägst på kortet?','Vilka två siffror är högst på kortet?',
          'Sortera kortets siffror. Vilka två hamnar i mitten?'][i]
      }
    }else if(plan.type==='uv'){
      const reverse=question===plan.prompts[1]
      labels[0]=reverse?'Höger':'Vänster'
      labels[1]=reverse?'Vänster':'Höger'
    }else if(plan.type==='lamps'&&question===plan.prompts[1]){
      labels.reverse()
    }else if(plan.type==='count'){
      prompt=question.replace('?',' på kortet?')
    }else if(plan.type==='rank'){
      const rank=['Lägst','Näst lägst','Näst högst','Högst'][plan.prompts.indexOf(question)]
      if(rank)labels[0]=rank
    }
    return turns?{prompt,labels,sources,turns:turns.map(label)}:{prompt,labels,sources}
  }
  const history=previous=>Array.isArray(previous)?[...new Set(previous.filter(id=>ids.includes(id)))]:[]
  function next(previous,shuffle){
    const seen=history(previous)
    const last=seen.length?get(seen.at(-1)):{}
    const deck=seen.length>=ids.length?ids:ids.filter(i=>!seen.includes(i))
    const fresh=deck.filter(i=>get(i).type!==last.type&&get(i).prop!==last.prop)
    const pick=fresh.length?fresh:deck.filter(i=>i!==seen.at(-1))
    return shuffle(pick.length?pick:deck)[0]
  }
  function keep(previous,id){
    if(!ids.includes(id))return previous
    const seen=history(previous)
    // En direktlänk får visa samma föremål igen. Räkna det bara en gång.
    return [...(seen.length>=ids.length?[]:seen.filter(i=>i!==id)),id]
  }
  // Ett litet blandat hjul som stannar i samma läge efter en återanslutning.
  function permutation(n,seed){
    const digits=Array.from({length:n},(_,i)=>i)
    for(let i=n-1;i>0;i--){
      seed=(seed*2267+1031)%65521
      const j=seed%(i+1)
      ;[digits[i],digits[j]]=[digits[j],digits[i]]
    }
    return digits
  }
  // Avläsningarna är stabila över omladdning. Inget extra facit i mobilens vy.
  function values(room){
    const [first,middle,last]=Array.from(room.serial,Number),wall=Number(room.wall)
    const n=room.cables?.length,a=room.cables?.[0]+1,b=room.cables?.[1]+1
    const uv=uvMarks(room)
    const left=(first+wall)%5
    const key=Number(room.serial)+1000*wall
    // Varje spår korsar minst ett annat. Inga gemensamma ändpunkter.
    const paths=[[1,3,0,2],[2,0,3,1],[1,0,3,2],[2,3,0,1]]
    const disc=permutation(10,key)
    return {first,middle,last,wall,n,a,b,uv,
      hour:1+(key%9),minute:5*(Math.floor(key/9)%12),
      disc,routes:paths[key%paths.length],ends:disc.slice(0,4),
      lamps:permutation(4,key).slice(0,3),
      holes:1+(first+middle)%8,lines:1+(last+wall)%8,
      left,right:(left+1+(middle+last)%4)%5,day:1+Number(room.serial)%28,month:1+(wall+middle)%9}
  }
  function uvMarks(room){
    if(!/^\d{3}$/.test(room?.serial))return []
    const serial=Number(room.serial),first=serial%4
    return [first,(first+1+Math.floor(serial/4)%3)%4]
  }
  // I en redan utdelad omgång kan frågan ha en äldre formulering.
  // De äldre frågorna går att besvara men delas inte längre ut.
  const prior={9:bank.rank,10:bank.diff,11:bank.count,12:bank.add}
  function solve(question,card,room){
    if(!/^\d$/.test(room?.wall)||!/^\d{3}$/.test(room?.serial)||
       !Array.isArray(card)||card.length!==4||!card.every(d=>Number.isInteger(d)&&d>=0&&d<=9))return -1
    const pattern=get(room.lock)
    if(typeof question!=='string')return -1
    const {base,turns}=split(question)
    if(base!==question&&(!turns||question!==base+' · Vrid '+turns.map(label).join(' ')))return -1
    const same=([q])=>q===base
    const task=pattern.tasks.find(same)||prior[room.lock]?.find?.(same)
    if(!task)return -1
    const v=values(room)
    const code=pattern.read(task[1](card,v),v,card)
    if(!code.every(n=>Number.isInteger(n)&&n>=0&&n<=9))return -1
    return turns?code.map((n,i)=>(n+turns[i]+10)%10):code
  }
  return {ids,get,guide,adjust,next,keep,values,uvMarks,solve}
})()
if(typeof module!=='undefined')module.exports=TickLocks
