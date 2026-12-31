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
  function plan(type,prop,labels,hint,help,read,rear=false){
    const tasks=bank[type]
    plans.push({type,prop,labels:labels.split('/'),hint,help,read,rear,
      prompts:tasks.map(([q])=>q),tasks})
  }
  // 0 används bara av sparade rum från före de nya låsen.
  plan('mark','plate','Märke/Vägg/Sista bak','Märke · Vägg · Sista siffran på baksidan',
    'Fråga efter märket. Läs skylten och sista siffran i serienumret.',
    (x,v)=>[x,v.wall,v.last],true)

  plan('rank','holes','Kortet/Hål/Streck','Svaret · Räkna hål och streck på väggen',
    'Läs kortet i storleksordning. Räkna de runda hålen och sedan de lodräta strecken på plåten.',
    (x,v)=>[x,v.holes,v.lines])
  plan('diff','plate','B/Kortet/A','Kabelkort B · Skillnad · Kabelkort A',
    'Läs numret vid B på lappen. Räkna större minus mindre på kompisens kort. Läs numret vid A.',
    (x,v)=>[v.b,x,v.a])
  plan('uv','uv','UV 1/UV 2/Sladdar','Två märken på väggen · Antal sladdar',
    'Börja på den sida frågan anger. Översätt båda märkena med kompisens kort. Räkna sladdarna på bomben.',
    (x,v)=>[...x,v.n])
  plan('count','plate','Sista bak/Antal/Först bak','Baksidan · Svaret · Baksidan',
    'Vänd bomben. Ta sista siffran i serienumret, kompisens antal och sedan första siffran i serienumret. Noll är jämnt.',
    (x,v)=>[v.last,x,v.first],true)
  plan('high','dials','Vänster/Höger/Kortet','Läs båda mätarna på väggen · Svaret',
    'Läs av visarna från vänster till höger. Ta den större av de två efterfrågade siffrorna på kortet.',
    (x,v)=>[v.left,v.right,x])
  plan('add','date','Kortet/Månad/Mitt bak','Ental · Månad på väggen · Mitten bak',
    'Ta sista siffran i summan, månadens nummer i stämpeln och siffran i mitten av bombens serienummer.',
    (x,v)=>[x,v.month,v.middle],true)
  plan('range','plate','Lägre/Vägg/Högre','Lägre av de två · Vägg · Högre av de två',
    'Sortera kompisens fyra siffror och välj de två som frågan gäller. Sätt väggens siffra mellan dem, med den lägre först.',
    (x,v)=>[x[0],v.wall,x[1]])
  plan('low','holes','Streck/Kortet/A','Streck på väggen · Svaret · Kabelkort A',
    'Räkna bara de lodräta strecken på plåten. Ta den mindre av siffrorna på kortet och läs numret vid A på lappen.',
    (x,v)=>[v.lines,x,v.a])
  plan('unlit','uv','UV vänster/Kortet/UV höger','Vänster UV · Svaret · Höger UV',
    'Läs märkena på väggen från vänster med hjälp av kortet. Frågan avgör vilken av kortets andra två siffror som ska stå i mitten.',
    (x,v,c)=>[c[v.uv[0]],x,c[v.uv[1]]])
  plan('spread','dials','Kortet/Mätare/Mitt bak','Skillnad på kortet · Skillnad på väggen · Mitten bak',
    'Ta största minus minsta av de tre kvarvarande siffrorna. Ta sedan högre minus lägre på mätarna. Läs sedan mitten av serienumret.',
    (x,v)=>[x,Math.abs(v.left-v.right),v.middle],true)
  plan('compare','date','Dag 1/Dag 2/Antal','Dagens två siffror på väggen · Svaret',
    'Läs båda siffrorna under DAG på stämpeln, även en inledande nolla. Räkna sedan hur många av de andra märkena som stämmer med frågan.',
    (x,v)=>[Math.floor(v.day/10),v.day%10,x])
  plan('turn','plate','Sladdar/Kortet/Summa','Antal sladdar · Svaret · Summans sista siffra bak',
    'Räkna sladdarna. Ställ mitthjulet på märkets siffra och gå fem steg framåt. Efter 9 kommer 0. Lägg ihop baksidans tre siffror och behåll entalet.',
    (x,v)=>[v.n,x,(v.first+v.middle+v.last)%10],true)

  plan('clock','clock','Min 1/Min 2/Kortet','Minuternas två siffror · Närmast timmen',
    'Läs minuterna med två siffror. Använd sedan den senast passerade heltimmen. Vid 3.40 skriver ni 4 och 0 och letar efter kortets siffra närmast 3.',
    (x,v)=>[Math.floor(v.minute/10),v.minute%10,x])
  plan('tracks','tracks','Spår 1/Spår 2/Spår 3','Sortera kortet · Följ tre spår på väggen',
    'Ordna märkena efter siffrorna på kortet. Följ vart och ett av de tre valda märkenas spår från vänster till höger. Behåll spåret genom korsningarna.',
    x=>x)
  plan('disc','disc','Pil/Granne/Sladdar','Under pilen · Ett steg på skivan · Antal sladdar',
    'Läs siffran vid pilen. Hitta sedan märkets siffra på skivan. Gå ett steg i riktningen som står i frågan och läs grannen. Räkna till sist sladdarna.',
    (x,v)=>[v.disc[0],x,v.n])
  plan('lamps','lamps','Ljus 1/Ljus 2/Ljus 3','Se lamporna tändas · Läs märkena på kortet',
    'Tre lampor tänds i tur och ordning, sedan kommer en paus. Hitta lampornas märken på kortet. Skriv siffrorna i den ordning frågan anger. Förstora tavlan för en stillbild.',
    x=>x)

  const ids=plans.map((_,i)=>i).slice(1)
  const get=id=>plans[ids.includes(id)?id:0]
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
    const same=([q])=>q===question
    const task=pattern.tasks.find(same)||prior[room.lock]?.find?.(same)
    if(!task)return -1
    const v=values(room)
    const code=pattern.read(task[1](card,v),v,card)
    return code.every(n=>Number.isInteger(n)&&n>=0&&n<=9)?code:-1
  }
  return {ids,get,next,keep,values,uvMarks,solve}
})()
if(typeof module!=='undefined')module.exports=TickLocks
