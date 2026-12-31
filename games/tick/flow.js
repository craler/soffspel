// Fyra småspel där hjälparen visar ett förlopp och den andre manövrerar.
// Bara slutläget skickas till värden. Rörelsen behöver ingen nätverkssynk.
const TickFlow = shuffle => {
  const ids=n=>Array.from({length:n},(_,i)=>i)
  const same=(a,b)=>Array.isArray(b)&&b.length===a.length&&a.every((x,i)=>x===b[i])
  const multiple=(n,max,min=0)=>row=>Array.isArray(row)&&row.length===n&&
    ids(n).every(i=>Number.isInteger(row[i])&&row[i]>=min&&row[i]<=max)
  const sound=(name='tap')=>globalThis.SoffSound?.effect(name)
  const button=(key,label,name=label)=>'<button type="button" data-id="'+key+'" aria-label="'+name+'">'+label+'</button>'
  const get=(el,key)=>el.querySelector('[data-id="'+key+'"]')
  const lock=label=>'<button type="button" data-id="lock" class="primary">'+label+'</button>'
  function game(id,spec){
    const {title,lead,help,hint,questions,deck,draw,mount,activate,valid,result}=spec
    const basic=questions.map((question,i)=>[question,row=>result?result(row,i):row.slice()])
    const all=[...basic,...(spec.variants||[]).flat()]
    return {title,lead,help,hint,mount,activate,valid,tip:spec.tip,ask:spec.ask,guide:spec.guide,
      deal(n,grade=0){
        const prompts=shuffle(spec.variants?.[grade-1]||basic)
        const cards=shuffle(deck.slice())
        if(!grade)return cards.slice(0,n).map((clue,i)=>({clue:clue.slice(),question:prompts[i%prompts.length][0]}))
        // Välj ett kort där regeln verkligen ändrar svaret och reglagen räcker till.
        // Slussen har i stället svårare mål bland de nio tillåtna.
        const used=new Set()
        return ids(Math.min(n,cards.length)).map(i=>{
          let [question,read]=prompts[i%prompts.length]
          const index=cards.findIndex(c=>{
            if(spec.prefer)return spec.prefer(c,grade)
            const value=read(c)
            return valid(value)&&!same(c,value)&&!used.has(value.join())&&(!spec.accept||spec.accept(value))
          })
          if(index<0)[question,read]=basic[0]
          const [card]=cards.splice(Math.max(0,index),1)
          used.add(read(card).join())
          return {clue:card.slice(),question}
        })
      },
      solve(question,clue){
        const rule=all.find(([ask])=>ask===question)
        if(!rule||!(spec.saved||deck).some(row=>same(row,clue)))return -1
        const value=rule[1](clue)
        return valid(value)?value:-1
      },
      picture(clue){
        const row=clue.map(Number)
        return '<div class="tick-picture flow-card flow-'+id+'" data-values="'+row.join(',')+'">'+draw(row)+'</div>'
      }
    }
  }

  // Rita samma mätkurva på båda skärmarna. Höjden anges i rutor.
  const graticule=`
    <path d="${ids(13).map(i=>'M'+24*i+' 0v78').join('')+ids(7).map(i=>'M0 '+(6+11*i)+'h288').join('')}" stroke="#345148"/>
    <path d="M0 39H288M144 0V78" stroke="#90a99f" stroke-width="1.25"/>
    <path d="M0 39h288" stroke="#c8dcd4" stroke-width="6" stroke-dasharray="1 5"/>
    <path d="${ids(25).map(i=>'M141 '+(6+2.75*i)+'h6').join('')}" stroke="#a9beb6"/>
    <path d="${ids(13).map(i=>'M'+24*i+' 0v4m0 70v4').join('')}" stroke="#b3c2bd" stroke-width="1.5"/>`
  function wave([cycles,height,phase]){
    const points=ids(145).map(i=>(i*2)+','+(39-11*height*Math.sin(Math.PI*(cycles*i/72+phase))).toFixed(2))
    return '<svg viewBox="0 0 288 78" preserveAspectRatio="none" role="img" aria-label="'+cycles+' varv, höjd '+height+', börjar '+(phase?'nedåt':'uppåt')+'">'+
      graticule+'<polyline points="'+points.join(' ')+'" fill="none" stroke="#85f8b5" stroke-width="2.6" stroke-linejoin="round"/>'+
      '<path d="M0 33L8 39 0 45Z" fill="#ff8c43"/>'+
      '<path class="flow-sweep" d="M2 0V78" stroke="#c7ffe6" stroke-width="1.5"/></svg>'
  }
  const waves=ids(4).flatMap(i=>ids(3).flatMap(j=>[[i+2,j+1,0],[i+2,j+1,1]]))
  const adjust=[
    ['Öka med ett varv',1,0],['Minska med ett varv',-1,0],
    ['Höj en ruta',0,1],['Sänk en ruta',0,-1]
  ]
  const tune=game('tune',{
    title:'Trimmaren',lead:'Matcha hela vågen, även hur den börjar.',
    help:'Räkna hela varv och rutor från mittlinjen till toppen. Börjar kurvan uppåt eller nedåt? Ställ in alla tre.',
    hint:'Tryck för varv, höjd och startriktning.',
    questions:['Kan du återskapa vågen?','Hur ser vågen ut spegelvänd i höjd?'],
    variants:[false,true].map(flip=>adjust.map(([task,cycles,height])=>[
      task+(flip?' och vänd startriktningen.':'.'),
      ([a,b,c])=>[a+cycles,b+height,flip?1-c:c]
    ])),
    accept:row=>!same(row,[2,1,0]),
    guide:q=>adjust.some(([task])=>q?.startsWith(task))?{
      lead:'Utgå från bilden och justera vågen.',
      help:'Räkna varven och höjden i rutor från mittlinjen till toppen. Pilen visar hur vågen börjar. Ändra bara det frågan ber om.',
      hint:'Utgå från vågen på kortet.'
    }:undefined,
    deck:waves,valid:row=>waves.some(a=>same(a,row)),
    result:([a,b,c],i)=>[a,b,i?1-c:c],
    draw:wave,
    mount(box,t,answer){
      const row=t.lastWrong?.slice()||[2,1,0]
      box.innerHTML='<div class="flow-scope"></div><div class="flow-row">'+
        ['Varv','Höjd','Start'].map((l,i)=>button('set'+i,'<span>'+l+'</span><b></b>',l)).join('')+'</div>'+lock('Lås vågen')
      function draw(){
        box.querySelector('.flow-scope').innerHTML=wave(row)
        row.forEach((v,i)=>{
          const b=get(box,'set'+i)
          b.dataset.value=v
          b.querySelector('b').textContent=i===2?(v?'↓':'↑'):v
          b.setAttribute('aria-label',['Varv','Höjd','Start'][i]+' '+(i===2?(v?'nedåt':'uppåt'):v)+', ändra')
        })
      }
      row.forEach((_,i)=>get(box,'set'+i).onclick=()=>{
        row[i]=row[i]===[5,3,1][i]?[2,1,0][i]:row[i]+1
        sound('dial');draw()
      })
      get(box,'lock').onclick=()=>answer(row.slice())
      draw()
    }
  })

  // Vatten flyttas tills en tank är tom eller den andra full.
  const capacities=[8,5,3],letters='ABC'
  const transfer=(row,i,j)=>Math.min(row[i],capacities[j]-row[j])
  function pour(row,i,j){
    const next=row.slice(),amount=transfer(row,i,j)
    next[i]-=amount;next[j]+=amount
    return next
  }

  // Gå utåt från startläget. Första vägen till ett mål är en kortaste väg.
  // Gamla rum med de längre uppdragen ska fortfarande kunna spelas färdigt.
  const routes=new Map([['8,0,0',[]]])
  const tanks=[],saved=[]
  for(const [key,path] of routes){
    if(path.length===7)continue
    const row=key.split(',').map(Number)
    for(const i of ids(3))for(const j of ids(3)){
      const next=pour(row,i,j)
      if(routes.has(next.join()))continue
      routes.set(next.join(),[...path,letters[i]+' → '+letters[j]])
      saved.push(next)
      if(path.length<4)tanks.push(next)
    }
  }

  const vessel=(v,i)=>`<span class="flow-glass" style="--step:${100/capacities[i]}%;--volume:${v/capacities[i]}"><i></i><b>${v}</b></span>`
  const sluice=game('sluice',{
    tip:clue=>'Börja med åtta liter i A. Häll '+routes.get(clue.join()).slice(0,2).join(', sedan ')+'.',
    title:'Slussen',lead:'Häll tills A, B och C har rätt antal liter.',
    help:'Be om målet i liter för A, B och C. Tryck på tanken du vill hälla från. De andra visar hur mycket de kan ta emot. Tryck på en av dem. Vattnet rinner tills den första tanken är tom eller den andra full. Upprepa tills alla mängder stämmer och tryck på Kontrollera.',
    hint:'Det rinner tills en tank är tom eller full.',
    ask:practice=>practice?'Matcha mängderna på kortet.':'Hur många liter ska A, B och C ha?',
    questions:['Hur ska vi fördela åtta liter?'],deck:tanks,saved,
    prefer:(card,grade)=>routes.get(card.join()).length>grade,
    valid:row=>multiple(3,8)(row)&&row.every((v,i)=>v<=capacities[i])&&row[0]+row[1]+row[2]===8,
    draw:row=>row.map((v,i)=>`<span><small>${letters[i]}</small>${vessel(v,i)}<em>${v} liter</em></span>`).join(''),
    mount(box,t,answer){
      let row=t.lastWrong?.slice()||[8,0,0],from=null
      const history=[]
      box.innerHTML=`<div class="flow-guide" role="status"></div>
        <div class="flow-tanks">${row.map((v,i)=>button('cup'+i,
          `<span class="flow-head">${letters[i]} <small>max ${capacities[i]} L</small></span>${vessel(v,i)}<span class="flow-tap"></span>`,letters[i])).join('')}</div>
        <div class="flow-action flow-pour">${button('undoPour','Ångra')}${button('resetPour','Börja om')}${lock('Kontrollera')}</div>`
      function paint(){
        const start=row[0]===8
        const options=ids(3).filter(i=>from===null?row[i]:i!==from&&transfer(row,from,i))
        const names=options.map(i=>letters[i]).join(' eller ')
        box.querySelector('.flow-guide').textContent=from===null?
          (start?'1. Tryck på A för att börja.':'1. Välj tank att hälla från.'):
          '2. Från '+letters[from]+' – tryck på '+names+'.'
        row.forEach((v,i)=>{
          const el=get(box,'cup'+i)
          const selected=from===i
          const amount=from===null||selected?0:transfer(row,from,i)
          const action=selected?'Avbryt':from===null?(v?'Häll från':'Tom'):amount?'+'+amount+' L':'Full'
          el.disabled=!selected&&!options.includes(i)
          el.dataset.value=v
          el.dataset.pour=selected?'from':amount?'to':''
          const description=amount?'Häll hit '+amount+' liter från '+letters[from]:action
          el.setAttribute('aria-label','Tank '+letters[i]+', '+v+' av '+capacities[i]+' liter. '+description)
          el.setAttribute('aria-pressed',selected)
          el.querySelector('b').textContent=v
          el.querySelector('.flow-tap').textContent=action
          el.querySelector('.flow-glass').style.setProperty('--volume',v/capacities[i])
        })
        get(box,'undoPour').disabled=!history.length&&from===null
        get(box,'resetPour').disabled=start&&from===null
        get(box,'lock').disabled=start||from!==null
      }
      row.forEach((_,i)=>get(box,'cup'+i).onclick=()=>{
        if(from===null){
          if(!row[i])return
          from=i
          sound('dial')
        }else if(from===i){
          from=null
          sound()
        }else{
          if(!transfer(row,from,i))return
          history.push(row)
          row=pour(row,from,i)
          from=null
          sound('lever')
        }
        paint()
      })
      get(box,'undoPour').onclick=()=>{
        if(from!==null)from=null
        else if(history.length)row=history.pop()
        sound();paint()
      }
      get(box,'resetPour').onclick=()=>{
        history.length=0
        row=[8,0,0]
        from=null
        sound('lever');paint()
      }
      get(box,'lock').onclick=()=>{if(from===null&&row[0]!==8)answer(row.slice())}
      paint()
    }
  })

  // Hjälparen läser fram nästa blinkning. Hela följden syns aldrig på kortet.
  const sequences=length=>{
    const make=path=>path.length===length?[path]:ids(4).filter(i=>path.at(-1)!==i).flatMap(i=>make([...path,i]))
    return make([])
  }
  const bulbs=()=>ids(4).map(i=>'<b>'+'ABCD'[i]+'</b>').join('')
  function replay(el){
    const row=el.dataset.values.split(',').map(Number)
    const lights=[...el.querySelectorAll('b')],ctrl=get(el,'nextFlash')
    let index=-1
    ctrl.onclick=()=>{
      index=(index+1)%row.length
      lights.forEach((node,i)=>node.classList.toggle('on',row[index]===i))
      ctrl.textContent=(index+1)+'/'+row.length+(index===row.length-1?' · Om':' · Nästa')
      el.querySelector('[role=status]').textContent=(index+1)+' av '+row.length+', '+'ABCD'[row[index]]
      sound('dial')
    }
  }
  function recorder(box,t,answer,key,keys,length,label){
    let values=[]
    box.innerHTML='<div class="flow-tape"></div>'+keys+'<div class="flow-action">'+button('backOne','Ångra')+lock(label)+'</div>'
    function paint(){
      box.querySelector('.flow-tape').innerHTML=ids(length).map(i=>'<b>'+(values[i]===undefined?'·':key[values[i]])+'</b>').join('')
      get(box,'backOne').disabled=!values.length
      get(box,'lock').disabled=values.length!==length
    }
    get(box,'backOne').onclick=()=>{values.pop();paint();sound()}
    get(box,'lock').onclick=()=>answer(values.slice())
    paint()
    return v=>{
      if(values.length===length)return
      values.push(v)
      paint();sound('lever')
    }
  }
  const tape=game('tape',{
    title:'Minnesbandet',lead:'Stega fram lamporna och spela in följden.',
    help:'Den som hjälper trycker fram en lampa i taget och säger bokstaven. Den som svarar lagrar fem tryck i den ordning frågan anger. Ni kan alltid börja om från första lampan.',
    hint:'Be om fem blinkningar. Får spelas igen.',
    questions:['Spela in signalen baklänges.','Spela in signalen i rätt ordning.'],
    variants:[
      [['Flytta första blinkningen sist.',row=>[...row.slice(1),row[0]]],
       ['Flytta sista blinkningen först.',row=>[row[4],...row.slice(0,4)]]],
      [['Spela blinkning 1, 3, 5, 2, 4.',row=>[0,2,4,1,3].map(i=>row[i])],
       ['Spela blinkning 2, 4, 1, 3, 5.',row=>[1,3,0,2,4].map(i=>row[i])]]
    ],
    deck:sequences(5),valid:multiple(5,3),result:(row,i)=>i?row.slice():row.slice().reverse(),
    draw:()=>'<div class="flow-lamps">'+bulbs()+'</div>'+button('nextFlash','Visa ljus')+'<span role="status" class="tick-sr"></span>',
    activate:replay,
    mount(box,t,answer){
      const save=recorder(box,t,answer,'ABCD','<div class="flow-row">'+ids(4).map(i=>button('key'+i,'ABCD'[i])).join('')+'</div>',5,'Spela bandet')
      ids(4).forEach(i=>get(box,'key'+i).onclick=()=>save(i))
    }
  })

  // Fånga tre hack i rätt ordning. Beräkna markör och knapptryck med samma klocka.
  const catchRows=ids(5).flatMap(i=>ids(5).flatMap(j=>ids(5).filter(k=>k!==j&&j!==i).map(k=>[i,j,k])))
  function extremes(row,highFirst){
    const [a,b,c]=row.slice().sort((x,y)=>x-y)
    return highFirst?[c,a,b]:[a,c,b]
  }
  const ratchet=game('ratchet',{
    title:'Spärrhaken',lead:'Fånga rätt tre lägen när visaren rör sig.',
    help:'Kompisen har tre lägen. Tryck på Fånga när visaren står på rätt siffra, en i taget. Missade du? Ångra. Vid reducerad rörelse kan du stega fram manuellt.',
    hint:'Fånga tre siffror i frågans ordning.',
    questions:['Fånga från vänster till höger.','Fånga från höger till vänster.'],
    accept:row=>new Set(row).size===3,
    variants:[
      [['Fånga mitten, vänster, höger.',([a,b,c])=>[b,a,c]],
       ['Fånga mitten, höger, vänster.',([a,b,c])=>[b,c,a]]],
      [['Fånga lägst, högst, sedan det som är kvar.',row=>extremes(row,false)],
       ['Fånga högst, lägst, sedan det som är kvar.',row=>extremes(row,true)]]
    ],
    deck:catchRows,valid:multiple(3,4),result:(row,i)=>i?row.slice().reverse():row.slice(),
    draw:row=>row.map(i=>'<b>'+String(i+1)+'</b>').join(''),
    mount(box,t,answer){
      const manual=matchMedia('(prefers-reduced-motion: reduce)').matches
      const track='<div class="flow-rail">'+ids(5).map(i=>'<b>'+(i+1)+'</b>').join('')+'</div>'
      const save=recorder(box,t,answer,'12345',track+'<div class="flow-action">'+(manual?button('step','Stega'):'')+button('catch','Fånga')+'</div>',3,'Lås spärren')
      const rail=box.querySelector('.flow-rail'),start=performance.now()
      let step=0
      function draw(){
        const phase=manual?step:Math.floor((performance.now()-start)/540)%8
        const current=phase<=4?phase:8-phase
        if(rail.dataset.value!==String(current)){
          rail.dataset.value=current
          Array.from(rail.children).forEach((el,i)=>el.classList.toggle('on',i===current))
          get(box,'catch').setAttribute('aria-label','Fånga '+(current+1))
        }
        return current
      }
      get(box,'catch').onclick=()=>save(draw())
      draw()
      if(manual)get(box,'step').onclick=()=>{step=(step+1)%5;draw();sound()}
      else {
        const tick=()=>{if(!rail.isConnected)return;draw();requestAnimationFrame(tick)}
        requestAnimationFrame(tick)
      }
    }
  })
  return {tune,sluice,tape,ratchet}
}
if(typeof module!=='undefined')module.exports=TickFlow
