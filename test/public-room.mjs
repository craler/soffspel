import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {setImmediate} from 'node:timers/promises'
import {handleRoom} from '../shared/public-room.mjs'
import TickGame from '../games/tick/game.js'

const migration=await readFile(new URL('../hosting/drizzle/0000_rooms.sql',import.meta.url),'utf8')
const address='https://spel.example'
const png='data:image/png;base64,'

// Samma SQL som i drift. Vänta efter en läsning så att flera anrop medvetet
// försöker skriva utifrån samma revision.
function database(t){
  const sql=new DatabaseSync(':memory:')
  t.after(()=>sql.close())
  sql.exec('PRAGMA foreign_keys=ON')
  for(const statement of migration.split('--> statement-breakpoint')) sql.exec(statement)
  const db={
    sql,reads:0,conflicts:0,
    prepare(query){
      return {bind(...values){
        const stmt=sql.prepare(query)
        return {
          async first(){
            const row=stmt.get(...values)
            await setImmediate()
            return row
          },
          run(){
            if(query.startsWith('SELECT')){
              if(query.includes('FROM drawings')) db.reads++
              return {results:stmt.all(...values)}
            }
            const {changes}=stmt.run(...values)
            if(!changes&&query.startsWith('UPDATE rooms SET revision=')) db.conflicts++
            return {meta:{changes}}
          }
        }
      }}
    },
    async batch(statements){
      sql.exec('BEGIN')
      try{
        const results=statements.map(stmt=>stmt.run())
        sql.exec('COMMIT')
        return results
      }catch(error){
        sql.exec('ROLLBACK')
        throw error
      }
    }
  }
  return db
}

async function post(db,data,headers={}){
  const request=new Request(address+'/room',{method:'POST',
    headers:{'content-type':'application/json',origin:address,...headers},
    body:typeof data==='string'?data:JSON.stringify(data)})
  const response=await handleRoom(request,db)
  assert.equal(response.headers.get('cache-control'),'no-store')
  return {status:response.status,...await response.json()}
}

async function setup(t,n){
  const db=database(t)
  const tv=await post(db,{op:'create'})
  assert.equal(tv.status,200)
  assert.equal(tv.address,address)
  assert.match(tv.code,/^\d{6}$/)
  assert.equal(tv.state.i,-1)
  const {code}=tv
  const joins=Array.from({length:n},(_,i)=>({op:'join',code,name:'P'+i,joinId:String(i).padStart(32,'0')}))
  const players=await Promise.all(joins.map(data=>post(db,data)))
  for(const player of players) assert.equal(player.status,200)
  players.sort((a,b)=>a.state.i-b.state.i)
  const host=(op,version,value,seen)=>post(db,{op,code,key:tv.key,version,value,seen})
  const phone=(i,op='poll',version,value,seen)=>post(db,{op,code,key:players[i].key,version,value,seen})
  const count=()=>db.sql.prepare('SELECT count(*) AS n FROM drawings').get().n
  return {db,host,phone,players,joins,tv,count}
}

test('Webbrum nekar andra ursprung, för stora anrop och fel format utan att visa databasfel',async t=>{
  const db=database(t), create={op:'create'}
  assert.equal((await post(db,create,{origin:'https://annan.example'})).status,400)
  assert.equal((await post(db,create,{'content-type':'text/plain'})).status,400)
  assert.equal((await post(db,'{')).status,400)
  assert.equal((await post(db,create,{'content-length':'401001'})).status,413)
  assert.equal((await post(db,'å'.repeat(201000))).status,413)
  assert.equal(db.sql.prepare('SELECT COUNT(*) AS n FROM rooms').get().n,0)
  const failure=await post({prepare(){throw Error('D1 privat uppgift')}},create)
  assert.equal(failure.status,503)
  assert.doesNotMatch(failure.error,/D1|privat/)
})

test('Fel nyckel går inte att skilja från okänd kod och en mobil kan inte bli värd',async t=>{
  const {db,phone,tv}=await setup(t,3)
  const poll={op:'poll',code:tv.code,key:'fel'}
  const denied=await post(db,poll)
  assert.deepEqual(denied,{status:410,error:'Rummet finns inte kvar'})
  assert.deepEqual(await post(db,{...poll,code:'000000'}),denied)
  assert.equal((await phone(0,'start',3,'tick')).status,400)
  assert.equal((await phone(0,'close',3)).status,400)
  assert.equal((await phone(0)).state.version,3)
})

test('Åtta samtidiga mobiler sparar över 3 MB bilder var för sig och bara synliga bilder hämtas',async t=>{
  const {db,host,phone,players,tv,count}=await setup(t,8)
  const start=await host('start',8)
  assert.equal(start.status,200)
  const images=players.map((_,i)=>png+String(i).repeat(390000))
  db.conflicts=0
  const results=await Promise.all(images.map((image,i)=>phone(i,'send',start.state.version,image)))
  for(const result of results) assert.equal(result.status,200)
  assert.ok(db.conflicts>0)
  assert.equal(count(),8)
  const row=db.sql.prepare('SELECT data FROM rooms').get()
  assert.ok(row.data.length<10000)
  assert.ok(!row.data.includes(png))
  const current=await host('poll')
  assert.equal(current.state.step,1)
  assert.equal(current.state.version,start.state.version+1)
  assert.equal((await phone(0,'send',start.state.version,images[0])).status,400)
  assert.equal(count(),8)
  const before=db.reads
  const task=await phone(0)
  assert.equal(db.reads,before+1)
  assert.equal(task.state.task.item.image,images[7])
  const cached=await phone(0,'poll',undefined,undefined,task.state.version)
  assert.equal(cached.state.task,true)
  assert.equal(db.reads,before+1)
  for(const p of [tv,...players.slice(1)]) assert.ok(!JSON.stringify(cached).includes(p.key))
  let version=current.state.version
  for(let turn=1;turn<8;turn++) version=(await host('skip',version)).state.version
  assert.equal((await phone(0)).state.show,true)
  assert.equal(db.reads,before+1)
  const show=await host('next',version)
  assert.equal(show.state.show.items[1].image,images[0])
  const cachedShow=await host('poll',undefined,undefined,show.state.version)
  assert.equal(cachedShow.state.show,true)
  assert.equal(db.reads,before+2)
  const lobby=await host('reset',show.state.version)
  assert.equal(count(),0)
  assert.deepEqual(lobby.state.avatars,current.state.avatars)
})

test('Återanslutning och närvaro kräver ingen omskrivning av speldata vid varje avläsning',async t=>{
  t.mock.timers.enable({apis:['Date'],now:10000000})
  const {db,host,phone,players,joins}=await setup(t,2)
  const started=await host('start',2,'tick')
  const replay=await post(db,joins[0])
  assert.equal(replay.key,players.find(p=>p.state.names[p.state.i]===joins[0].name).key)
  const first=(await phone(1)).state.tick
  const before=db.sql.prepare('SELECT * FROM rooms').get()
  const changes=()=>db.sql.prepare('SELECT total_changes() AS n').get().n
  const baseline=changes()
  for(let i=0;i<5;i++){
    await host('poll')
    await phone(0)
    t.mock.timers.tick(1000)
  }
  assert.equal(changes(),baseline)
  await phone(0)
  assert.equal(changes(),baseline+1)
  t.mock.timers.tick(11000)
  const after=db.sql.prepare('SELECT * FROM rooms').get()
  assert.equal(after.data,before.data)
  assert.equal(after.revision,before.revision)
  assert.deepEqual((await host('poll')).state.online,[true,false])
  const restored=await phone(1)
  assert.equal(restored.state.version,started.state.version)
  assert.ok(Array.isArray(restored.state.tick.clue))
  assert.equal(typeof restored.state.tick.question,'string')
  assert.equal(first.question,restored.state.tick.question)
  assert.deepEqual(first.clue,restored.state.tick.clue)
  t.mock.timers.tick(164000)
  const expired=await Promise.all([host('poll'),phone(0),phone(1)])
  for(const result of expired){
    assert.equal(result.state.tick.status,'lost')
    assert.equal(result.state.version,started.state.version+1)
  }
})

test('Lagrade rum behåller vald nivå tills värden startar en ny omgång',async t=>{
  t.mock.timers.enable({apis:['Date'],now:10000000})
  const {host,phone}=await setup(t,5)
  assert.equal((await host('start',5,{game:'tick',level:'3'})).status,400)
  const initial=await host('start',5,{game:'tick',level:3})
  assert.equal(initial.state.tick.remainingMs,180000)
  t.mock.timers.tick(41000)
  const restored=await phone(4)
  assert.equal(restored.state.tick.model,2)
  assert.equal(restored.state.tick.level,3)
  assert.equal(restored.state.tick.remainingMs,139000)
  const lobby=await host('reset',initial.state.version)
  const mixed=await host('start',lobby.state.version,'tick')
  assert.ok(!('level' in mixed.state.tick))
  assert.equal(mixed.state.tick.remainingMs,210000)
  assert.equal((await host('start',5,{game:'tick',level:4})).status,400)
  assert.equal((await phone(4)).state.version,mixed.state.version)
})

test('Ett dubbelt felsvar kostar bara tid en gång, alla samtidiga rätta svar räknas',async t=>{
  t.mock.timers.enable({apis:['Date'],now:10000000})
  // Den här kontrollen behöver ett giltigt felsvar. En oblandad lek börjar med Tidsbomber.
  t.mock.method(Math,'random',()=>.999999)
  const {host,phone,players}=await setup(t,4)
  const start=(await host('start',4,'tick')).state
  let version=start.version
  const {roomHints,modules}=start.tick
  for(let stage=0;stage<4;stage++){
    const hands=await Promise.all(players.map((_,i)=>phone(i)))
    const choices=hands.map(hand=>{
      const {question,source}=hand.state.tick
      assert.equal('roomHints' in hand.state.tick,false)
      return TickGame.solve(modules[stage],question,hands[source].state.tick.clue,roomHints)
    })
    if(!stage){
      const correct=choices[0]
      assert.equal(modules[0],'timers')
      const wrong={choice:(correct+1)%4,attempt:0}
      const attempts=await Promise.all([phone(0,'tick',version,wrong),phone(0,'tick',version,wrong)])
      assert.deepEqual(attempts.map(r=>r.status).sort(),[200,400])
      t.mock.timers.tick(1000)
    }
    const results=await Promise.all(choices.map((choice,i)=>
      phone(i,'tick',version,{choice,attempt:stage===0&&i===0?1:0})))
    for(const result of results){
      assert.equal(result.status,200)
      assert.equal('roomHints' in result.state.tick,false)
    }
    const tv=await host('poll')
    assert.equal(tv.state.version,++version)
    assert.equal(tv.state.tick.status,stage===3?'won':'playing')
    assert.deepEqual(tv.state.tick.roomHints,roomHints)
    assert.deepEqual(tv.state.tick.cut.slice().sort(),stage===3?[0,1,2,3]:[])
    assert.equal(tv.state.tick.remainingMs,174000)
    assert.equal(tv.state.tick.mistakes,1)
    assert.equal(tv.state.tick.clue,undefined)
    assert.equal(tv.state.tick.question,undefined)
  }
})

test('Avbrott, stängning och en timmes inaktivitet lämnar inga bilder kvar',async t=>{
  const {db,host,phone,count}=await setup(t,3)
  const {version}=(await host('start',3)).state
  await phone(0,'send',version,png+'AAAA')
  assert.equal(count(),1)
  const [reset]=await Promise.all([host('reset',version),phone(1,'send',version,png+'BBBB')])
  assert.equal(reset.status,200)
  assert.equal(count(),0)
  const again=await host('start',reset.state.version)
  await phone(0,'send',again.state.version,png+'CCCC')
  assert.equal(count(),1)
  assert.equal((await host('close',again.state.version)).state.closed,true)
  assert.equal(count(),0)
  assert.equal((await phone(0)).status,410)
  const fresh=await post(db,{op:'create'})
  db.sql.prepare('INSERT INTO drawings(code,id,png) VALUES(?,?,?)').run(fresh.code,'test',png+'AAAA')
  db.sql.exec('UPDATE rooms SET used=0')
  await post(db,{op:'create'})
  assert.equal(count(),0)
  assert.equal((await post(db,{op:'poll',code:fresh.code,key:fresh.key})).status,410)
})

test('Kvarglömda öppna flikar förlänger inte ett inaktivt rum',async t=>{
  t.mock.timers.enable({apis:['Date'],now:10000000})
  const {host,phone}=await setup(t,2)
  for(let i=0;i<5;i++){
    t.mock.timers.tick(600000)
    assert.equal((await host('poll')).status,200)
    assert.equal((await phone(0)).status,200)
  }
  const game=await host('start',2,'tick')
  assert.equal(game.status,200)
  t.mock.timers.tick(3000000)
  assert.equal((await host('poll')).state.tick.status,'lost')
  t.mock.timers.tick(3000000)
  assert.equal((await phone(0)).status,200)
  t.mock.timers.tick(600000)
  assert.equal((await host('poll')).status,410)
  assert.equal((await phone(0)).status,410)
})

test('Rumsgränser gäller per minut och klient, utan att lagra IP-adressen',async t=>{
  t.mock.timers.enable({apis:['Date'],now:10000000})
  const db=database(t)
  const create=ip=>post(db,{op:'create'},{'CF-Connecting-IP':ip})
  for(let n=0;n<8;n++) assert.equal((await create('192.0.2.1')).status,200)
  assert.equal((await create('192.0.2.1')).status,429)
  assert.equal((await create('192.0.2.2')).status,200)
  assert.ok(!JSON.stringify(db.sql.prepare('SELECT * FROM room_limits').all()).includes('192.0.2.'))
  t.mock.timers.tick(60000)
  assert.equal((await create('192.0.2.1')).status,200)
  assert.equal(db.sql.prepare('SELECT COUNT(*) AS n FROM room_limits').get().n,1)
})
