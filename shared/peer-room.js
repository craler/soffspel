// GitHub Pages. Bara fliken med en sexsiffrig kod i adressen skickar anrop
// till nätet. Värden anropar Room lokalt, även efter en omladdning.
const PeerRoom = (() => {
  const phoneCode=/^#\d{6}$/.test(location.hash)?location.hash.slice(1):''
  const address=new URL('./',location.href).href.replace(/\/$/,'')
  const peerId=code=>'soffspel-craler-v1-'+code
  const idle=3600000, timeout=10000
  const gone={gone:true,error:'Rummet finns inte kvar'}
  const invalid={error:'Ogiltigt val'}
  let host, database, persistent=true, queue=Promise.resolve()

  // En tidsstämpel räcker vid vanliga avläsningar. De större, krypterade
  // ögonblicksbilderna skrivs bara när en spelare eller värden gör ett val.
  async function storage(action,code,record){
    if(!database) database=new Promise((resolve,reject)=>{
      const request=indexedDB.open('soffspel:peer:v1',1)
      request.onupgradeneeded=()=>{
        request.result.createObjectStore('rooms')
        request.result.createObjectStore('activity')
      }
      request.onsuccess=()=>resolve(request.result)
      request.onerror=request.onblocked=()=>reject(Error())
    })
    const db=await database
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(['rooms','activity'],'readwrite')
      const rooms=tx.objectStore('rooms'),activity=tx.objectStore('activity')
      let snapshot,last
      tx.oncomplete=()=>resolve(snapshot&&{data:snapshot.result,used:last.result})
      tx.onabort=()=>reject(Error())
      function remove(key){ rooms.delete(key); activity.delete(key) }
      if(action==='clean'){
        const cursor=activity.openCursor()
        cursor.onsuccess=()=>{
          const item=cursor.result
          if(!item) return
          if(item.value<=Date.now()-idle) remove(item.key)
          item.continue()
        }
      }else if(action==='load'){
        snapshot=rooms.get(code)
        last=activity.get(code)
      }else if(action==='delete') remove(code)
      else{
        if(record) rooms.put(record,code)
        activity.put(Date.now(),code)
      }
    })
  }

  // Värdnyckeln finns bara i flikens session. Även andra flikar på samma
  // webbplats behöver den för att kunna läsa tidigare uppdrag och bilder.
  const utf8=new TextEncoder()
  async function localKey(key){
    const raw=await crypto.subtle.digest('SHA-256',utf8.encode(key))
    return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
  }
  async function restore(code,key){
    const {data,used}=await storage('load',code)
    if(!data||used<=Date.now()-idle) return
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.iv},await localKey(key),data.bytes)
    const room=Object.assign(Object.create(Room.prototype),JSON.parse(new TextDecoder().decode(bytes)))
    room.host=key
    room.now=Date.now
    room.used=used
    room.usedIds=new Set(room.usedIds)
    return room
  }
  async function save(tv,changed){
    const {room,code}=tv
    if(!persistent||(!changed&&room.used-tv.saved<30000)) return
    try{
      let record
      if(changed){
        const text=JSON.stringify({...room,host:undefined,usedIds:[...room.usedIds]})
        const iv=crypto.getRandomValues(new Uint8Array(12))
        const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},await localKey(room.host),utf8.encode(text))
        record={iv,bytes}
      }
      await storage('save',code,record)
      tv.saved=room.used
    }catch{
      persistent=false
      await storage('delete',code).catch(()=>{})
    }
  }
  if(!phoneCode) storage('clean').catch(()=>{persistent=false})

  function register(id){
    return new Promise((resolve,reject)=>{
      const peer=new Peer(id,{secure:true,debug:0})
      const timer=setTimeout(()=>fail('timeout'),timeout)
      function fail(type){
        clearTimeout(timer)
        reject(Error(type))
        peer.destroy()
      }
      peer.once('open',()=>{
        clearTimeout(timer)
        peer.off('error',onError)
        resolve(peer)
      })
      const onError=error=>fail(error.type)
      peer.on('error',onError)
    })
  }

  async function finish(tv){
    host=null
    for(const c of tv.connections) if(c.open){
      try{ c.send(JSON.stringify({closed:true})) }catch{ c.close() }
    }
    setTimeout(()=>tv.peer?.destroy(),150)
    await storage('delete',tv.code).catch(()=>{})
  }
  function enqueue(fn){
    queue=queue.then(fn,fn)
    return queue
  }
  async function act(tv,data,local){
    if(tv!==host||data.code!==tv.code) return gone
    const {room,code}=tv
    if(Date.now()-room.used>=idle){ await finish(tv); return gone }
    let {key,op}=data
    // Namnformuläret får bara spelets id. Skapa ingen plats eller aktivitet.
    if(!local&&op==='preview') return {game:room.lobby?.game}
    if(local){
      if(key!==room.host) return gone
    }else if(!['join','poll','leave','send','tick','inspect','react','klur','bluffMode','bluffHelp','bluffWrite','bluffVote'].includes(op)||key===room.host) return invalid
    const before=room.version
    let state
    try{
      if(op==='join') key=room.join(data.name,data.joinId)
      state=room.act({...data,key,op:op==='join'?'poll':op})
    }catch(error){
      if(error.constructor!==Error) return invalid
      return {gone:error.message==='Platsen finns inte kvar',error:error.message}
    }
    if(state.closed) await finish(tv)
    else await save(tv,op!=='poll'||room.version!==before)
    if(op==='poll'&&data.seen===state.version){
      if(state.task) state.task=true
      if(state.show&&state.i<0) state.show=true
    }
    return {code,key,address,state}
  }

  function listen(tv,peer){
    tv.peer=peer
    // En nätstörning behöver inte stänga redan anslutna mobiler. Nästa
    // avläsning på värden återansluter vid behov till signalservern.
    peer.on('error',()=>{})
    peer.on('connection',c=>{
      if(tv!==host||tv.connections.size>=20){ c.close(); return }
      tv.connections.add(c)
      let waiting=0
      c.on('close',()=>tv.connections.delete(c))
      c.on('error',()=>c.close())
      c.on('data',async packet=>{
        if(typeof packet!=='string'||packet.length>401000||waiting>=3){ c.close(); return }
        let message
        try{ message=JSON.parse(packet) }catch{ c.close(); return }
        if(!Number.isSafeInteger(message?.id)||!message.data) return
        waiting++
        const result=await enqueue(()=>act(tv,message.data,false)).catch(()=>invalid)
        waiting--
        if(c.open) c.send(JSON.stringify({id:message.id,result}))
      })
    })
  }

  async function local(data){
    if(data.op==='create'){
      if(host) return invalid
      let room
      try{ room=new Room(Date.now,data.value) }catch{ return invalid }
      for(let retry=0;retry<4;retry++){
        const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
        let peer
        try{ peer=await register(peerId(code)) }
        catch(error){
          if(error.message==='unavailable-id') continue
          return {error:'Kunde inte skapa rummet. Kontrollera internet och försök igen.'}
        }
        host={code,room,connections:new Set()}
        listen(host,peer)
        await save(host,true)
        return {code,address,key:room.host,state:room.view(-1)}
      }
      return {error:'Ingen ledig kod. Försök igen.'}
    }
    if(!host){
      const room=await restore(data.code,data.key).catch(()=>null)
      if(!room) return gone
      host={code:data.code,room,connections:new Set()}
    }
    if(!host.peer||host.peer.destroyed) listen(host,await register(peerId(host.code)))
    else if(host.peer.disconnected) host.peer.reconnect()
    return act(host,data,true)
  }

  // En datakanal per mobil. Numrera svaren så att en äldre avläsning
  // aldrig kan kvittera ett nytt val på samma anslutning.
  let link,connecting,serial=0,ended=false,missingSince=0
  const pending=new Map()
  function disconnect(){
    const current=link
    link=null
    for(const fn of pending.values()) fn(ended?gone:null)
    current?.peer.destroy()
  }
  async function connect(){
    const peer=await register('soffspel-mobil-'+crypto.randomUUID())
    return new Promise((resolve,reject)=>{
      const c=peer.connect(peerId(phoneCode),{reliable:true})
      const timer=setTimeout(()=>fail('timeout'),timeout)
      let opened=false,failed=false
      function fail(type){
        if(failed) return
        failed=true
        clearTimeout(timer)
        if(opened){
          if(link?.peer===peer) disconnect()
        }else{
          reject(Error(type))
          peer.destroy()
        }
      }
      peer.on('error',error=>{ if(!opened) fail(error.type) })
      c.on('error',()=>fail('channel'))
      c.on('close',()=>fail('closed'))
      c.on('open',()=>{
        if(failed) return
        clearTimeout(timer)
        opened=true
        missingSince=0
        link={peer,c}
        resolve(c)
      })
      c.on('data',packet=>{
        if(link?.peer!==peer||typeof packet!=='string') return
        let message
        try{ message=JSON.parse(packet) }catch{ return }
        if(message?.closed){ ended=true; disconnect(); return }
        pending.get(message?.id)?.(message.result)
      })
    })
  }
  async function mobile(data){
    if(ended||data.code!==phoneCode) return gone
    let c=link?.c
    if(!c?.open){
      if(link) disconnect()
      try{
        connecting??=connect().finally(()=>{connecting=null})
        c=await connecting
      }catch(error){
        if(error.message==='peer-unavailable'){
          missingSince||=Date.now()
          if(data.op==='join'||Date.now()-missingSince>60000) return gone
        }
        throw error
      }
    }
    // Kanalen kan ha stängts under await, innan något anrop hunnit registreras.
    if(ended) return gone
    if(!c?.open||link?.c!==c) throw Error('Kanalen stängdes')
    return new Promise((resolve,reject)=>{
      const id=++serial
      const timer=setTimeout(()=>{if(link?.c===c) disconnect()},timeout)
      pending.set(id,result=>{
        clearTimeout(timer)
        pending.delete(id)
        if(result) resolve(result)
        else reject(Error())
      })
      try{ c.send(JSON.stringify({id,data})) }catch{ disconnect() }
    })
  }

  if(!phoneCode) setInterval(()=>{
    if(host&&Date.now()-host.room.used>=idle) enqueue(()=>{
      if(host&&Date.now()-host.room.used>=idle) return finish(host)
    })
  },60000)
  window.addEventListener('pagehide',()=>{
    host?.peer?.destroy()
    disconnect()
  })
  return {
    send:data=>phoneCode?mobile(data):enqueue(()=>local(data)),
    get persistent(){ return persistent }
  }
})()
