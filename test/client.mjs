import {test} from 'node:test'
import assert from 'node:assert/strict'
import RoomClient from '../shared/client.js'

const code = '654321'
const reply = state => ({key:'plats',code,state})
function setup(t, denied=false, values=new Map()) {
  const original = Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    setItem(k,v) {
      if (denied) throw Error('Minnet är fullt')
      values.set(k,v)
    },
    getItem:k => values.get(k) ?? null,
    removeItem:k => values.delete(k)
  }})
  t.after(() => {
    if (original) Object.defineProperty(globalThis,'sessionStorage',original)
    else delete globalThis.sessionStorage
  })
  const pending = [], events = {}
  const client = RoomClient.create({
    code,
    send(data) {
      const job = Promise.withResolvers()
      pending.push({data, ...job})
      return job.promise
    },
    view:res => events.state = res.state,
    busy:value => events.busy = value,
    network:value => events.lost = value,
    error:value => events.error = value,
    end:message => events.end = message || true,
    storage:ok => events.saved = ok
  })
  return {client, request:client.request, values, pending, events}
}

test('Sena läsningar och dubbeltryck skriver inte över ett skickat svar', async t => {
  const {request, pending, events} = setup(t)
  const join = request('join','Test')
  pending[0].resolve(reply({i:0,version:2,task:{draw:true}}))
  await join
  const delayed = request('poll')
  const send = request('send','bild')
  await request('send','bild')
  await request('poll')
  assert.equal(pending.length,3)
  assert.equal(pending[2].data.version,2)
  assert.equal(events.busy,true)
  const answer = {version:2,task:null,ready:[0]}
  pending[2].resolve(reply(answer))
  await send
  pending[1].resolve({gone:true,error:'För sent'})
  await delayed
  assert.equal(events.end,undefined)
  assert.deepEqual(events.state,answer)
  assert.equal(events.busy,false)
  const latest = request('poll')
  pending[3].resolve(reply({version:3,task:{draw:false}}))
  await latest
  assert.equal(events.state.version,3)
})

test('Ett förlorat svar på anslutning återanvänder försöket och sparar inga uppdrag', async t => {
  const {client,request,pending,events,values} = setup(t)
  const join = request('join','Test')
  pending[0].reject(Error('Avbrott'))
  await join
  assert.equal(events.lost,true)
  assert.equal(client.pendingName(),'Test')
  assert.match(pending[0].data.joinId,/^[0-9a-f]{32}$/)
  const retry = request('join','Test')
  assert.equal(pending[0].data.joinId,pending[1].data.joinId)
  pending[1].resolve(reply({i:0,version:7,task:{item:{text:'Privat'}}}))
  await retry
  assert.equal(events.lost,false)
  assert.equal(values.size,1)
  assert.deepEqual(JSON.parse(values.get('soffspel:'+code)),{key:'plats',code})
  assert.equal(client.pendingName(),'')
  const poll = request('poll')
  pending[2].resolve({gone:true,error:'Platsen finns inte kvar'})
  await poll
  assert.equal(events.end,'Platsen finns inte kvar')
  assert.equal(values.size,0)
  assert.equal(client.resume(),false)
})

for (const host of [false,true]) test('Oförändrade bilder återanvänds i ' + (host?'TV:n':'mobilen'), async t => {
  const {request, pending, events} = setup(t)
  const prop = host ? 'show' : 'task'
  const state = {i:host?-1:0,version:5,[prop]:{image:'test'}}
  const join = request(host?'create':'join','Test')
  pending[0].resolve(reply(state))
  await join
  const poll = request('poll')
  assert.equal(pending[1].data.seen,5)
  pending[1].resolve(reply({...state, [prop]:true,ready:[1]}))
  await poll
  assert.deepEqual(events.state,{...state,ready:[1]})
  const leave = request(host?'close':'leave')
  pending[2].resolve(reply(host?{closed:true}:{left:true}))
  await leave
  assert.equal(events.end,true)
})

test('Utan tillgång till lagring kan man fortfarande delta med en varning', async t => {
  const {request, pending, events, values} = setup(t,true)
  const join = request('join','Test')
  assert.equal(events.saved,false)
  pending[0].resolve(reply({i:0,version:1}))
  await join
  assert.equal(events.saved,false)
  assert.equal(values.size,0)
  const poll = request('poll')
  assert.equal(pending[1].data.key,'plats')
  pending[1].resolve(reply({i:0,version:2}))
  await poll
  assert.equal(events.state.version,2)
})

test('Omladdning i samma flik hämtar hela uppdraget en gång', async t => {
  const saved = new Map([['soffspel:'+code, JSON.stringify({code,key:'plats'})]])
  const {client,request,pending,events} = setup(t,false,saved)
  assert.ok(client.resume())
  assert.deepEqual(JSON.parse(JSON.stringify(pending[0].data)),{code,key:'plats',op:'poll'})
  const task = {draw:false,item:{image:'bild'}}
  pending[0].resolve(reply({i:1,version:4,task}))
  await pending[0].promise
  const poll = request('poll')
  assert.equal(pending[1].data.seen,4)
  pending[1].resolve(reply({i:1,version:4,task:true}))
  await poll
  assert.deepEqual(events.state.task,task)
})

test('Rattrörelser, lampdrag och balans låser inte knapparna och en gammal rörelse ersätter aldrig ett nyare svar',async t=>{
  const {request,pending,events}=setup(t)
  const join=request('join','Test')
  pending[0].resolve(reply({i:0,version:4,tick:{}}))
  await join
  const drag=request('tick',{event:'aim',seq:1,x:4,y:5})
  assert.equal(events.busy,false)
  await request('poll')
  assert.equal(pending.length,2)
  const answer=request('tick',{event:'code',digits:'14',attempt:0})
  assert.equal(events.busy,true)
  pending[2].resolve(reply({i:0,version:5,tick:{}}))
  await answer
  pending[1].resolve(reply({i:0,version:4,tick:{}}))
  await drag
  assert.equal(events.state.version,5)
  const balance=request('tick',{event:'steady'})
  assert.equal(events.busy,false)
  pending[3].resolve({error:'För sent'})
  await balance
  assert.equal(events.error,'')
  const scan=request('tick',{event:'scan',frequency:950,seq:1})
  assert.equal(events.busy,false)
  const lock=request('tick',{event:'tune',frequency:950})
  assert.equal(events.busy,true)
  pending[5].resolve(reply({i:0,version:5,tick:{live:{tuned:true}}}))
  await lock
  pending[4].resolve(reply({i:0,version:5,tick:{live:{tuned:false}}}))
  await scan
  assert.equal(events.state.tick.live.tuned,true)
})
