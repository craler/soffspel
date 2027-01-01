import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'
import TickGame from '../games/tick/game.js'

const source=await readFile(new URL('../shared/peer-room.js',import.meta.url),'utf8')

// Simulera bara signalering och tråden mellan flikar. Inga anrop lämnar datorn.
function network(t,afterOpen){
  const peers=new Map(),wire=[]
  class Channel extends EventEmitter {
    open=true
    send(packet){
      wire.push(packet)
      queueMicrotask(()=>this.other.emit('data',packet))
    }
    close(){
      if(!this.open) return
      this.open=false
      this.emit('close')
      this.other.close()
    }
  }
  class Peer extends EventEmitter {
    channels=[]
    constructor(id){
      super()
      this.id=id
      peers.set(id,this)
      queueMicrotask(()=>this.emit('open',id))
    }
    connect(id){
      const local=new Channel(),remote=new Channel()
      local.other=remote
      remote.other=local
      this.channels.push(local)
      peers.get(id).channels.push(remote)
      queueMicrotask(()=>{
        peers.get(id).emit('connection',remote)
        local.emit('open')
        afterOpen?.(local)
      })
      return local
    }
    destroy(){
      this.destroyed=true
      peers.delete(this.id)
      for(const c of this.channels) c.close()
    }
  }
  function tab(code=''){
    const location=new URL('https://spel.example/soffspel/index.html'+(code?'#'+code:''))
    const window={addEventListener(event,fn){ if(event==='pagehide') t.after(fn) }}
    const context={window,location,Room,Peer,URL,TextEncoder,TextDecoder,crypto,setTimeout,clearTimeout,setInterval(){}}
    return runInNewContext(source+'\nPeerRoom',context)
  }
  return {tab,wire,peers}
}

test('Om kanalen stängs direkt när den öppnas går det att ansluta igen', {timeout:2000},async t=>{
  let first=true
  const {tab,wire}=network(t,channel=>{
    if(first) channel.close()
    first=false
  })
  const tv=tab()
  const {code}=await tv.send({op:'create'})
  const phone=tab(code)
  const join={op:'join',code,name:'Test'}
  await assert.rejects(phone.send(join),/Kanalen stängdes/)
  assert.equal(wire.length,0)
  const result=await phone.send(join)
  assert.equal(result.state.names.length,1)
  assert.equal(result.state.i,0)
})

test('TV-värden behåller nyckeln lokalt. Mobiler kan varken styra rummet eller läsa andra nycklar',async t=>{
  const {tab,wire,peers}=network(t)
  const tv=tab()
  const {code,key,address}=await tv.send({op:'create'})
  assert.equal(address,'https://spel.example/soffspel')
  assert.equal(tv.persistent,false) // Här saknas IndexedDB. Rummet fungerar i minnet.
  const a=tab(code),b=tab(code)
  const [first,second]=await Promise.all([
    a.send({op:'join',code,name:'Test A'}),b.send({op:'join',code,name:'Test B'})
  ])
  for(const op of ['start','close','reset','remove','skip']){
    const denied=await a.send({op,code,key:first.key,version:2,value:'tick'})
    assert.ok(denied.error)
  }
  const start=await tv.send({op:'start',code,key,version:2,value:'tick'})
  assert.equal(start.state.tick.clue,undefined)
  const view=await b.send({op:'poll',code,key:second.key})
  assert.equal(view.state.tick.target,first.state.i)
  assert.ok(!JSON.stringify(view).includes(first.key))
  assert.ok(start.state.tick.roomHints)
  assert.ok(!wire.join('').includes('roomHints'))
  assert.ok(!wire.join('').includes(key))
  for(const id of peers.keys()){
    for(const secret of [key,first.key,second.key]) assert.ok(!id.includes(secret))
  }
  const closed=await tv.send({op:'close',code,key,version:start.state.version})
  assert.equal(closed.state.closed,true)
  assert.equal((await b.send({op:'poll',code,key:second.key})).gone,true)
})

// Kodlåset och UV-radion tillhör samma kategori och spelas i olika rundor.
for(const target of ['safe','radio'])test('TV-ledtrådar behålls lokalt för '+target+' och sista kabeln',async t=>{
  let seed=127
  const roll=t.mock.method(Math,'random',()=>((seed=seed*16807%2147483647)/2147483647))
  const {tab,wire}=network(t),tv=tab()
  const {code,key}=await tv.send({op:'create'})
  const phones=Array.from({length:5},()=>tab(code))
  const players=await Promise.all(phones.map((p,i)=>p.send({op:'join',code,name:'Test '+i})))
  const mobile=(i,op,version,value)=>phones[i].send({op,code,key:players[i].key,version,value})
  let lobby=5,start
  for(let trial=0;trial<15;trial++){
    start=await tv.send({op:'start',code,key,version:lobby,value:'tick'})
    roll.mock.resetCalls()
    if(start.state.tick.modules.includes(target))break
    lobby=(await tv.send({op:'reset',code,key,version:start.state.version})).state.version
  }
  const {modules,roomHints}=start.state.tick
  assert.ok(modules.includes(target))
  assert.ok(!(modules.includes('safe')&&modules.includes('radio')))
  assert.ok(start.state.tick.remainingMs>200000)
  let {version}=start.state
  for(const module of modules){
    const hands=await Promise.all(players.map((_,i)=>mobile(i,'poll')))
    const choices=hands.map(({state:{tick}})=>{
      const source=hands.find(hand=>hand.state.i===tick.source)
      return TickGame.solve(module,tick.question,source.state.tick.clue,roomHints)
    })
    if(module==='safe'){
      const request=await mobile(0,'inspect',version)
      assert.equal(request.state.version,version)
      assert.equal(request.state.tick.inspected,true)
      assert.equal('inspections' in request.state.tick,false)
      const host=await tv.send({op:'poll',code,key})
      assert.equal(host.state.tick.inspections,1)
      assert.equal(host.state.version,version)
      assert.ok((await mobile(0,'tick',version,{choice:choices[0][0],attempt:0})).error)
      assert.ok((await mobile(0,'tick',version,{choice:choices[0].slice(0,2),attempt:0})).error)
    }
    const results=await Promise.all(choices.map((choice,i)=>mobile(i,'tick',version,{choice,attempt:0})))
    assert.ok(results.every(result=>!result.error))
    const state=(await tv.send({op:'poll',code,key})).state
    assert.equal(state.version,++version)
    assert.deepEqual(state.tick.roomHints,roomHints)
    if(module==='wires'){
      assert.equal(state.tick.status,'won')
      assert.deepEqual(Array.from(state.tick.cut).sort(),[0,1,2,3,4])
    }
  }
  for(const secret of ['roomHints','"serial"','"wall"','"cables"','"uvMarks"',key]) assert.ok(!wire.join('').includes(secret))
})

test('TV:n bestämmer nivån och en mobil får tillbaka rätt modell vid ny anslutning',async t=>{
  const {tab,wire}=network(t),tv=tab()
  const {code,key}=await tv.send({op:'create'})
  const a=tab(code),b=tab(code)
  const player=await a.send({op:'join',code,name:'Test A'})
  await b.send({op:'join',code,name:'Test B'})
  const start={op:'start',code,key,version:2,value:{game:'tick',level:4}}
  assert.ok((await a.send({...start,key:player.key})).error)
  const {state}=await tv.send(start)
  assert.equal(state.tick.level,4)
  assert.equal(state.tick.model,3)
  assert.equal(Math.abs(state.tick.roomHints.shift),1)
  const poll={op:'poll',code,key:player.key}
  const before=(await a.send(poll)).state.tick
  const after=(await tab(code).send(poll)).state.tick
  assert.equal(after.level,4)
  assert.equal(after.model,3)
  assert.equal(after.question,before.question)
  assert.deepEqual(Array.from(after.clue),Array.from(before.clue))
  assert.ok(after.remainingMs<=before.remainingMs&&before.remainingMs<=120000)
  assert.ok(!('roomHints' in after))
  assert.doesNotMatch(wire.join(''),/"(shift|roomHints|serial|wall|cables)"/)
})

test('Försenad avläsning, samtidig teckning och en ny mobilflik behåller samma spelstatus',async t=>{
  const {tab}=network(t),tv=tab()
  const {code,key}=await tv.send({op:'create'})
  const phones=Array.from({length:3},()=>tab(code))
  const players=await Promise.all(phones.map((p,i)=>p.send({op:'join',code,name:'Test '+i})))
  const {state:{version}}=await tv.send({op:'start',code,key,version:3})
  const first={key:players[0].key,code,version}
  const image='data:image/png;base64,'+'A'.repeat(390000)
  const [poll,answer]=await Promise.all([
    phones[0].send({...first,op:'poll'}),phones[0].send({...first,op:'send',value:image})
  ])
  assert.equal(poll.state.task.draw,true)
  assert.equal(answer.state.task,null)
  assert.equal((await tab(code).send({...first,op:'poll'})).state.ready[0],players[0].state.i)
  const advanced=await tv.send({op:'skip',code,key,version})
  const next=players.findIndex(p=>p.state.i===(players[0].state.i+1)%3)
  const mobile={code,key:players[next].key,op:'poll'}
  assert.equal((await phones[next].send(mobile)).state.task.item.image,image)
  assert.equal((await phones[next].send({...mobile,seen:advanced.state.version})).state.task,true)
  const back=await tv.send({op:'reset',code,key,version:advanced.state.version})
  assert.equal(back.state.names.length,3)
  assert.ok((await phones[0].send({...first,op:'send',value:image})).error)
})

test('Bara mottagaren får samtalet i en webbomgång. Mobiler kan återansluta och dela kostnaden en gång',async t=>{
  const {tab}=network(t),tv=tab()
  const {code,key}=await tv.send({op:'create'})
  const screens=Array.from({length:4},()=>tab(code))
  const players=await Promise.all(screens.map((p,i)=>p.send({op:'join',code,name:'Prov '+i})))
  const host=async(op='poll',version,value)=>(await tv.send({op,code,key,version,value})).state
  const send=(i,version,value)=>screens[i].send({op:value?'tick':'poll',version,value,code,key:players[i].key})
  const read=async i=>(await send(i)).state.tick
  const round=await host('start',4,{game:'tick',mode:'live'})
  const hands=await Promise.all(screens.map((_,i)=>read(i)))
  for(const [i,tick] of hands.entries()){
    const choice=TickGame.solve(tick.modules[0],tick.question,hands[tick.source].clue,round.tick.roomHints)
    assert.ok((await send(i,round.version,{choice,attempt:0})).state)
  }
  const {version,tick}=await host()
  const {caller,lamp,tiles}=tick.live
  assert.equal(tick.live.phase,'blackout')
  assert.equal(tiles.length,6)
  assert.equal(tick.live.order,undefined)
  const {order,call}=(await read(caller)).live
  for(const i of screens.keys()){
    const view=await read(i)
    assert.equal(view.live.tiles,undefined)
    assert.equal(view.roomHints,undefined)
    assert.equal(view.live.call,i===caller?call:undefined)
    assert.equal(view.live.order?.length,i===caller?3:undefined)
  }
  await send(caller,version,{event:'pickup'})
  await send(lamp,version,{event:'aim',seq:17,x:50,y:65})
  screens[caller]=tab(code)
  screens[lamp]=tab(code)
  const phone=await read(caller)
  assert.deepEqual([...phone.live.order],[...order])
  assert.equal(phone.live.picked,true)
  assert.deepEqual([...(await read(lamp)).live.beam],[50,65])
  await send(caller,version,{event:'propose',bid:0})
  const replies=await Promise.all(screens.map((_,i)=>i).filter(i=>i!==caller).map(i=>
    send(i,version,{event:'buy',bid:1})))
  assert.equal(replies.filter(x=>x.state).length,1)
  assert.equal((await host()).tick.live.spent,15)
  const lobby=await host('reset',version)
  assert.ok((await host('start',lobby.version)).turns)
  assert.ok((await send(lamp,version,{event:'aim',seq:18,x:18,y:78})).error)
  assert.equal((await host()).tick,undefined)
})

test('Samma TV och mobil kan klura och byta spel utan ny kod',async t=>{
  const {tab}=network(t)
  const tv=tab()
  const {key,code}=await tv.send({op:'create'})
  const phone=tab(code)
  const joined=await phone.send({op:'join',code,name:'Test'})
  const value={game:'klur',level:3,pack:'text',count:5,seconds:40}
  const quiz=await tv.send({op:'start',code,key,version:joined.state.version,value})
  const version=quiz.state.version
  const req={key:joined.key,code,version}
  const received=await phone.send({...req,op:'klur',value:{edit:0,pick:2}})
  assert.equal(received.state.klur.pick,2)
  assert.equal(received.state.klur.answer,undefined)
  assert.ok((await phone.send({...req,op:'reveal'})).error)
  const reveal=await tv.send({op:'reveal',key,code,version})
  assert.equal(reveal.state.klur.phase,'reveal')
  const returned=await tv.send({op:'reset',key,code,version:reveal.state.version})
  assert.deepEqual([...returned.state.avatars],[...joined.state.avatars])
  assert.ok((await phone.send({...req,op:'klur',value:{edit:1,pick:1}})).error)
})

test('QR-förhandsvisning berättar bara vilket spel som väntar och reserverar ingen plats',async t=>{
  const {tab}=network(t),tv=tab()
  const {key,code,state}=await tv.send({op:'create',value:{game:'tick',mode:'duo'}})
  const phone=tab(code)
  const preview=()=>phone.send({op:'preview',code})
  assert.deepEqual(JSON.parse(JSON.stringify(await preview())),{game:'tick'})
  const game={game:'relay',seconds:60,pack:'rebus'}
  const changed=await tv.send({op:'setup',code,key,version:state.version,value:game})
  assert.equal(changed.state.names.length,0)
  assert.equal((await preview()).game,'relay')
  const joined=await phone.send({op:'join',code,name:'Prov'})
  assert.deepEqual({...joined.state.lobby},game)
  assert.equal(joined.state.i,0)
  const quiz={game:'klur',pack:'text',count:5,level:2,seconds:25}
  assert.ok((await phone.send({op:'setup',code,key:joined.key,version:joined.state.version,value:quiz})).error)
  await tv.send({op:'setup',code,key,version:joined.state.version,value:quiz})
  assert.deepEqual({...(await phone.send({op:'poll',code,key:joined.key})).state.lobby},quiz)
  assert.deepEqual(JSON.parse(JSON.stringify(await preview())),{game:'klur'})
})

test('Bluffbyrån via TV-fliken behåller privata kort, spärrar dubbla röster och kan byta spel',async t=>{
  const {tab,wire}=network(t),tv=tab()
  const value={game:'bluff',count:3,seconds:0}
  const {code,key}=await tv.send({op:'create',value})
  const phones=[tab(code),tab(code),tab(code)]
  assert.equal((await phones[0].send({op:'preview',code})).game,'bluff')
  const ids=[]
  for(const name of ['Test A','Test B','Test C']){
    const joined=await phones[ids.length].send({op:'join',code,name})
    ids.push(joined.key)
  }
  const host=(op,version,value)=>tv.send({op,key,code,version,value})
  const send=(i,op,version,value)=>phones[i].send({key:ids[i],op,code,version,value})
  const read=async i=>(await send(i,'poll')).state
  const lobby=await read(0)
  const mode={player:0,mode:'cards'}
  assert.ok((await send(0,'bluffMode',lobby.version,mode)).error)
  const aMode=(await host('bluffMode',lobby.version,mode)).state
  const bMode=(await host('bluffMode',aMode.version,{...mode,player:1})).state
  assert.equal((await read(0)).bluffMode,'cards')
  assert.equal((await read(2)).bluffMode,'write')
  const start=(await host('start',bMode.version,value)).state
  const version=start.version
  const a=(await read(0)).bluff.choices
  assert.equal(a.length,3)
  assert.equal(start.bluff.choices,undefined)
  assert.ok((await send(2,'bluffHelp',version)).error)
  const b=(await read(1)).bluff.choices
  assert.equal(new Set([...a,...b]).size,6)
  assert.equal((await read(2)).bluff.choices,undefined)
  phones[0]=tab(code)
  assert.deepEqual([...(await read(0)).bluff.choices],[...a])
  await send(0,'bluffWrite',version,2)
  assert.equal((await read(0)).bluff.written,a[2])
  assert.equal((await read(2)).bluff.written,null)
  assert.ok((await send(0,'bluffWrite',version,1)).error)
  await send(1,'bluffWrite',version,0)
  const vote=(await send(2,'bluffWrite',version,'Testalternativ')).state
  assert.equal(vote.bluff.phase,'vote')
  assert.equal(vote.bluff.authors,undefined)
  const j=vote.bluff.answers.indexOf(a[2])
  assert.ok(j>=0)
  assert.ok((await send(0,'bluffVote',vote.version,j)).error)
  await send(1,'bluffVote',vote.version,j)
  phones[1]=tab(code)
  assert.equal((await read(1)).bluff.pick,j)
  assert.equal((await read(2)).bluff.pick,null)
  assert.ok((await send(1,'bluffVote',vote.version,j)).error)
  for(const op of ['bluffNext','bluffClose','bluffSkip','reset']) assert.ok((await send(1,op,vote.version)).error)
  assert.ok(!wire.join('').includes('"authors"'))
  assert.ok(!wire.join('').includes(key))
  const result=(await host('bluffClose',vote.version)).state
  assert.equal(result.bluff.bonus[0],1)
  assert.equal((await read(2)).bluff.answer,result.bluff.answer)
  assert.ok((await send(1,'bluffShow',result.version)).error)
  assert.equal((await read(2)).bluff.showAll,undefined)
  assert.equal((await host('bluffShow',result.version)).state.version,result.version)
  phones[2]=tab(code)
  assert.equal((await read(2)).bluff.showAll,true)
  assert.equal((await send(1,'bluffLaugh',result.version,j)).state.bluff.laugh,j)
  assert.equal((await read(2)).bluff.laughs[j],1)
  const reset=(await host('reset',result.version)).state
  assert.ok((await send(1,'bluffLaugh',result.version,j)).error)
  assert.equal((await read(0)).bluffMode,'cards')
  assert.equal((await read(1)).bluffMode,'cards')
  const setup=await host('setup',reset.version,{game:'relay',pack:'mixed',seconds:0})
  assert.deepEqual([...setup.state.names],[...lobby.names])
  assert.deepEqual([...setup.state.avatars],[...lobby.avatars])
  assert.ok((await send(2,'bluffVote',vote.version,j)).error)
  assert.equal((await read(0)).lobby.game,'relay')
})
