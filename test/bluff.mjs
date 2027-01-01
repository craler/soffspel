import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'
import Bluff from '../games/bluffbyran/game.js'
import bank from '../games/bluffbyran/facts.js'
const options={game:'bluff',count:3,seconds:0}
const fact=game=>bank.cards.find(q=>q.id===game.id)
function group(n=3,settings=options){
  let now=5000
  const room=new Room(()=>now,settings)
  const people=Array.from({length:n},(_,i)=>room.join('Test '+i))
  const send=(i,op,value,version=room.version)=>
    room.act({key:i<0?room.host:people[i],op,version,value})
  return {room,people,send,read:i=>send(i,'poll'),advance:ms=>{now+=ms},
    host:(op,value,version)=>send(-1,op,value,version)}
}

test('Varje fråga har källa, eget facit och 27 unika förslag utan rätt svar',()=>{
  const {cards,groups}=bank
  assert.equal(groups.length,8)
  assert.ok(cards.length>=240)
  for(const i of groups.keys()){
    const topic=cards.filter(q=>q.group===i)
    assert.ok(topic.filter(q=>q.question.includes('___')).length>=15,groups[i])
    assert.ok(topic.filter(q=>q.question.endsWith('?')).length>=15,groups[i])
  }
  for(const k of ['id','question']) assert.equal(new Set(cards.map(q=>q[k])).size,cards.length)
  for(let i=0;i<groups.length;i++) assert.equal(cards.filter(q=>q.group===i).length,cards.length/groups.length)
  for(const q of cards){
    assert.ok(q.source && q.more && q.hint && (q.question.endsWith('?')||/^.*___.*\.$/.test(q.question)&&q.question.split('___').length===2),q.id)
    assert.equal(new URL(q.link).protocol,'https:',q.id)
    assert.ok(q.answer.length<=Bluff.limit,q.id)
    assert.equal(q.lies.length,3)
    const keys=new Set([q.answer,...q.aliases].map(Bluff.key))
    assert.ok(!keys.has(''),q.id)
    for(const row of q.lies){
      assert.ok(row.length>=9,q.id)
      for(const lie of row){
        assert.ok(lie.trim()===lie&&lie.length<=Bluff.limit&&Bluff.key(lie),q.id+' '+lie)
        assert.ok(!keys.has(Bluff.key(lie)),q.id+' '+lie)
        keys.add(Bluff.key(lie))
      }
    }
  }
})

test('Ingen upprepning före ett helt varv, blandade ämnen även efter avbrott och utan växande historik',()=>{
  const {room,host}=group()
  for(let set=0;set<3;set++){
    const seen=new Set()
    let last
    for(let i=0;i<bank.cards.length;i++){
      const {bluff}=host('start',{...options,count:8})
      assert.ok(!seen.has(bluff.question))
      if(i%8) assert.notEqual(bluff.group,last)
      seen.add(bluff.question)
      last=bluff.group
      assert.ok(room.previousBluff.length<=bank.cards.length*2)
      host('reset')
    }
    assert.equal(seen.size,bank.cards.length)
  }
  for(const count of [3,5,8,3,8,5,8,8,3]){
    host('start',{...options,count})
    const themes=new Set()
    for(let j=0;j<count;j++){
      assert.equal(room.g.index,j)
      themes.add(fact(room.g).group)
      host('bluffClose')
      host('bluffClose')
      host('bluffNext')
    }
    assert.equal(room.g.phase,'final')
    assert.equal(themes.size,count)
    host('reset')
  }
})

test('3–8 spelare, eget skrivsätt per plats och bara tillåtna spelval',()=>{
  for(const n of [0,1,2,9,null,3.8]) assert.throws(()=>Bluff.start(n,0,options))
  const {room,host,read,people,send}=group()
  const v=room.version
  const other=room.join('Till')
  const choice={player:1,mode:'cards'}
  assert.throws(()=>host('bluffMode',choice,v))
  for(const wrong of [null,{},'cards',{player:8,mode:'cards'},{player:0,mode:true},{player:'1',mode:'cards'}]){
    assert.throws(()=>host('bluffMode',wrong))
  }
  assert.throws(()=>send(1,'bluffMode',choice))
  assert.throws(()=>send(1,'bluffMode','cards'))
  host('bluffMode',choice)
  assert.equal(room.version,v+2)
  assert.deepEqual(read(-1).bluffModes,['write','cards','write','write'])
  assert.equal(read(1).bluffModes,undefined)
  assert.equal(read(1).bluffMode,'cards')
  assert.equal(read(0).bluffMode,'write')
  assert.equal(read(-1).bluffMode,undefined)
  assert.throws(()=>host('bluffMode','cards'))
  assert.throws(()=>send(2,'bluffMode',true))
  for(const value of [{count:1},{count:'5'},{seconds:45},{seconds:'0'}]){
    assert.throws(()=>host('setup',{...options,...value}))
    assert.throws(()=>host('start',{...options,...value}))
  }
  const before=room.version
  host('remove',0)
  assert.throws(()=>host('bluffMode',choice,before))
  assert.equal(read(2).bluffMode,'write')
  assert.equal(read(1).bluffMode,'cards')
  assert.equal(read(1).i,0)
  assert.throws(()=>read(0))
  const old=room.version
  host('setup',{game:'relay',pack:'mixed',seconds:0})
  assert.equal(read(1).bluffMode,undefined)
  assert.throws(()=>host('bluffMode',choice))
  assert.throws(()=>send(1,'bluffMode','write'))
  assert.deepEqual(host('setup',{...options,question:'x',names:people,modes:[]}).lobby,options)
  assert.throws(()=>send(1,'bluffMode','write',old))
  assert.equal(read(1).bluffMode,'cards')
  assert.equal(room.act({key:other,op:'poll'}).bluffMode,'write')
  host('start',options)
  assert.throws(()=>send(1,'bluffMode','write'))
  host('reset')
  send(1,'leave')
  const newKey=room.join('Test 1')
  assert.equal(room.act({key:newKey,op:'poll'}).bluffMode,'write')
})

test('Åtta mobilers kort är olika. Svar och röster förblir privata tills alla är klara',()=>{
  const {room,host,send,read,people}=group(8)
  for(let i=0;i<8;i++) host('bluffMode',{player:i,mode:'cards'})
  const start=host('start',options)
  const all=people.map((_,i)=>read(i).bluff.choices)
  const key=fact(room.g).answer
  assert.equal(new Set(all.flat()).size,24)
  assert.ok(!all.flat().includes(key))
  assert.equal(start.bluff.choices,undefined)
  assert.equal(start.bluff.answers,undefined)
  read(0).bluff.choices[0]='Ändrat lokalt'
  assert.deepEqual(read(0).bluff.choices,all[0])
  for(const value of ['0',-1,null,3,0.5,key]) assert.throws(()=>send(0,'bluffWrite',value))
  for(let i=0;i<8;i++){
    const state=send(i,'bluffWrite',1,start.version)
    if(i===7) break
    assert.equal(state.bluff.written,all[i][1])
    assert.equal(state.bluff.choices,undefined)
    assert.equal(read(i+1).bluff.written,null)
    assert.equal(read(-1).bluff.written,undefined)
    assert.throws(()=>send(i,'bluffWrite',0))
  }
  const voting=read(-1)
  assert.equal(voting.version,start.version+1)
  assert.equal(voting.bluff.phase,'vote')
  assert.equal(voting.bluff.answers.length,9)
  assert.deepEqual(voting.bluff.answers.slice().sort(),[key,...all.map(a=>a[1])].sort())
  assert.throws(()=>send(0,'bluffWrite',1,start.version))
  assert.throws(()=>send(0,'bluffClose'))
  assert.throws(()=>host('bluffVote',0))
  for(const bad of [NaN,{},-1,9,'2',null]) assert.throws(()=>send(0,'bluffVote',bad))
  const f=voting.bluff.answers.indexOf(key)
  for(let i=0;i<8;i++){
    const view=read(i).bluff
    for(const field of ['answer','authors','votes','written','choices','source','link','more','bonus']){
      assert.equal(view[field],undefined)
      assert.equal(read(-1).bluff[field],undefined)
    }
    assert.equal(view.answers[view.own],all[i][1])
    assert.throws(()=>send(i,'bluffVote',view.own))
    assert.equal(view.pick,null)
    send(i,'bluffVote',f,voting.version)
    assert.throws(()=>send(i,'bluffVote',f,voting.version))
  }
  const end=read(0).bluff
  assert.equal(end.phase,'reveal')
  assert.equal(end.answer,f)
  assert.deepEqual(end.scores,Array(8).fill(2))
  assert.ok(end.link.startsWith('https://'))
  assert.throws(()=>send(0,'bluffNext'))
  host('bluffNext')
  assert.equal(read(1).bluff.choices.length,3)
})

test('Dubbla bluffar hamnar på ett kort med delade poäng. Exakt facit ger automatisk träff',()=>{
  const {room,host,send,read}=group(5)
  host('start',options)
  const answer=fact(room.g).answer
  send(0,'bluffWrite',' en   Sockdocka! ')
  send(1,'bluffWrite','SOCKDOCKA.')
  send(2,'bluffWrite',answer.toLowerCase()+'!')
  send(3,'bluffWrite','En ugnslampa')
  const t=send(4,'bluffWrite','Strössel').bluff
  assert.equal(t.answers.length,4)
  assert.equal(read(2).bluff.hit,true)
  const sock=read(0).bluff.own
  assert.equal(read(1).bluff.own,sock)
  assert.throws(()=>send(2,'bluffVote',sock))
  assert.throws(()=>send(0,'bluffVote',sock))
  const truth=t.answers.indexOf(answer)
  send(3,'bluffVote',sock)
  send(4,'bluffVote',sock)
  send(0,'bluffVote',truth)
  const result=send(1,'bluffVote',t.own)
  assert.deepEqual(result.bluff.scores,[4,2,2,0,1])
  assert.deepEqual(result.bluff.authors[sock],[0,1])
  result.bluff.authors[sock].pop()
  assert.deepEqual(read(0).bluff.authors[sock],[0,1])
  assert.equal(room.g.best.count,2)
  assert.throws(()=>host('bluffClose'))
  host('bluffNext')
  assert.throws(()=>host('bluffNext',null,result.version))
  assert.equal(read(1).bluff.written,null)
})

test('Röstningen låser sig inte ens när alla skrev facit eller alla skrev samma ord',()=>{
  const {host,send,read,room}=group()
  host('start',options)
  for(const _ of [1,2,3]){
    for(let i=0;i<3;i++) send(i,'bluffWrite',fact(room.g).answer)
    assert.equal(read(-1).bluff.phase,'reveal')
    assert.deepEqual(read(-1).bluff.bonus,[2,2,2])
    host('bluffNext')
  }
  assert.deepEqual(read(2).bluff.scores,[6,6,6])
  assert.equal(read(-1).bluff.best,undefined)
  host('reset')
  host('start',options)
  for(let i=0;i<3;i++) send(i,'bluffWrite','Trätomte')
  const t=read(-1).bluff
  assert.equal(new Set(t.answers).size,4)
  for(let i=0;i<3;i++){
    const {own}=read(i).bluff
    assert.throws(()=>send(i,'bluffVote',own))
    send(i,'bluffVote',(own+1)%4)
  }
  assert.ok(read(-1).bluff.scores.every(n=>n===0||n===2))
})

test('Värdens val gäller hela spelet och överlever omladdning. Ingen kan begära hjälp under spelet',()=>{
  const {room,host,send,read,people}=group()
  host('bluffMode',{player:0,mode:'cards'})
  host('start',options)
  assert.throws(()=>host('bluffMode',{player:0,mode:'write'}))
  for(const bad of [null,2,{},true,'','\u200d',' !!! ','A'.repeat(41)]) assert.throws(()=>send(1,'bluffWrite',bad))
  const t=read(0).bluff
  assert.equal(t.choices.length,3)
  assert.throws(()=>send(0,'bluffHelp'))
  assert.throws(()=>send(1,'bluffHelp'))
  assert.throws(()=>send(1,'bluffWrite',1))
  assert.throws(()=>send(2,'bluffMode',{player:2,mode:'cards'}))
  assert.throws(()=>send(0,'bluffWrite','Mitt nya svar'))
  send(1,'bluffWrite','Ett smeknamn')
  assert.throws(()=>send(1,'bluffHelp'))
  const copy=Object.assign(Object.create(Room.prototype),JSON.parse(JSON.stringify(room)),{now:room.now})
  assert.deepEqual(copy.act({key:people[0],op:'poll'}),read(0))
  assert.equal(copy.act({key:people[1],op:'poll'}).bluff.written,'Ett smeknamn')
  send(0,'bluffWrite',2)
  host('bluffClose')
  assert.equal(read(2).bluff.own,-1)
  assert.ok(!read(2).bluff.answers.includes(t.choices[1]))
  host('bluffClose')
  host('bluffNext')
  assert.equal(read(0).bluff.choices.length,3)
  assert.equal(read(1).bluff.choices,undefined)
  assert.equal(read(0).bluff.written,null)
})

test('De två tidsgränserna gäller även vid sena skrivningar, tappad kontakt och återupptaget spel',()=>{
  const {room,advance,host,send,read}=group()
  for(const seconds of [60,90]){
    const s=host('start',{...options,seconds})
    assert.equal(s.bluff.remaining,seconds*1000)
    send(1,'bluffWrite','Bergsprängare')
    advance(seconds*1000)
    const v=send(0,'bluffWrite','För sent')
    assert.equal(v.bluff.phase,'vote')
    assert.ok(!v.bluff.answers.includes('För sent'))
    assert.equal(v.bluff.remaining,seconds*500)
    assert.throws(()=>send(2,'bluffWrite','X',s.version))
    send(0,'bluffVote',read(1).bluff.own)
    advance(seconds*500)
    const result=read(-1)
    assert.equal(result.version,v.version+1)
    assert.deepEqual(result.bluff.bonus,[0,1,0])
    assert.throws(()=>send(2,'bluffVote',1,v.version))
    advance(300000)
    assert.equal(read(0).bluff.phase,'reveal')
    assert.equal(room.version,result.version)
    host('bluffNext')
    advance(330000)
    assert.equal(read(-1).bluff.phase,'vote')
    assert.equal(read(2).bluff.remaining,seconds*500)
    host('reset')
  }
  host('start',options)
  advance(330000)
  assert.equal(read(-1).bluff.phase,'write')
})

test('Avbrott och spelbyte rensar omgången. Gamla svar, val och röster kan inte påverka en ny omgång',()=>{
  const {host,room,send,read}=group()
  const start=host('start',options)
  send(0,'bluffWrite','Korkskruv')
  const v=host('bluffClose').version
  const p=read(0)
  host('reset')
  assert.equal(room.g,null)
  assert.ok(!JSON.stringify(room).includes('Korkskruv'))
  host('start','tick')
  assert.throws(()=>send(1,'bluffVote',0,v))
  assert.throws(()=>send(2,'bluffWrite','Daggmask',start.version))
  host('reset')
  host('start')
  assert.throws(()=>send(1,'bluffVote',0,v))
  host('reset')
  host('start',{game:'klur',pack:'text',count:5,seconds:40,level:2})
  assert.throws(()=>send(2,'bluffMode','cards'))
  host('reset')
  host('setup',options)
  const s=host('start',options)
  assert.deepEqual(p.avatars,s.avatars)
  assert.deepEqual(p.names,s.names)
  assert.throws(()=>send(2,'bluffWrite','Sent',start.version))
  assert.throws(()=>send(2,'klur',{pick:1,edit:0}))
  assert.throws(()=>host('next'))
  assert.throws(()=>send(1,'react',0))
  assert.equal(read(-1).bluff.sent,0)
  assert.deepEqual(read(-1).bluff.scores,[0,0,0])
})

test('Varje facit och angiven stavningsvariant ger fullträff och kan aldrig bli en egen bluff',()=>{
  for(const q of bank.cards){
    const history=bank.cards.filter(other=>other!==q).map(other=>other.id)
    const hands=Bluff.start(8,0,options,history,Array(8).fill('cards')).hands
    assert.equal(new Set(hands.flat().map(Bluff.key)).size,24)
    const variants=[q.answer,...q.aliases]
    for(let i=0;i<variants.length;i+=8){
      const game=Bluff.start(8,0,options,history)
      assert.equal(game.id,q.id)
      assert.equal(game.hands.flat().length,0)
      for(let j=0;j<8;j++){
        const text=variants[i+j]||q.answer
        Bluff.act(game,j,'bluffWrite',text,1)
      }
      const result=Bluff.view(game,0,2)
      assert.equal(result.phase,'reveal',q.id)
      assert.ok(result.hits.every(Boolean),q.id)
      assert.equal(result.answers[result.answer],q.answer)
      assert.equal(result.answers.length,4)
      assert.ok(result.bonus.every(n=>n===2),q.id)
      assert.ok(result.authors.every(a=>a.length===0))
    }
  }
})

test('Ingen mobil kan se de andras tilldelade förslag bland byråns extra kort',()=>{
  const game=Bluff.start(8,0,options,[],Array(8).fill('cards'))
  const reserved=new Set(game.hands.flat())
  const lie=game.hands[0][1]
  assert.equal(Bluff.act(game,0,'bluffWrite',1,5),false)
  assert.equal(Bluff.act(game,-1,'bluffClose',undefined,6),true)
  const {answers}=Bluff.view(game,-1,7)
  assert.equal(answers.length,4)
  assert.deepEqual(answers.filter(x=>reserved.has(x)),[lie])
})

test('Skrattpriset har privata, flyttbara stämplar. I Sista löpet belönas bara en dubbel träff',()=>{
  const {room,host,send,read}=group(4)
  host('start',options)
  let stale
  for(let i=0;i<3;i++){
    assert.throws(()=>send(3,'bluffLaugh',0))
    send(0,'bluffWrite','Trägalge')
    send(1,'bluffWrite','En trägalge')
    send(2,'bluffWrite','Rävsvans')
    send(3,'bluffWrite',fact(room.g).answer)
    const a=read(0).bluff.own,b=read(2).bluff.own,c=room.g.answer
    assert.throws(()=>send(2,'bluffLaugh',a))
    send(0,'bluffVote',c)
    send(1,'bluffVote',b)
    const {version,bluff}=send(2,'bluffVote',a)
    assert.deepEqual(bluff.bonus,[i===2?5:3,1,1,2])
    assert.deepEqual(bluff.extra,[i===2,false,false,false])
    if(i===2) assert.deepEqual(bluff.scores,[6,2,2,4])
    assert.equal(bluff.laugh,null)
    if(i>0) assert.throws(()=>send(3,'bluffLaugh',a,stale))
    stale=version
    const fill=bluff.authors.findIndex((ids,j)=>j!==c&&!ids.length)
    for(const bad of [a,c,fill,-1,9,'1',false,undefined]) assert.throws(()=>send(0,'bluffLaugh',bad))
    assert.throws(()=>host('bluffLaugh',b))
    send(3,'bluffLaugh',b)
    send(3,'bluffLaugh',b)
    assert.equal(read(0).bluff.laughs[b],1)
    assert.equal(read(0).bluff.laugh,null)
    assert.equal(read(-1).bluff.laugh,undefined)
    assert.equal(send(3,'bluffLaugh',null).bluff.laughs[b],0)
    send(3,'bluffLaugh',b)
    assert.equal(send(3,'bluffLaugh',a).bluff.laughs[b],0)
    assert.equal(read(3).bluff.laugh,a)
    assert.deepEqual(read(2).bluff.scores,bluff.scores)
    assert.equal(read(-1).version,version)
    host('bluffNext',undefined,version)
  }
  assert.deepEqual(read(0).bluff.applause,[3,3,0,0])
  const last=read(-1).bluff
  assert.deepEqual(last.scores,[11,3,3,6])
  assert.deepEqual(last.before,[6,2,2,4])
  assert.deepEqual(last.quotes,['Trägalge','Trägalge','',''])
  const plan=Bluff.ceremony(last)
  assert.deepEqual(plan.comic,[0,1])
  assert.deepEqual(plan.finalists,[0,3])
  assert.deepEqual(plan.winners,[0])
  assert.deepEqual(plan.frames.map(f=>f.id),['press','prize','race','drum','winner'])
  assert.equal(plan.frames.at(-1).end,16700)
  assert.throws(()=>send(3,'bluffLaugh',0))
})

test('Första spelomgången växlar mellan luckor och frågor, med ett nytt ämne varje gång',()=>{
  const {host,read}=group()
  host('start',{...options,count:8})
  const topics=new Set()
  for(let i=0;i<8;i++){
    const {bluff}=read(1)
    topics.add(bluff.group)
    assert.equal(bluff.question.includes('___'),i%2===0)
    host('bluffClose')
    host('bluffClose')
    host('bluffNext')
  }
  assert.equal(topics.size,8)
  assert.deepEqual(read(-1).bluff.applause,[0,0,0])
})

test('Avslöjandet bygger upp till den mest populära bluffen och slutar alltid med sanningen',()=>{
  const answers=['Byrån','Ensam','Delad','Rätt','En till','Inga röster']
  const t={answers,authors:[[],[0],[1,2],[],[3],[4]],answer:3}
  for(const [votes,want] of [
    [[null,null,null],[3]],
    [[3,3,3,3,3,3,3,3],[3]],
    [[0,null,3],[0,3]],
    [[0,1,2],[1,2,3]],
    [[4,4,0,1,1,1,3,3],[4,1,3]]
  ]){
    const sequence=Bluff.headlines({...t,votes})
    assert.deepEqual(sequence.map(f=>f.j),want)
    let end=0
    for(const f of sequence){
      assert.equal(f.start,end)
      assert.ok(f.start<f.unveil&&f.unveil<f.end)
      end=f.end
    }
    assert.ok(end<=8500)
    assert.deepEqual(Bluff.headlines({...t,votes,showAll:true}),[])
  }
})

test('Bara värden kan visa allt. Omladdning, stämplar och gamla knapptryck startar inte om avslöjandet',()=>{
  const {room,host,read,send,advance}=group()
  host('start',options)
  assert.throws(()=>host('bluffShow'))
  for(let i=0;i<3;i++) send(i,'bluffWrite','Tidningsanka '+i)
  const j=read(0).bluff.own
  send(1,'bluffVote',j)
  send(2,'bluffVote',j)
  assert.throws(()=>host('bluffShow'))
  const {version,bluff}=host('bluffClose')
  assert.deepEqual(Bluff.headlines(bluff).map(f=>f.j),[j,bluff.answer])
  assert.equal(bluff.elapsed,0)
  advance(1350)
  const fresh=read(2).bluff
  assert.equal(fresh.elapsed,1350)
  assert.deepEqual(Bluff.headlines(fresh),Bluff.headlines(bluff))
  assert.throws(()=>send(2,'bluffShow'))
  for(let i=0;i<2;i++) assert.equal(host('bluffShow').version,version)
  assert.equal(read(2).bluff.showAll,true)
  assert.deepEqual(Bluff.headlines(read(0).bluff),[])
  send(2,'bluffLaugh',j,version)
  assert.equal(read(-1).bluff.laughs[j],1)
  assert.deepEqual(read(-1).bluff.scores,bluff.scores)
  host('bluffNext')
  assert.equal(room.g.applause[0],1)
  host('bluffClose')
  host('bluffClose')
  assert.throws(()=>host('bluffShow',undefined,version))
  assert.equal(read(0).bluff.showAll,undefined)
  assert.equal(Bluff.headlines(read(1).bluff).length,1)
})

test('Konfettin ökar per lurad spelare. Guldet kräver att hela motståndarsidan föll för samma bluff',()=>{
  for(let n=3;n<=8;n++){
    let last=0
    for(let i=0;i<n;i++){
      const {sweep,pieces}=Bluff.celebration(i,n,1)
      assert.equal(sweep,i===n-1)
      assert.ok(pieces>last)
      if(!i) assert.equal(pieces,1)
      last=pieces
    }
    assert.equal(Bluff.celebration(n,n,0).sweep,false)
  }
  assert.deepEqual(Bluff.celebration(2,4,2),Bluff.celebration(2,3,1))
  assert.equal(Bluff.celebration(1,3,2).sweep,false)
})

test('Finalen överlever omladdning. Bara värden kan hoppa över den och ingen kan ändra poängen',()=>{
  const {room,host,read,send,advance}=group()
  host('start',options)
  let stale
  for(let j=0;j<3;j++){
    assert.throws(()=>host('bluffSkip'))
    for(let i=0;i<3;i++) send(i,'bluffWrite','Tidningsanka '+i)
    const lie=read(0).bluff.own
    send(1,'bluffVote',lie)
    send(2,'bluffVote',lie)
    stale=host('bluffClose').version
    assert.throws(()=>host('bluffSkip'))
    host('bluffNext')
  }
  const {version,bluff}=read(-1)
  assert.equal(bluff.elapsed,0)
  assert.equal(bluff.skipped,undefined)
  assert.deepEqual(bluff.scores,[6,0,0])
  const plan=Bluff.ceremony(bluff)
  assert.deepEqual(plan.comic,[])
  assert.deepEqual(plan.finalists,[0,1,2])
  assert.equal(plan.frames[1].id,'prize')
  assert.equal(bluff.best.count,2)
  advance(10100)
  room.g=JSON.parse(JSON.stringify(room.g))
  const fresh=read(2).bluff
  assert.equal(fresh.elapsed,10100)
  assert.deepEqual(Bluff.ceremony(fresh),plan)
  assert.throws(()=>host('bluffNext',undefined,stale))
  assert.throws(()=>host('bluffShow'))
  assert.throws(()=>send(2,'bluffSkip'))
  assert.throws(()=>send(2,'bluffVote',0,stale))
  for(let i=0;i<2;i++) assert.equal(host('bluffSkip').version,version)
  assert.deepEqual(read(0).bluff,{...fresh,skipped:true})
  host('reset')
  host('start',options)
  assert.throws(()=>host('bluffSkip',undefined,version))
  assert.equal(read(1).bluff.phase,'write')
})

test('Delad vinst utan stämplar eller träffar går direkt från löpsedeln till poängjakten',()=>{
  const {room,host,read}=group(8)
  host('start',options)
  for(let j=0;j<3;j++){
    host('bluffClose')
    host('bluffClose')
    host('bluffNext')
  }
  const t=read(-1).bluff,plan=Bluff.ceremony(t)
  assert.deepEqual(plan.winners,[0,1,2,3,4,5,6,7])
  assert.deepEqual(plan.finalists,plan.winners)
  assert.deepEqual(plan.frames.map(f=>f.id),['press','race','drum','winner'])
  for(const [k,f] of plan.frames.entries()) assert.equal(f.start,k?plan.frames[k-1].end:0)
  delete room.g.finalAt
  assert.equal(read(1).bluff.skipped,true)
})
