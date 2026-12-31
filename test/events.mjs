import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
import TickGame from '../games/tick/game.js'
import TickEvents from '../games/tick/events.js'

function team(n=4,level,mode='live'){
  let now=1000
  const room=new Room(()=>now)
  const people=Array.from({length:n},(_,i)=>i)
  const keys=people.map(i=>room.join('Spelare '+i))
  const act=(op,i,value,version=room.version)=>room.act({op,key:i===-1?room.host:keys[i],value,version})
  const start=()=>act('start',-1,{game:'tick',mode,level}).tick
  const see=(i=-1)=>act('poll',i).tick
  const send=(i,value,version)=>act('tick',i,value,version).tick
  const hit=(i,event,options={},version)=>send(i,{event,...options},version)
  function answer(i){
    const t=see(i)
    return send(i,{choice:TickGame.solve(t.modules[t.stage],t.question,see(t.source).clue,see().roomHints),attempt:t.attempt})
  }
  const solve=()=>people.forEach(answer)
  function illuminate(index){
    const {lamp,seq}=see().live,[x,y]=TickEvents.points[index]
    return hit(lamp,'aim',{seq:seq+1,x,y})
  }
  function blackout(){
    const {caller,tiles}=see().live
    const order=see(caller).live.order.map(mark=>tiles.findIndex(p=>p.mark===mark))
    assert.ok(order.includes(TickEvents.drawer))
    const result=order.map(j=>tiles[j].pair).join('')
    const code=i=>see(i).live.positions.map(k=>result[k]).join('')
    return {order,code,solveBlackout(){
      hit(caller,'pickup')
      order.forEach(illuminate)
      for(const i of people){
        if(!see(i).live.positions?.length) continue
        hit(i,'code',{digits:code(i),attempt:see(i).attempt})
      }
    }}
  }
  function finale(){
    while(see().live.phase!=='signal'){
      if(see().live.phase==='blackout') blackout().solveBlackout()
      else solve()
    }
  }
  const wait=ms=>{now+=ms}
  return {room,people,act,start,see,send,hit,answer,solve,illuminate,blackout,finale,wait}
}

for(let n=2;n<=8;n++){
  test('Händelser med '+n+' spelare · privata ledtrådar, två lag och ett klipp var',()=>{
    const {start,see,people,solve,hit,illuminate,blackout,wait,room}=team(n)
    assert.equal(start().remainingMs,n>4?300000:270000)
    assert.equal(see().live.phase,'puzzle')
    solve()
    const {caller,lamp,tiles,slots}=see().live
    assert.notEqual(caller,lamp)
    assert.equal(see().live.phase,'blackout')
    assert.equal(tiles.length,6)
    assert.equal(new Set(tiles.map(t=>t.pair)).size,6)
    assert.equal(new Set([caller,lamp,...slots]).size,n)
    for(const i of [-1,...people]){
      const {live,question,clue}=see(i)
      assert.equal(question,undefined)
      assert.equal(clue,undefined)
      assert.equal('tiles' in live,i===-1)
      assert.equal('beam' in live,i===-1||i===lamp)
      assert.equal('call' in live,i===caller)
      assert.equal('order' in live,i===caller)
    }
    const {order,code}=blackout()
    const stale=room.version
    const last=order.at(-1)
    hit(caller,'pickup')
    order.slice(0,2).forEach(illuminate)
    for(const i of new Set(slots)){
      const digits=code(i)
      assert.ok(digits.length>0)
      hit(i,'code',{digits,attempt:0})
      assert.throws(()=>hit(i,'code',{digits,attempt:0}))
    }
    assert.equal(see().live.phase,'blackout')
    illuminate(last)
    assert.equal(see().live.phase,'puzzle')
    assert.throws(()=>hit(caller,'pickup',{},stale))
    for(let i=1;i<=3;i++){
      assert.equal(see().stage,i)
      assert.equal(see().cut.length,0)
      solve()
    }
    const cutBy=new Set(),helped=new Set()
    for(let wave=0;wave<2;wave++){
      const {holders,reader,cutters}=see().live
      assert.equal(see().live.wave,wave)
      assert.equal(new Set([reader,...holders,...cutters]).size,n)
      assert.ok(holders.length>=1)
      assert.ok(!cutters.includes(reader))
      const here=room.version
      assert.throws(()=>hit(cutters[0],'cut',{attempt:0}))
      wait(1500)
      for(const i of holders){
        helped.add(i)
        hit(i,'steady')
      }
      helped.add(reader)
      assert.throws(()=>hit(cutters[0],'steady'))
      assert.throws(()=>hit(reader,'cue'))
      wait(1510)
      hit(reader,'cue')
      for(const i of [-1,...people]){
        const v=see(i).live
        assert.equal('dialMs' in v,i===reader)
        assert.equal('wire' in v,cutters.includes(i))
        assert.equal('cueMs' in v,cutters.includes(i))
      }
      for(const i of cutters){
        const index=see(i).live.wire
        hit(i,'cut',{attempt:0})
        cutBy.add(i)
        assert.ok(see().cut.includes(index))
        assert.throws(()=>hit(i,'cut',{attempt:0},here))
      }
      assert.equal(room.version,here+1)
    }
    assert.equal(helped.size,n)
    assert.equal(cutBy.size,n)
    assert.equal(see().status,'won')
    assert.equal(see().mistakes,0)
    assert.equal(new Set(see().cut).size,n)
  })
}

test('Varje samtal används en gång per kortlek och telefonen byter ägare',()=>{
  const {start,solve,see,act}=team(2)
  let calls=new Set(),last,phone
  for(let turn=0;turn<33;turn++){
    if(turn%8===0) calls=new Set()
    start()
    solve()
    if(turn%2===1){
      assert.equal(see().live.phase,'puzzle')
      solve()
    }
    const {caller}=see().live
    const {call,order}=see(caller).live
    assert.equal(new Set(order).size,3)
    assert.ok(!calls.has(call))
    assert.notEqual(last,call)
    assert.notEqual(phone,caller)
    calls.add(call)
    last=call
    phone=caller
    act('reset',-1)
  }
})

test('Tidsauktion kräver en till spelare och kan bara debitera en gång per moment',()=>{
  const {start,see,hit,wait,solve}=team()
  start()
  assert.throws(()=>hit(1,'buy',{bid:0}))
  hit(0,'propose',{bid:0})
  assert.throws(()=>hit(0,'buy',{bid:1}))
  wait(15001)
  assert.equal(see().live.proposal,undefined)
  assert.throws(()=>hit(1,'buy',{bid:1}))
  hit(0,'propose',{bid:1})
  hit(1,'decline',{bid:2})
  assert.throws(()=>hit(2,'buy',{bid:2}))
  hit(1,'propose',{bid:3})
  const before=see().remainingMs
  hit(2,'buy',{bid:4})
  assert.throws(()=>hit(3,'buy',{bid:4}))
  assert.throws(()=>hit(3,'propose',{bid:5}))
  assert.equal(see().remainingMs,before-15000)
  assert.equal(see().live.spent,15)
  assert.equal(see().live.partner,undefined)
  assert.deepEqual(see(2).live.partner,see(see(2).source).clue)
  solve()
  assert.equal(see().live.help,false)
  assert.equal(see(2).live.partner,undefined)
  wait(see().remainingMs-15000)
  assert.throws(()=>hit(0,'propose',{bid:see().live.bid}))
  assert.equal(see().remainingMs,15000)
})

test('Sena, dubbla och felriktade lampmeddelanden kan inte flytta ljuset eller ta tid',()=>{
  const {start,see,hit,solve,illuminate,room,act,blackout}=team(8)
  start()
  solve()
  const {caller,lamp}=see().live
  const {code}=blackout()
  const version=room.version
  const before=see().remainingMs
  illuminate(3)
  assert.throws(()=>hit(caller,'aim',{seq:2,x:12,y:14}))
  assert.throws(()=>hit(lamp,'pickup'))
  assert.throws(()=>hit(lamp,'aim',{seq:1,x:12,y:14}))
  assert.throws(()=>hit(lamp,'aim',{seq:2,x:Infinity,y:8}))
  assert.throws(()=>hit(lamp,'aim',{seq:2,x:null,y:8}))
  assert.throws(()=>hit(lamp,'code',{digits:code(lamp),attempt:0}))
  assert.deepEqual(see().live.beam,TickEvents.points[3])
  assert.equal(see().remainingMs,before)
  act('reset',-1)
  act('start',-1)
  assert.throws(()=>hit(lamp,'aim',{seq:2,x:12,y:14},version))
  assert.equal(act('poll',-1).tick,undefined)
})

test('Kodmisstag och missad signal kostar olika mycket. Dubbeltryck är ofarliga',()=>{
  const {start,see,hit,solve,blackout,finale,wait}=team(3,4)
  start()
  solve()
  const i=see().live.slots[0],digits=blackout().code(i)
  const bad={digits:digits.replace(/^\d/,d=>String((+d+1)%10)),attempt:0}
  const before=see().remainingMs
  hit(i,'code',bad)
  assert.throws(()=>hit(i,'code',bad))
  assert.equal(see().remainingMs,before-10000)
  wait(1000)
  finale()
  const {holders,reader,cutters}=see().live
  wait(1399)
  assert.throws(()=>hit(holders[0],'steady'))
  wait(1)
  holders.forEach(j=>hit(j,'steady'))
  hit(cutters[0],'cut',{attempt:0})
  assert.equal(see().live.damage,12)
  assert.equal(see().mistakes,2)
  wait(1700)
  assert.throws(()=>hit(cutters[0],'cut',{attempt:0}))
  hit(cutters[0],'cut',{attempt:1})
  assert.equal(see().cut.length,1)
  wait(6000)
  assert.equal(see(reader).live.dialMs,7700)
})

test('Flera hållare tappar kontakten efter sex sekunder och kan synka om',()=>{
  const {start,see,hit,finale,wait}=team(8)
  start()
  finale()
  const {holders,reader,cutters}=see().live
  wait(1400)
  holders.forEach(i=>hit(i,'steady'))
  wait(4100)
  hit(holders[1],'steady')
  wait(2000)
  assert.equal(see(reader).live.dialMs,undefined)
  assert.throws(()=>hit(cutters[0],'cut',{attempt:0}))
  holders.forEach(i=>hit(i,'steady'))
  assert.equal(see(reader).live.dialMs,0)
  wait(920)
  assert.equal(TickEvents.dial(920,false).open,false)
  hit(reader,'propose',{bid:0})
  hit(holders[1],'buy',{bid:1})
  assert.equal(TickEvents.dial(920,true).open,true)
  hit(cutters[0],'cut',{attempt:0})
  assert.equal(see().cut.length,1)
})

for(const auto of [true,false]){
  test('En kedjereaktion bryter ljuset. '+(auto?'Reservkraften tar över.':'Rätt mobil återställer tre brytare.'),()=>{
    const {start,see,hit,solve,blackout,send,room,people,answer,wait}=team()
    start()
    solve()
    blackout().solveBlackout()
    solve()
    solve()
    const t=see(0)
    const expected=TickGame.solve('wires',t.question,see(t.source).clue,see().roomHints)
    const bad={choice:(expected+1)%people.length,attempt:0}
    send(0,bad)
    assert.throws(()=>send(0,bad))
    const {operator,sequence}=see().live.fault
    assert.equal(operator,t.source)
    assert.equal(see(operator).live.fault.sequence,undefined)
    assert.equal(see(0).live.fault.serial,undefined)
    assert.equal(see().live.damage,5)
    wait(1100)
    people.forEach(answer)
    assert.equal(see().ready.length,4)
    assert.equal(see().live.phase,'puzzle')
    const version=room.version
    if(auto) wait(11000)
    else {
      assert.throws(()=>hit(0,'restore',{key:sequence[0],serial:0}))
      hit(operator,'restore',{key:sequence[1],serial:0})
      assert.throws(()=>hit(operator,'restore',{key:sequence[0],serial:0}))
      sequence.forEach((key,j)=>hit(operator,'restore',{key,serial:j+1}))
    }
    assert.equal(see().live.phase,'signal')
    assert.equal(see().live.fault,undefined)
    assert.equal(room.version,version+1)
    assert.throws(()=>hit(operator,'restore',{key:1,serial:4},version))
  })
}
test('Ingen genväg till sololäget i ett delat rum och inga sena klipp efter slutsignalen',()=>{
  const {start,see,hit,act,finale,wait,room}=team(2)
  assert.throws(()=>act('start',-1,{game:'tick',mode:'solo'}))
  start()
  finale()
  const {holders,cutters}=see().live
  wait(1500)
  hit(holders[0],'steady')
  const version=room.version
  wait(see().remainingMs)
  assert.equal(hit(cutters[0],'cut',{attempt:0}).status,'lost')
  assert.equal(see().cut.length,0)
  assert.equal(room.version,version+1)
  assert.equal(see(0).live.wire,undefined)
})

test('Alla 45 gåtor och sladdarna har en privat köphjälp med rätt kort',()=>{
  const {start,see,hit,solve,blackout,act,people}=team(8,5)
  const deck=new Set()
  for(let turn=0;turn<15;turn++){
    start()
    for(let stage=0;stage<4;stage++){
      if(see().live.phase==='blackout') blackout().solveBlackout()
      const module=see().modules[stage]
      deck.add(module)
      assert.equal(see(0).live.tip,undefined)
      hit(0,'propose',{bid:see().live.bid})
      hit(1,'buy',{bid:see().live.bid})
      assert.equal(see().live.tip,undefined)
      for(const i of people){
        const {live,source}=see(i)
        assert.deepEqual(live.partner,see(source).clue)
        assert.equal(typeof live.tip,'string',module)
        assert.doesNotMatch(live.tip,/undefined|NaN|null/)
        assert.ok(live.tip.length>10)
      }
      solve()
    }
    assert.equal(see().live.phase,'signal')
    assert.equal(see(0).live.partner,undefined)
    act('reset',-1)
  }
  assert.equal(deck.size,46)
})

test('Reservljus kan köpas även efter att alla siffror fyllts i',()=>{
  const {start,see,hit,solve,blackout}=team(2)
  start()
  solve()
  const {caller,lamp}=see().live
  hit(caller,'pickup')
  hit(caller,'code',{digits:blackout().code(caller),attempt:0})
  assert.equal(see().live.phase,'blackout')
  hit(caller,'propose',{bid:0})
  hit(lamp,'buy',{bid:1})
  assert.equal(see().live.phase,'puzzle')
  assert.equal(see().live.help,false)
  assert.equal(see().live.spent,15)
})

test('Varje plats får både telefon och ficklampa innan samma roll återkommer, också efter klassiska rundor',()=>{
  for(let n=2;n<=8;n++){
    const {act,start,see,solve}=team(n)
    let last
    const calls=new Set()
    for(let cycle=0;cycle<3;cycle++){
      const phones=new Set(),lamps=new Set()
      for(let j=0;j<n;j++){
        start()
        solve()
        if(see().live.phase==='puzzle')solve()
        const {caller,lamp}=see().live
        assert.notEqual(caller,lamp)
        assert.notEqual(caller,last?.caller)
        assert.notEqual(lamp,last?.lamp)
        const {call}=see(caller).live
        if(calls.size===8)calls.clear()
        assert.ok(!calls.has(call))
        calls.add(call)
        last={caller,lamp}
        phones.add(caller)
        lamps.add(lamp)
        act('reset',-1)
        if(j===0){
          act('start',-1,'tick')
          act('reset',-1)
        }
      }
      assert.equal(phones.size,n)
      assert.equal(lamps.size,n)
    }
  }
})

test('Radiosignalen delar sökband och mottagare mellan två spelare i lag om 2–8',()=>{
  for(let n=2;n<=8;n++){
    const {start,see,hit,solve,people,room,answer,wait,act}=team(n,3,'air')
    assert.equal(start().live.air,true)
    solve()
    const {tuner,writer,phase}=see().live
    const here=room.version
    assert.equal(phase,'broadcast')
    assert.notEqual(tuner,writer)
    const {frequency}=see(tuner).live,{band}=see(writer).live
    assert.ok(TickEvents.onStation(frequency,frequency))
    assert.ok(frequency>band&&frequency<band+40)
    for(const i of [-1,...people]){
      const t=see(i)
      assert.equal(t.live.code,undefined)
      assert.equal(t.live.frequency,i===tuner?frequency:undefined)
      assert.equal(t.live.band,i===writer?band:undefined)
      assert.equal(t.clue,undefined)
      assert.equal(t.question,undefined)
      if(i!==tuner)assert.throws(()=>hit(i,'tune',{frequency}))
      assert.throws(()=>hit(i,'transmit',{attempt:0,digits:'0000'}))
    }
    assert.throws(()=>answer(writer))
    for(const f of [null,frequency+'',NaN,frequency+.5,frequency+2,frequency-2])
      assert.throws(()=>hit(tuner,'tune',{frequency:f}))
    assert.equal(see().mistakes,0)
    hit(tuner,'tune',{frequency:frequency-1})
    hit(tuner,'tune',{frequency:frequency-1})
    const {code}=see(tuner).live
    assert.match(code,/^\d{4}$/)
    for(const i of [-1,...people]){
      assert.equal(see(i).live.tuned,true)
      if(i!==tuner)assert.equal(see(i).live.code,undefined)
      if(i!==writer)assert.throws(()=>hit(i,'transmit',{digits:code,attempt:0}))
      assert.throws(()=>hit(i,'propose',{bid:see(i).live.bid}))
    }
    wait(5500)
    assert.equal(see(tuner).live.code,code)
    const send=(digits,attempt=0,version=here)=>hit(writer,'transmit',{attempt,digits},version)
    for(const bad of ['',34,'4 ','123','123x','01234','1234\n'])assert.throws(()=>send(bad))
    send('0000')
    assert.equal(see().mistakes,1)
    assert.throws(()=>send('0000'))
    assert.throws(()=>send(code,1))
    wait(2000)
    assert.equal(see(writer).attempt,1)
    send(code,1)
    assert.equal(see().live.phase,'puzzle')
    assert.equal(see(writer).attempt,0)
    assert.equal(see().stage,1)
    assert.equal(see(tuner).live.code,undefined)
    assert.throws(()=>send(code,1))
    assert.throws(()=>hit(tuner,'tune',{frequency}))
    solve()
    solve()
    solve()
    assert.equal(see().live.phase,'signal')
    act('reset',-1)
    assert.throws(()=>send(code,1))
    assert.equal(start().live.phase,'puzzle')
    solve()
    assert.equal(see().live.phase,'puzzle')
    solve()
    assert.equal(see().live.phase,'broadcast')
    assert.notEqual(see(see().live.writer).live.band,band)
    assert.throws(()=>send(code,1))
  }
})

test('Radiovågen kan låsas med köpt frekvenstips och en inledande nolla i koden',()=>{
  const {start,hit,see,solve,room}=team(3,undefined,'air')
  start()
  solve()
  const {tuner,writer,bid}=see().live
  hit(writer,'propose',{bid})
  hit(tuner,'buy',{bid:bid+1})
  assert.equal(see().live.help,true)
  assert.equal(see().live.spent,15)
  assert.equal(see(writer).live.frequency,undefined)
  assert.equal(see(tuner).live.code,undefined)
  room.g.live.radio.code='0070'
  hit(tuner,'tune',{frequency:see(tuner).live.frequency+1})
  assert.equal(see(tuner).live.code,'0070')
  hit(writer,'transmit',{digits:'0070',attempt:0})
  assert.equal(see().live.phase,'puzzle')
  assert.equal(see().live.help,false)
})

test('Sändningen bryts vid timeout, omstart eller sent svar från förra spelet',()=>{
  const {room,start,hit,see,solve,wait,act}=team(3,undefined,'air')
  start()
  solve()
  const {tuner,writer}=see().live
  const {frequency}=see(tuner).live,version=room.version
  const code=hit(tuner,'tune',{frequency}).live.code
  wait(see().remainingMs)
  assert.equal(see().status,'lost')
  assert.equal(see(tuner).live.code,undefined)
  act('reset',-1)
  act('start',-1,{game:'klur',pack:'text',count:5,level:2,seconds:40})
  assert.throws(()=>hit(writer,'transmit',{digits:code,attempt:0},version))
  assert.throws(()=>hit(tuner,'tune',{frequency},version))
  assert.equal(room.g.game,'klur')
  assert.throws(()=>TickGame.settings({game:'tick',mode:'airSolo'}))
})

test('Radioövning med båda rollerna varierar mellan omgångar och förbrukar inga UV-samtal',()=>{
  let previous,last,band
  for(let k=0;k<100;k++){
    const g=TickGame.exercise('broadcast',undefined,1000,previous)
    const see=()=>TickGame.view(g,0,1000).live
    const act=(event,v)=>TickGame.answer(g,0,{event,...v},1000)
    const {frequency,tuner,writer}=see()
    assert.equal(tuner,0)
    assert.equal(writer,0)
    assert.equal(see().code,undefined)
    assert.notEqual(see().band,band)
    band=see().band
    act('tune',{frequency})
    const {code}=see()
    assert.notEqual(code[0],last)
    last=code[0]
    assert.equal(act('transmit',{digits:code,attempt:0}),true)
    assert.equal(g.status,'won')
    previous=TickGame.history(g,previous)
    assert.equal(previous.events.station.code,undefined)
    assert.equal(previous.events.calls.length,0)
  }
  const live=TickGame.start(3,1000,previous,undefined,'live')
  const history=TickGame.history(live,previous)
  const next=TickGame.start(3,1000,history,undefined,'air')
  assert.deepEqual(TickGame.history(next,history).events.calls,history.events.calls)
  assert.notEqual(next.live.radio.band,band)
})

test('Signalstyrkan följer ratten men en avläsning låser aldrig stationen',()=>{
  const {start,hit,see,solve,room}=team(4,undefined,'air')
  start()
  solve()
  const {tuner,writer,level}=see().live
  const {frequency}=see(tuner).live
  assert.equal(level,0)
  const here=room.version
  const scan=(i,f,seq)=>hit(i,'scan',{frequency:f,seq},here)
  assert.throws(()=>scan(writer,frequency,1))
  assert.throws(()=>scan(tuner,frequency,'1'))
  for(const f of [null,frequency+'',879,1081,frequency+.9,undefined,NaN])assert.throws(()=>scan(tuner,f,1))
  for(let f=880;f<=1080;f++){
    const seq=f-879
    const t=scan(tuner,f,seq)
    assert.equal(t.live.seq,seq)
    assert.equal(t.live.dial,f)
    assert.equal(t.live.code,undefined)
    assert.equal(t.live.tuned,false)
    const meter=see().live.level
    assert.equal(meter===10,Math.abs(f-frequency)<=1)
    assert.ok(meter>=1&&meter<=10)
    assert.equal(see(writer).live.level,meter)
    assert.equal(see(writer).live.dial,undefined)
    assert.equal(see().live.frequency,undefined)
  }
  assert.throws(()=>scan(tuner,frequency,2))
  assert.equal(room.version,here)
  hit(tuner,'tune',{frequency})
  assert.equal(see().live.level,10)
  assert.throws(()=>scan(tuner,880,202))
  hit(writer,'transmit',{digits:see(tuner).live.code,attempt:0})
  assert.throws(()=>scan(tuner,frequency,203))
  assert.equal(see().live.phase,'puzzle')
})
