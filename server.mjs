import http from 'node:http'
import os from 'node:os'
import {randomInt} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import Room from './shared/room.js'
const rooms=new Map()
const files=[
  'index.html','style.css','shared/qrcode.js','shared/client.js',
  'games/ritstafetten/game.js','games/ritstafetten/art.js',
  'games/ritstafetten/drawing.js','games/ritstafetten/ui.js'
]
const ip=Object.entries(os.networkInterfaces()).sort(([a],[b])=>Number(b==='en0')-Number(a==='en0')).flatMap(([,v])=>v).find(x=>x.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address
const lan=process.argv.includes('--lan')&&ip
const port=Number(process.env.PORT||4377)
const address='http://'+(lan||'127.0.0.1')+':'+port
setInterval(()=>{for(const [id,r] of rooms) if(Date.now()-r.used>3600000)rooms.delete(id)},60000).unref()
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
  const path=req.url==='/'?'index.html':req.url.slice(1)
  try {
    if(![address,'http://127.0.0.1:'+port,'http://localhost:'+port].includes('http://'+req.headers.host)) throw Error()
    if(req.method==='GET'&&files.includes(path)){
      res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript'})[path.split('.').pop()]+'; charset=utf-8')
      return res.end(await readFile(new URL(path,import.meta.url)))
    }
    if(req.method!=='POST'||path!=='room'||req.headers['content-type']!=='application/json'||(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)) throw Error()
    let body=''
    req.setEncoding('utf8')
    for await(const part of req){body+=part;if(body.length>401000)throw Error()}
    const data=JSON.parse(body)
    let {code,key,op}=data
    if(op==='create'){
      if(req.socket.remoteAddress!=='127.0.0.1')throw Error('Skapa rum på värddatorn med 127.0.0.1')
      if(rooms.size>=12)throw Error('Alla rum används. Stäng ett rum och försök igen.')
      do {code=String(randomInt(100000,1000000))}while(rooms.has(code))
      const room=new Room()
      rooms.set(code,room)
      key=room.host
    }
    const room=rooms.get(code)
    if(!room)throw Error('Rummet finns inte kvar')
    if(op==='join') key=room.join(data.name,data.joinId)
    const state=room.act({...data,key,op:['join','create'].includes(op)?'poll':op})
    if(state.closed) rooms.delete(code)
    // Bara en klient med vyn i minnet får ett förkortat svar. Närvaro och
    // inskickade svar kan ändras även när uppgiften är densamma.
    if(op==='poll'&&data.seen===state.version){
      if(state.task) state.task=true
      if(state.show&&state.i<0) state.show=true
    }
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({code,key,address,state}))
  }catch(e){
    const gone=['Rummet finns inte kvar','Platsen finns inte kvar'].includes(e.message)
    res.writeHead(gone?410:400,{'Content-Type':'application/json'})
    res.end(JSON.stringify({error:e.constructor===Error&&e.message||'Felaktig förfrågan'}))
  }
})
server.listen(port,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+port
  console.log('TV',url,'Mobil',address)
  if(lan) http.createServer(server.listeners('request')[0]).listen(port,lan)
  if(process.argv.includes('--open'))execFile('open',[url])
})
