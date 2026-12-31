import test from 'node:test'
import assert from 'node:assert/strict'
import Game from '../games/tick/game.js'
import Locks from '../games/tick/locks.js'

const ids=n=>Array.from({length:n},(_,i)=>i)
const solve=Game.solve
const category=id=>Game.categories.find(([,cards])=>cards.includes(id))?.[0]
const ordinary=[0,0,0]
const plans=[ordinary,ordinary,ordinary,[0,1,1],[1,1,2],[1,2,2]]

// Samma slumpfrö ger samma prov, oavsett när testerna körs.
function shuffleSeed(t,seed=45){
  t.mock.method(Math,'random',()=>((seed=seed*16807%2147483647)/2147483647))
}

for(const [i,plan] of plans.entries()){
  const level=i||undefined
  test((i?'Nivå '+i:'Blandat')+' ger hela kortleken och rätt antal kluriga och svåra gåtor',t=>{
    shuffleSeed(t)
    const seen=new Set(),positions=new Set()
    let history,minis=0
    for(let n=0;n<15;n++){
      const players=2+n%7
      // Kontrollera gåtorna oberoende av när ett extrauppdrag börjar.
      const round=Game.start(players,0,{...history,mix:{remaining:['none']}},level,'duo')
      history=Game.history(round,history)
      const list=round.modules.slice(0,3)
      assert.equal(list.length,3)
      assert.equal(new Set(list.map(category)).size,3)
      for(const module of list){
        assert.ok(!seen.has(module),module)
        seen.add(module)
      }
      const hands=list.filter(id=>Game.groups.slice(3).flat().includes(id))
      assert.ok(hands.length<=1)
      minis+=hands.length
      const grades=[]
      for(let j=0;j<4;j++){
        const {ask,show}=round.duos[j]
        const restored=JSON.parse(JSON.stringify(round))
        const hand=Game.view(restored,ask,10),image=Game.view(restored,show,10)
        const tv=Game.view(restored,-1,10)
        const id=round.modules[j]
        assert.equal(hand.grade,image.grade)
        assert.equal(hand.grade,tv.grade)
        assert.deepEqual(hand,Game.view(round,ask,10))
        if(j<3)grades.push(hand.grade??0)
        else assert.equal(hand.grade,undefined)
        assert.ok(!('question' in image)&&!('clue' in hand)&&!('grades' in tv))
        assert.ok(!('question' in tv)&&!('clue' in tv))
        const choice=solve(id,hand.question,image.clue,tv.roomHints)
        assert.notEqual(choice,-1,id+' '+hand.question)
        assert.ok(Game.answer(round,ask,{choice,attempt:0},10),id)
      }
      assert.equal(round.status,'won')
      assert.equal(round.mistakes,0)
      positions.add(grades.join())
      assert.deepEqual(grades.sort(),plan)
    }
    assert.equal(minis,12)
    assert.equal(seen.size,45)
    if(i>2)assert.equal(positions.size,3)
  })
}

test('Kodkort och mätare ger varierade bilder, begripliga frågor och giltiga svar även för åtta spelare',t=>{
  shuffleSeed(t,207)
  const base=Game.challenges.filter(id=>!Game.kits[id])
  assert.equal(base.length,12)
  for(const id of base)for(const grade of [1,2]){
    const prompts=new Set(),choices=new Set()
    for(let count=0;count<64;count++){
      // En gammal kortlek med bara tre vanliga gåtor kvar kan ge valfri första gåta.
      const rest=base.filter(m=>m!==id).slice(0,2)
      const g=Game.start(8,0,{remaining:[id,...rest]},grade===1?4:5)
      if(g.modules[0]!==id||g.grades[0]!==grade)continue
      const hands=ids(8).map(i=>Game.view(g,i,0))
      assert.equal(new Set(hands.map(h=>h.clue.join())).size,8,id)
      for(const [i,h] of hands.entries()){
        const {question:q,source}=h,clue=hands[source].clue
        const instruction=id==='safe'?Locks.guide(h.lock,q):Game.guide(id,q)
        assert.ok(instruction&&(instruction.hint||instruction.turns),id+' '+q)
        prompts.add(instruction.prompt??q)
        const choice=solve(id,q,clue,g.roomHints)
        choices.add(JSON.stringify(choice))
        assert.notEqual(choice,-1,id+' '+q)
        assert.equal(solve(id,q+'?',clue,g.roomHints),-1)
        if(id==='pressure')assert.ok(choice>=1&&choice<=9)
        if(id==='punch')assert.ok(q.split(' · ')[1].includes(String(choice+1)))
        if(id==='switches')assert.ok(choice.some(Boolean))
        Game.answer(g,i,{attempt:0,choice},0)
      }
      assert.equal(g.stage,1)
      assert.equal(g.mistakes,0)
    }
    assert.ok(prompts.size>=2,id+' '+grade)
    assert.ok(choices.size>=3,id+' '+grade)
  }
})

test('Kartor och hålkort vrids runt mitten. Bara bilden får flyttas.',()=>{
  assert.deepEqual(solve('route','Vrid kartan ett kvarts varv medurs. Följ B → A.',[0,1,4,7,8]),[6,3,4,5,2])
  assert.deepEqual(solve('route','Spegla spåret A → B i sidled.',[0,1,4,7,8]),[2,1,4,7,6])
  const question='Vrid bilden ett kvarts varv moturs. Vilket hål matchar? · 1, 2, 4, 9'
  assert.equal(solve('punch',question,[0,3,6,8]),8)
  assert.equal(solve('punch',question,[0,1,2,3]),-1)
  assert.equal(solve('pairs','Vrid ett kvarts varv medurs. Var är paret?',
    ['Låga','Blixt','Låga','Timglas']),Game.pairs.indexOf('01'))
  assert.equal(solve('radar','Från blixten till timglaset. Samma hopp igen?',
    ['Dödskalle','Låga','Blixt','Timglas']),0)
})

test('Tider, mätare, stubiner och kugghjul har beräkningsbara svar även vid lika avstånd',()=>{
  assert.equal(solve('timers','Stryk kortaste tiden. Vilken är närmast 20 s?',[19,21,5,42]),0)
  assert.equal(solve('pressure','Vilket tryck ligger mitt emellan?',[3,8]),6)
  assert.equal(solve('pressure','Dubbla skillnaden mellan trycken.',[8,4]),8)
  assert.deepEqual(solve('fuses','Jämna längder först. Längst först i varje grupp.',[3,7,4,6]),[3,2,1,0])
  assert.deepEqual(solve('gears','Jämnt antal småhjul? A går medurs. Annars moturs.',[0,0,0]),[0,1,0])
  assert.deepEqual(solve('gears','A går moturs. Lägg till ett hjul mellan A och B.',[1,1,0]),[1,1,0])
})

test('Brytare räknas i ring, signaler kan saknas och UV-radion kan använda de två andra märkena',()=>{
  assert.deepEqual(solve('switches','Vilka pekar åt samma håll som grannen till höger?',[1,0,0,1]),[0,1,0,1])
  assert.deepEqual(solve('signal','Sänd märket som saknas, sedan sista och första.',['Dödskalle','Blixt','Timglas']),[2,3,1])
  assert.deepEqual(solve('radio','Ta märkena som saknas på UV-väggen. Högst först.',[1,6,9,3],{serial:'000'}),[9,3])
})

test('Alla sexton lås använder ett eller två märkta hjul. Värden räknar runt över 9 och 0.',()=>{
  const room={wall:'6',serial:'412',cables:[0,1,2,3]}
  for(const lock of Locks.ids){
    const c=[0,9,2,5]
    for(const text of Locks.get(lock).prompts){
      const base=Locks.solve(text,c,{...room,lock})
      const q=text+' · Vrid +1 0 −2'
      const guide=Locks.guide(lock,q)
      assert.deepEqual(guide.turns,['+1','0','−2'])
      assert.deepEqual(guide.labels,Locks.guide(lock,text).labels)
      assert.deepEqual(Locks.solve(q,c,{...room,lock}),[(base[0]+1)%10,base[1],(base[2]+8)%10])
      assert.equal(Locks.solve(q+' · Vrid +2 0 −1',c,{...room,lock}),-1)
    }
  }
})
