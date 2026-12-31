import Room from './room.js'

const maxBytes=401000, maxRooms=24, idleMs=3600000
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const missing='Rummet finns inte kvar'
class RequestError extends Error {
  constructor(message='Felaktig förfrågan',status=400){
    super(message)
    this.status=status
  }
}

async function readRequest(request,url){
  const origin=request.headers.get('Origin')
  if(request.method!=='POST'||url.pathname!=='/room'||!request.body||
    (origin!==null&&origin!==url.origin)||
    request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') throw new RequestError()
  if(Number(request.headers.get('Content-Length'))>maxBytes) throw new RequestError('För stor förfrågan',413)
  let bytes=0,text=''
  const decoder=new TextDecoder(), reader=request.body.getReader()
  for(;;){
    const {value,done}=await reader.read()
    if(done) break
    bytes+=value.byteLength
    if(bytes>maxBytes){
      await reader.cancel()
      throw new RequestError('För stor förfrågan',413)
    }
    text+=decoder.decode(value,{stream:true})
  }
  let data
  try{ data=JSON.parse(text+decoder.decode()) }catch{ throw new RequestError() }
  if(typeof data?.op!=='string'||(bytes>2048&&data.op!=='send')) throw new RequestError()
  if(data.op!=='create'&&(typeof data.code!=='string'||!/^\d{6}$/.test(data.code))) throw new RequestError()
  if(!['create','join'].includes(data.op)&&typeof data.key!=='string') throw new RequestError()
  return data
}

// Bara skapande och anslutning behöver en räknare. Spara inte råa IP-adresser.
async function admit(db,request,op){
  const minute=Math.floor(Date.now()/60000)
  const client=request.headers.get('CF-Connecting-IP')||'local'
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(minute+':'+op+':'+client))
  const id=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  const [limit]=await db.batch([
    db.prepare(`INSERT INTO room_limits(id,minute,attempts) VALUES(?,?,1)
      ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 WHERE attempts<?`).bind(id,minute,op==='create'?8:48),
    db.prepare('DELETE FROM room_limits WHERE minute<?').bind(minute),
    db.prepare('DELETE FROM rooms WHERE used<=?').bind(Date.now()-idleMs)
  ])
  if(!limit.meta.changes) throw new RequestError('För många försök. Vänta en minut.',429)
}

const encode=room=>JSON.stringify({...room,usedIds:[...room.usedIds]})
async function create(db,value){
  let room
  try{ room=new Room(Date.now,value) }catch{ throw new RequestError() }
  for(let i=0;i<4;i++){
    const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
    const result=await db.prepare(`INSERT OR IGNORE INTO rooms(code,revision,used,data)
      SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM rooms)<?`)
      .bind(code,crypto.randomUUID(),room.used,encode(room),maxRooms).run()
    if(result.meta.changes) return {code,key:room.host,state:room.view(-1)}
  }
  throw new RequestError('Alla rum används. Försök igen senare.',429)
}

function restore(row){
  const room=Object.assign(Object.create(Room.prototype),JSON.parse(row.data),{now:Date.now})
  room.usedIds=new Set(room.usedIds)
  const seen=JSON.parse(row.seen)
  for(const p of room.players) p.seen=Math.max(p.seen,seen[p.avatar]||0)
  return room
}

// En öppen flik ska inte hålla ett övergivet rum vid liv. Endast spelval
// och anslutningar förlänger rummet. Närvaro uppdateras separat.
async function heartbeat(db,row,room,i){
  const p=room.players[i]
  await db.prepare(`UPDATE rooms SET seen=json_set(seen,?,?)
    WHERE code=? AND revision=?`).bind('$."'+p.avatar+'"',p.seen,row.code,row.revision).run()
}

// En revision är unik per skrivning. Rumsversionen däremot delas av alla
// spelare under ett steg. En förlorad skrivning får varken lägga till eller
// ta bort bilder, så även bildfrågan i samma transaktion testar revisionen.
async function persist(db,row,room,op){
  const {code,revision}=row
  if(room.closed){
    const result=await db.prepare('DELETE FROM rooms WHERE code=? AND revision=?').bind(code,revision).run()
    return result.meta.changes
  }
  const next=crypto.randomUUID()
  let images
  if(op==='reset'){
    images=db.prepare(`DELETE FROM drawings WHERE code=?
      AND EXISTS(SELECT 1 FROM rooms WHERE code=? AND revision=?)`).bind(code,code,next)
  }else if(op==='send'){
    const entry=room.g.chains.map(chain=>chain.at(-1)).find(item=>item.image?.startsWith('data:'))
    if(entry){
      const png=entry.image
      entry.image=crypto.randomUUID()
      images=db.prepare(`INSERT INTO drawings(code,id,png)
        SELECT code,?,? FROM rooms WHERE code=? AND revision=?`).bind(entry.image,png,code,next)
    }
  }
  const update=db.prepare(`UPDATE rooms SET revision=?,used=max(used,?),data=?
    WHERE code=? AND revision=?`).bind(next,room.used,encode(room),code,revision)
  const saved=images?(await db.batch([update,images]))[0]:await update.run()
  return saved.meta.changes
}

async function visibleDrawings(db,code,state){
  const items=state.show?.items||[state.task?.item]
  const visible=items.filter(item=>item?.image)
  if(!visible.length) return
  const result=await db.batch(visible.map(item=>
    db.prepare('SELECT png FROM drawings WHERE code=? AND id=?').bind(code,item.image)))
  for(const [index,item] of visible.entries()){
    const png=result[index].results[0]?.png
    if(!png) throw new RequestError('Omgången har ändrats')
    item.image=png
  }
}

async function act(db,data){
  const {code,op}=data
  for(let retry=0;retry<12;retry++){
    const row=await db.prepare('SELECT * FROM rooms WHERE code=?').bind(code).first()
    if(!row||row.used<=Date.now()-idleMs){
      if(row) await db.prepare('DELETE FROM rooms WHERE code=? AND used<=?').bind(code,Date.now()-idleMs).run()
      throw new RequestError(missing,410)
    }
    const room=restore(row)
    const previous=room.version
    const seen=room.players.find(p=>p.key===data.key)?.seen
    let key=data.key,state
    try{
      if(op==='join'){
        if(room.usedIds.size>=128&&!room.usedIds.has(data.joinId)) throw Error('Rummet har haft för många anslutningar')
        key=room.join(data.name,data.joinId)
      }
      state=room.act({...data,key,op:op==='join'?'poll':op})
    }catch(error){
      // Bara spelets egna, avsiktliga feltexter får lämna servern.
      if(error.constructor!==Error) throw error
      // Utan giltig nyckel ska ett uppslag inte avslöja om koden används.
      if(error.message===missing||error.message==='Platsen finns inte kvar') throw new RequestError(missing,410)
      throw new RequestError(error.message)
    }
    if(op==='poll'&&previous===room.version){
      if(state.i>=0&&room.used-seen>=5000) await heartbeat(db,row,room,state.i)
    }else if(!await persist(db,row,room,op)) continue
    if(op==='poll'&&data.seen===state.version){
      if(state.task) state.task=true
      if(state.show&&state.i<0) state.show=true
    }
    await visibleDrawings(db,code,state)
    return {code,key,state}
  }
  throw new RequestError('Många svar samtidigt. Prova igen.',409)
}

export async function handleRoom(request,db){
  try{
    const url=new URL(request.url)
    const data=await readRequest(request,url)
    if(data.op==='create'||data.op==='join') await admit(db,request,data.op)
    const result=data.op==='create'?await create(db,data.value):await act(db,data)
    return Response.json({...result,address:url.origin},{headers})
  }catch(error){
    const safe=error instanceof RequestError
    return Response.json({error:safe?error.message:'Kunde inte nå rummet. Försök igen.'},
      {status:safe?error.status:503,headers})
  }
}
