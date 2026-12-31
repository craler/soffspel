import {test} from 'node:test'
import assert from 'node:assert/strict'
import Game from '../games/tick/game.js'
import Locks from '../games/tick/locks.js'

test('Alla sexton lås går att läsa från rummets föremål och kompisens kort',()=>{
  const card=[8,1,6,0],hints={serial:'975',wall:'6',cables:[3,0,1,2]}
  // 975 mod 4 = 3, nästa UV-märke är 0. Plåten har 1 hål och 4 streck.
  // Vänster mätare står på 0, höger på 1. Datum 24/05.
  const cases=[
    ['Vilken siffra är näst högst på kortet?',[6,1,4]],
    ['Vad skiljer blixten och lågan i värde?',[1,2,4]],
    ['Vilka siffror har UV-märkena från höger?',[8,0,4]],
    ['Hur många siffror är jämna?',[5,3,9]],
    ['Högsta siffran av dödskallen och lågan?',[0,1,6]],
    ['Lägg ihop blixten och lågan. Sista siffran?',[4,5,7]],
    ['Vilka är de två mittersta siffrorna i storleksordning?',[1,6,6]],
    ['Lägsta siffran av lågan och timglaset?',[4,0,4]],
    ['Av de två som saknas på väggen, vilken är minst?',[0,1,8]],
    ['Stryk dödskallen. Störst minus minst?',[8,1,7]],
    ['Hur många har högre värde än lågan?',[2,4,1]],
    ['Ett halvt varv från blixten på sifferhjulet?',[4,3,1]],
    // Vägguret står på 1.35. Spåren 0,1,2,3 går till 1,7,3,6.
    ['Närmast timmen på vägguret? Vid lika, ta lägre.',[3,5,1]],
    ['Följ de tre lägsta. Börja med den lägsta.',[6,7,3]],
    // Skivan är 3 6 1 7 0 4 9 8 2 5. Lamporna tänds i ordningen 1,0,2.
    ['Ett steg medurs från timglaset på skivan?',[3,4,4]],
    ['Läs väggens ljus baklänges med kortet.',[6,8,1]]
  ]
  assert.equal(cases.length,Locks.ids.length)
  for(const [j,[question,code]] of cases.entries()){
    const room={...hints,lock:j+1}
    assert.ok(Locks.get(room.lock).prompts.includes(question))
    assert.deepEqual(Game.solve('safe',question,card,room),code,'Lås '+room.lock)
    assert.equal(Game.solve('safe','Vilken siffra har timglaset?',card,room),-1)
    assert.equal(Game.solve('safe',question,card),-1)
    assert.equal(Game.solve('safe',question,[8,1,6],room),-1)
  }
  assert.deepEqual(Game.solve('safe','Vilken siffra har timglaset?',card,hints),[0,6,5])
})

test('Varje formulering fungerar även med nollor, två sladdar eller åtta spelare',()=>{
  for(const serial of ['012','108','728','920','980'])for(const n of [2,3,8])for(const id of Locks.ids){
    const room={serial,wall:'0',cables:Array.from({length:n},(_,i)=>n-1-i),lock:id}
    const p=Locks.get(id)
    assert.equal(p.labels.length,3)
    const card=Object.freeze([0,5,2,8])
    for(const text of p.prompts){
      const code=Game.solve('safe',text,card,room)
      assert.equal(code.length,3)
      assert.ok(code.every(x=>Number.isInteger(x)&&x>=0&&x<=9))
    }
  }
})

test('Öva igen ger sexton olika lås och hoppar över förra när leken blandas om',t=>{
  t.mock.method(Math,'random',()=>0)
  let history=[],last
  for(let turn=0;turn<3*Locks.ids.length;turn++){
    const g=Game.exercise('safe',0,1,history),hand=Game.view(g,0,1)
    assert.notEqual(hand.lock,last)
    last=hand.lock
    history=Locks.keep(history,hand.lock)
    assert.equal(history.length,turn%Locks.ids.length+1)
    assert.equal(new Set(history).size,history.length)
    assert.equal(hand.roomHints,undefined)
    assert.equal(hand.lock,g.roomHints.lock)
    for(const i of [1,0]){
      const p=Game.view(g,i,1)
      const code=Game.solve('safe',p.question,g.seats[p.source].clue,g.roomHints)
      Game.answer(g,i,{choice:code,attempt:0},1)
    }
    assert.equal(g.status,'won')
  }
})

test('Rummet förbrukar bara en låsvariant när kodlåset ingår, oavsett spelläge',()=>{
  let history,seen=[]
  for(let j=0;j<15*Locks.ids.length;j++){
    const g=Game.start(2+j%7,0,history,1+j%5,[undefined,'duo','live'][j%3])
    history=JSON.parse(JSON.stringify(Game.history(g,history)))
    if(g.modules.includes('safe'))seen.push(g.roomHints.lock)
    else assert.equal(g.roomHints.lock,undefined)
    assert.deepEqual(history.locks||[],seen)
  }
  assert.deepEqual(seen.sort((a,b)=>a-b),Locks.ids)
})

test('Alla varianter har egna frågor och redan utdelade frågor fungerar fortfarande',()=>{
  const texts=Locks.ids.flatMap(i=>Locks.get(i).prompts)
  assert.equal(new Set(texts).size,texts.length)
  assert.ok(texts.every(q=>!q.startsWith('Vilken siffra har ')))
  const old=[
    ['Vilken siffra är näst lägst på kortet?',[0,1,8]],
    ['Vad skiljer dödskallen och timglaset i värde?',[1,1,7]],
    ['Hur många siffror är under 5?',[2,4,2]],
    ['Lägg ihop blixten och timglaset. Sista siffran?',[4,8,1]]
  ]
  old.forEach(([q,expected],i)=>{
    const room={serial:'975',wall:'6',cables:[3,0,1,2],lock:i+9}
    assert.deepEqual(Game.solve('safe',q,[8,1,6,0],room),expected)
    assert.ok(!Locks.get(room.lock).prompts.includes(q))
  })
})

test('Ur, skiva, spår och lampor kan alltid läsas och går att återskapa',()=>{
  const times=new Set(),orders=new Set(),layouts=new Set(),wheels=new Set()
  for(let serial=0;serial<1000;serial++){
    const room={serial:String(serial).padStart(3,'0'),wall:'2',cables:[0,1]}
    const v=Locks.values(room)
    assert.deepEqual(Locks.values(structuredClone(room)),v)
    assert.ok(v.hour>=1&&v.hour<=9&&v.minute%5===0&&v.minute>=0&&v.minute<=55)
    assert.deepEqual(v.disc.slice().sort(),[0,1,2,3,4,5,6,7,8,9])
    assert.deepEqual(v.routes.slice().sort(),[0,1,2,3])
    assert.equal(new Set(v.ends).size,4)
    assert.equal(new Set(v.lamps).size,3)
    assert.ok(v.lamps.every(i=>i>=0 && i<4))
    times.add(v.hour+'-'+v.minute)
    orders.add(v.lamps.join(''))
    layouts.add(v.routes.join(''))
    wheels.add(v.disc.join(''))
  }
  assert.equal(times.size,108)
  assert.equal(orders.size,24)
  assert.ok(layouts.size>=4)
  assert.ok(wheels.size>800)
})

test('Timmen avrundas nedåt och skivan går att följa förbi pilen i båda riktningar',()=>{
  const room={serial:'975',wall:'6',cables:[3,0,1,2]}
  const answer=(i,j,c)=>Locks.solve(Locks.get(i).prompts[j],c,{...room,lock:i})
  assert.deepEqual(answer(13,0,[4,0,7,2]),[3,5,0])
  assert.deepEqual(answer(13,1,[4,0,7,2]),[3,5,2])
  assert.deepEqual(answer(15,0,[5,2,1,3]),[3,3,4])
  assert.deepEqual(answer(15,1,[3,6,1,2]),[3,5,4])
  assert.deepEqual(answer(16,0,[8,1,6,0]),[1,8,6])
})

test('Direktövning styr första låset, sedan fortsätter samma kortlek',()=>{
  let history=[]
  for(const prop of ['tracks','disc','tracks','lamps','clock']){
    const g=Game.exercise('safe',0,1,history,prop)
    assert.equal(Locks.get(g.roomHints.lock).prop,prop)
    history=Locks.keep(history,g.roomHints.lock)
  }
  assert.equal(history.length,4)
  while(history.length<Locks.ids.length){
    const g=Game.exercise('safe',0,1,history)
    assert.ok(!history.includes(g.roomHints.lock))
    history=Locks.keep(history,g.roomHints.lock)
  }
  assert.deepEqual(history.sort((a,b)=>a-b),Locks.ids)
})

test('Varje lås kan lösas via rätt mobil efter återanslutning i alla tre lägen med 2–8 spelare',t=>{
  // Låt korten ligga i ordning. Kodlåset får då första platsen i omgången.
  t.mock.method(Math,'random',()=>.99999)
  for(const id of Locks.ids)for(const mode of [undefined,'duo','live'])for(let n=2;n<=8;n++){
    const deck={locks:Locks.ids.filter(i=>i!==id),remaining:['safe','pressure','route']}
    const g=Game.start(n,0,deck,4,mode)
    const tv=Game.view(g,-1,1)
    assert.equal(tv.modules[0],'safe')
    assert.equal(tv.roomHints.lock,id)
    const again=JSON.parse(JSON.stringify(g))
    const phones=Array.from({length:n},(_,i)=>Game.view(again,i,2))
    assert.ok(phones.every(p=>!p.roomHints&&p.lock===id))
    const active=phones.flatMap((p,i)=>p.question?[i]:[])
    assert.equal(active.length,mode==='duo'?1:n)
    for(const i of active){
      const p=phones[i],helper=phones[p.source]
      assert.notEqual(i,p.source)
      assert.equal(helper.target,i)
      const [base,turns]=p.question.split(' · Vrid ')
      assert.ok(Locks.get(id).prompts.includes(base))
      const wheel=Locks.guide(id,p.question)
      assert.equal(wheel.turns.filter(x=>x!=='0').length,p.grade)
      assert.equal(wheel.turns.join(' '),turns)
      const choice=Game.solve('safe',p.question,helper.clue,tv.roomHints)
      const action={choice,attempt:p.attempt}
      Game.answer(again,i,action,3)
      if(!again.stage)assert.throws(()=>Game.answer(again,i,action,4),/inte längre/)
    }
    assert.equal(again.stage,1)
    assert.equal(again.mistakes,0)
    assert.equal(Game.view(again,0,5).lock,undefined)
  }
})

test('Varje hjul visar en källa och uppgiften utan att hämta ett privat kort',()=>{
  for(const id of [0,...Locks.ids]){
    const plan=Locks.get(id)
    const labels=plan.labels.slice()
    for(const text of plan.prompts){
      const guide=Locks.guide(id,text)
      assert.equal(guide.sources.length,3)
      assert.equal(guide.labels.length,3)
      assert.ok(guide.sources.every(x=>x&&x!=='Vägg'))
      assert.ok(guide.labels.every(x=>x&&x!=='Vägg'))
      assert.ok(guide.prompt.length>0)
    }
    assert.deepEqual(plan.labels,labels)
  }
  const plan=Locks.get(7)
  const [low,high,middle]=plan.prompts.map(q=>Locks.guide(7,q))
  assert.deepEqual(low.labels,['Lägst','Rumsnr','Näst lägst'])
  assert.deepEqual(high.labels,['Näst högst','Rumsnr','Högst'])
  assert.deepEqual(middle.labels,['Näst lägst','Rumsnr','Näst högst'])
  assert.match(low.prompt,/kortet/)
  assert.match(plan.hint,/BEVISRUM/)
  assert.deepEqual(low.sources,['Kortet','Skylt','Kortet'])
  assert.deepEqual(Locks.solve(plan.prompts[0],[9,7,2,0],{lock:7,wall:'6',serial:'012'}),[0,6,2])
  assert.equal(Game.exercise('safe',0,1000,[],'sign').roomHints.lock,7)
  assert.deepEqual(Locks.guide(3,Locks.get(3).prompts[1]).labels,['Höger','Vänster','Sladdar'])
  assert.deepEqual(Locks.guide(16,Locks.get(16).prompts[1]).labels,['Ljus 3','Ljus 2','Ljus 1'])
})
