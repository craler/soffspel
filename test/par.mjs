import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import TickEvents from '../games/tick/events.js'
import TickGame from '../games/tick/game.js'

for(let n=2;n<=8;n++){
  test('Par i tur med '+n+' spelare · en fråga åt gången under hela kortleken',()=>{
    const r=new Room(()=>1000)
    const keys=Array.from({length:n},(_,i)=>r.join('Test '+i))
    const host=(op,value)=>r.act({op,key:r.host,version:r.version,value})
    const hand=i=>r.act({op:'poll',key:keys[i]}).tick
    const seen=new Set()
    for(let k=0;k<15;k++){
      const level=k%5+1,extra=k%2?60:0
      const {tick:t}=host('start',{game:'tick',mode:'duo',level,extra})
      assert.equal(t.remainingMs,(TickGame.levels[level-1].seconds+(n>4?30:0)+extra)*1000)
      assert.equal(t.live,undefined)
      const turns=keys.map(()=>0)
      for(const [stage,id] of t.modules.entries()){
        const {ask,show}=t.duos[stage]
        assert.notEqual(ask,show)
        turns[ask]++
        turns[show]++
        if(stage<3) seen.add(id)
        else assert.equal(id,'wires')
        const version=r.version
        const send=(i,value)=>r.act({key:keys[i],version,op:'tick',value})
        for(const i of keys.keys()){
          const h=hand(i)
          assert.deepEqual(h.duos,t.duos)
          assert.equal(h.stage,stage)
          assert.equal('question' in h,i===ask)
          assert.equal('source' in h,i===ask)
          assert.equal('clue' in h,i===show)
          assert.equal('target' in h,i===show)
          assert.equal(h.roomHints,undefined)
          if(i!==ask) assert.throws(()=>r.act({key:keys[i],version,op:'inspect'}))
        }
        assert.equal(hand(ask).source,show)
        assert.equal(hand(show).target,ask)
        const choice=TickGame.solve(id,hand(ask).question,hand(show).clue,t.roomHints)
        const answer={choice,attempt:0}
        for(const i of keys.keys()) if(i!==ask) assert.throws(()=>send(i,answer),/tur/)
        assert.equal(send(ask,answer).version,version+1)
        assert.throws(()=>send(ask,answer),/ändrats/)
      }
      assert.ok(Math.max(...turns)-Math.min(...turns)<=1 && Math.min(...turns)>0)
      const result=host('poll').tick
      assert.equal(result.status,'won')
      assert.equal(result.cut.length,1)
      assert.equal(result.mistakes,0)
      host('reset')
    }
    assert.equal(seen.size,45)
    const old=r.version
    const normal=host('start',{game:'tick',mode:'live'}).tick
    assert.ok(normal.live)
    assert.equal(normal.duos,undefined)
    assert.throws(()=>r.act({key:keys[1],op:'tick',version:old,value:{choice:1,attempt:0}}))
    assert.ok(keys.every((_,i)=>hand(i).question&&hand(i).clue))
    host('reset')
    assert.throws(()=>host('start',{game:'tick',mode:'duo',extra:'60'}))
    assert.throws(()=>host('start',{game:'tick',mode:'duo',extra:600}))
  })
}

for(const mode of ['duoUV','duoRadio']){
  test(mode+' har två aktiva även i extrauppdraget och avslutas med ett klipp',()=>{
    for(let n=2;n<=8;n++){
      const room=new Room(()=>1000)
      const keys=Array.from({length:n},(_,i)=>room.join('Test '+i))
      const host=(op,value)=>room.act({op,key:room.host,version:room.version,value})
      const read=i=>room.act({op:'poll',key:keys[i]}).tick
      const submit=(i,value,version=room.version)=>room.act({op:'tick',key:keys[i],version,value})
      const event=(i,event,data={})=>submit(i,{event,...data})
      for(let round=0;round<2;round++){
        const t=host('start',{game:'tick',mode,level:2}).tick
        const bonus=t.extraTask
        assert.equal(bonus.after,round+1)
        assert.equal(t.remainingMs,(TickGame.levels[1].seconds+90+(n>4?30:0))*1000)
        assert.notEqual(bonus.ask,bonus.show)
        for(const [stage,id] of t.modules.entries()){
          if(stage===bonus.after){
            const {ask,show}=bonus,version=room.version
            const radio=mode==='duoRadio'
            room.g=JSON.parse(JSON.stringify(room.g))
            for(const i of keys.keys()){
              const hand=read(i)
              assert.equal(hand.live.phase,radio?'broadcast':'blackout')
              assert.equal(hand.clue,undefined)
              assert.equal(hand.question,undefined)
              assert.equal(hand.skip,undefined)
              assert.throws(()=>event(i,'skip',{bid:0,stage,action:'propose'}))
              if(i!==ask&&i!==show){
                assert.deepEqual(hand.live,{phase:radio?'broadcast':'blackout',waiting:true})
                assert.throws(()=>event(i,'propose',{bid:0}))
                assert.throws(()=>event(i,radio?'scan':'pickup',{seq:1,frequency:900}))
              }
            }
            event(ask,'propose',{bid:0})
            for(const i of keys.keys())if(i!==show)assert.throws(()=>event(i,'buy',{bid:1}))
            event(show,'decline',{bid:1})
            if(radio){
              const {frequency}=read(ask).live
              assert.equal(read(show).live.frequency,undefined)
              assert.throws(()=>event(show,'tune',{frequency}))
              event(ask,'tune',{frequency})
              const digits=read(ask).live.code
              assert.match(digits,/^[0-9]{4}$/)
              assert.equal(read(show).live.code,undefined)
              event(show,'transmit',{digits,attempt:0})
            }else{
              assert.deepEqual(read(ask).live.positions,[0,1,2,3,4,5])
              assert.deepEqual(read(show).live.positions,[])
              assert.throws(()=>event(show,'pickup'))
              event(ask,'pickup')
              const {tiles}=host('poll').tick.live
              const digits=read(ask).live.order.map(mark=>tiles.find(v=>v.mark===mark).pair).join('')
              let seq=0
              for(const [x,y] of TickEvents.points)event(show,'aim',{seq:++seq,x,y})
              event(ask,'code',{digits,attempt:0})
            }
            assert.throws(()=>submit(ask,{event:'propose',bid:0},version))
            assert.equal(room.version,version+1)
          }
          const {ask,show}=t.duos[stage]
          assert.equal(read(ask).live,undefined)
          if(!round&&!stage){
            event(show,'skip',{action:'propose',stage,bid:0})
            event(ask,'skip',{action:'buy',stage,bid:1})
          }else{
            const choice=TickGame.solve(id,read(ask).question,read(show).clue,t.roomHints)
            submit(ask,{choice,attempt:0})
          }
        }
        const result=host('poll').tick
        assert.equal(result.status,'won')
        assert.equal(result.cut.length,1)
        assert.equal(result.skipped,round?undefined:0)
        assert.equal(host('reset').lobby.mode,mode)
      }
    }
  })
}

test('Startsidan, spelbyte och tidigare länkar väljer två aktiva utan att visa gruppvalen',async()=>{
  const code=await readFile(new URL('../games/tick/ui.js',import.meta.url),'utf8')
  for(const hash of ['','#tick','#tick-par','#klurklubben','#tick-radiorum']){
    const ui=runInNewContext(code+'\nTickUI',{
      TickGame,TickProps:{names:{}},location:{hash},RoomClient:{read:()=>null},
      btn:(id,label)=>'<button data-id="'+id+'">'+label+'</button>'
    })
    const config=ui.selection()
    assert.equal(config.mode,hash==='#tick-radiorum'?'duoRadio':'duo')
    const menu=ui.levelMenu()
    assert.match(menu,/Par i tur/)
    assert.doesNotMatch(menu,/Test|liveMode|airMode|normalMode/)
    for(const mode of ['live','air',undefined]){
      ui.configure({game:'tick',level:4,mode,extra:60})
      assert.equal(ui.selection().mode,'duo')
      assert.equal(ui.selection().level,4)
      assert.equal(ui.selection().extra,60)
    }
  }
})
