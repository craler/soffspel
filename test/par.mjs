import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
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
