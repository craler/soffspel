import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import Room from '../shared/room.js'

const source=await readFile(new URL('../shared/peer-room.js',import.meta.url),'utf8')

// Simulera bara signalering och tråden mellan flikar. Inga anrop lämnar datorn.
function network(t){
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
  assert.ok(!wire.join('').includes(key))
  for(const id of peers.keys()){
    for(const secret of [key,first.key,second.key]) assert.ok(!id.includes(secret))
  }
  const closed=await tv.send({op:'close',code,key,version:start.state.version})
  assert.equal(closed.state.closed,true)
  assert.equal((await b.send({op:'poll',code,key:second.key})).gone,true)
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
