import test from 'node:test'
import assert from 'node:assert/strict'
import circuits from '../games/tick/circuits.js'
import navigation from '../games/tick/navigation.js'
import flow from '../games/tick/flow.js'

// Låt varje hög med kort börja på olika ställen utan slump i testerna.
function games(offset=0){
  const rotate=cards=>[...cards.slice(offset%cards.length),...cards.slice(0,offset%cards.length)]
  return {...circuits(rotate),...navigation(rotate),...flow(rotate)}
}
const original=games()
const samples=Array.from({length:48},(_,i)=>games(i))
function active(id,grade){
  return samples.map(kits=>{
    const [{clue,question}]=kits[id].deal(8,grade)
    return {question,clue,answer:original[id].solve(question,clue)}
  })
}

test('Alla tolv minispel behåller variation, unika bilder och spelbara svar efter omladdning',()=>{
  for(const [id,kit] of Object.entries(original)){
    assert.deepEqual(kit.deal(8),kit.deal(8,0))
    for(const grade of [1,2]){
      for(let n=2;n<=8;n++){
        const hand=kit.deal(n,grade)
        assert.equal(hand.length,n)
        assert.equal(new Set(hand.map(c=>c.clue.join())).size,n,id)
        const answers=new Set()
        for(const {question,clue} of hand){
          const copy=JSON.parse(JSON.stringify(clue))
          const value=samples[7][id].solve(question,copy)
          assert.ok(kit.valid(value),id)
          assert.deepEqual(value,kit.solve(question,clue))
          assert.deepEqual(copy,clue)
          assert.equal(kit.solve('Okänd fråga',clue),-1)
          assert.doesNotMatch(kit.picture(clue),/NaN|undefined/)
          answers.add(value.join())
        }
        assert.equal(answers.size,n,id)
      }
      const cards=active(id,grade)
      assert.ok(new Set(cards.map(c=>c.answer.join())).size>=4,id)
    }
  }
})

test('Kedjereaktion vänder lamporna och tipsar efter vändningen',()=>{
  const masks=['013','0124','125','034','1345','245']
  const toggle=(row,key)=>row.map((v,i)=>masks[key].includes(i)?1-v:v)
  const indices={
    'Byt plats på de två raderna.':[3,4,5,0,1,2],
    'Byt plats på vänster och höger kolumn.':[2,1,0,5,4,3],
    'Vrid lampbilden ett halvt varv.':[5,4,3,2,1,0]
  }
  for(const {question,clue,answer} of active('cascade',2)){
    assert.deepEqual(answer,indices[question].map(i=>clue[i]))
    assert.notDeepEqual(answer,clue)
    const keys=original.cascade.tip(clue,question).match(/\d/g).map(n=>Number(n)-1)
    const row=keys.reduce(toggle,[0,0,0,0,0,0])
    assert.ok([row,...masks.map((_,i)=>toggle(row,i))].some(c=>c.join()===answer.join()))
  }
})

// Beräkna minsta antalet drag från det synliga startläget.
function distance(start,actions){
  const queue=new Map([[start,0]])
  for(const [state,d] of queue)for(const next of actions(state))if(!queue.has(next))queue.set(next,d+1)
  return queue
}

test('Motrotation, skjutpussel och strömväg kräver fler drag för det aktiva paret',()=>{
  const rotor=distance('000',s=>[[1,-1,0],[-1,1,-1],[0,-1,1]].map(delta=>
    delta.map((d,i)=>(Number(s[i])+d+4)%4).join('')))
  const slider=distance('123450',s=>{
    const hole=s.indexOf('0')
    return [[1,3],[0,2,4],[1,5],[0,4],[1,3,5],[2,4]][hole].map(i=>s.replace(s[i],'_').replace('0',s[i]).replace('_','0'))
  })
  for(const grade of [1,2]){
    for(const {answer} of active('rotor',grade))assert.ok(rotor.get(answer.join(''))>=3+grade)
    for(const {answer} of active('slider',grade))assert.ok(slider.get(answer.join(''))>=4+grade)
    for(const {answer} of active('trace',grade)){
      assert.ok(answer.filter(x=>x!==4).length>=4)
      if(grade===2)assert.ok(answer.reduce((sum,v,i)=>sum+(v===4?0:(v-[1,1,1,0,0,3][i]+4)%4),0)>=6)
    }
  }
})

test('Navigering skärps med fler svängar, omflyttningar och nya pingordningar',()=>{
  const lifts=distance('123400',s=>{
    const next=[]
    for(const from of [0,2,4])for(const to of [0,2,4]){
      if(from===to||s[from]==='0'||s[to+1]!=='0')continue
      const row=[...s],i=s[from+1]==='0'?from:from+1
      row[s[to]==='0'?to:to+1]=s[i]
      row[i]='0'
      next.push(row.join(''))
    }
    return next
  })
  for(const grade of [1,2]){
    for(const {answer} of active('maze',grade)){
      assert.equal(answer.length,7)
      if(grade===2)assert.ok(answer.slice(1).filter((d,i)=>d!==answer[i]).length>=5)
    }
    for(const {answer} of active('crane',grade))assert.ok(lifts.get(answer.join(''))>=3+grade)
    for(const {clue,question,answer} of active('rover',grade)){
      assert.equal(answer.length,7)
      let heading=question.includes('uppåt')?0:1
      const path=[8]
      for(const cmd of answer){
        if(cmd===1)path.push(path.at(-1)+[-4,1,4,-1][heading])
        else heading=(heading+cmd+3)%4
      }
      assert.equal(path.length,5)
      assert.deepEqual(path,clue)
      if(grade===2)assert.deepEqual(answer.filter((_,i)=>i%2===0),[1,1,1,1])
    }
    for(const {clue,question,answer} of active('sonar',grade)){
      const symbols=question.toLowerCase().slice(0,-1).split(', ')
      assert.deepEqual(answer,symbols.map(x=>clue[['triangel','kvadrat','kors'].indexOf(x)]))
      assert.equal(new Set(answer.map(x=>Math.floor(x/3))).size,grade===2?2:3)
      assert.equal(new Set(answer.map(x=>x%3)).size,3)
    }
  }
})

test('Slussen kräver högst fyra hällningar och instrumenten följer sina nya instruktioner',()=>{
  const tanks=distance('800',s=>{
    const next=[]
    for(const i of [0,1,2])for(const j of [0,1,2]){
      const row=Array.from(s,Number),amount=Math.min(row[i],[8,5,3][j]-row[j])
      row[i]-=amount
      row[j]+=amount
      next.push(row.join(''))
    }
    return next
  })
  for(const grade of [1,2]){
    for(const {answer} of active('sluice',grade)){
      const n=tanks.get(answer.join(''))
      assert.ok(n>grade&&n<=4)
    }
    for(const {clue:[a,b,c],question:q,answer} of active('tune',grade)){
      const delta=q.startsWith('Öka')||q.startsWith('Höj')?1:-1
      assert.deepEqual(answer,[a+(q.includes('varv')?delta:0),b+(q.includes('ruta')?delta:0),grade===2?1-c:c])
    }
    for(const {clue,question,answer} of active('tape',grade)){
      const order=grade===2?question.match(/\d/g):question.includes('första')?[2,3,4,5,1]:[5,1,2,3,4]
      assert.deepEqual(answer,order.map(k=>clue[k-1]))
    }
    for(const {clue,question,answer} of active('ratchet',grade)){
      const [a,b,c]=grade===2?clue.toSorted((x,y)=>x-y):clue
      const expected=grade===2?(question.startsWith('Fånga högst')?[c,a,b]:[a,c,b]):
        question.startsWith('Fånga mitten, vänster')?[b,a,c]:[b,c,a]
      assert.deepEqual(answer,expected)
    }
  }
})
