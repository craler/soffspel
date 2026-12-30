import http from 'node:http'
import os from 'node:os'
import {randomInt} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {once} from 'node:events'
import {lanIp,tailscaleStatus,tailscaleHost} from './shared/addresses.mjs'
import Room from './shared/room.js'
const rooms=new Map()
const files=[
  'index.html','style.css','shared/qrcode.js','shared/client.js',
  'games/ritstafetten/game.js','games/ritstafetten/art.js','games/ritstafetten/stafett.png',
  'games/ritstafetten/drawing.js','games/ritstafetten/ui.js',
  'games/tick/game.js','games/tick/bomb.js','games/tick/mini.js','games/tick/panels.js',
  'games/tick/rooms.css','games/tick/verkstad.png','games/tick/valv.png',
  'games/tick/ui.js','games/tick/style.css','games/tick/vendor/three.module.min.js',
  'docs/stilar/index.html','docs/stilar/style.css','docs/stilar/ui.js','docs/stilar/ritstafetten.png'
]
const port=Number(process.env.PORT||4377)
const url=host=>'http://'+host+':'+port
const tv=url('127.0.0.1')
let address=tv,privateAddress
setInterval(()=>{for(const [id,r] of rooms) if(Date.now()-r.used>3600000)rooms.delete(id)},60000).unref()
async function respond(req,res,origins){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
  const path=req.url==='/'?'index.html':req.url.slice(1)
  try {
    const origin='http://'+req.headers.host?.toLowerCase()
    if(!origins.includes(origin)) throw Error()
    if(req.method==='GET'&&files.includes(path)){
      res.setHeader('Content-Type',path.endsWith('.png')?'image/png':({'html':'text/html','css':'text/css','js':'text/javascript'})[path.split('.').pop()]+'; charset=utf-8')
      return res.end(await readFile(new URL(path,import.meta.url)))
    }
    if(req.method!=='POST'||path!=='room'||req.headers['content-type']!=='application/json'||(req.headers.origin&&req.headers.origin!==origin)) throw Error()
    let body=''
    req.setEncoding('utf8')
    for await(const part of req){body+=part;if(body.length>401000)throw Error()}
    const data=JSON.parse(body)
    let {code,key,op}=data
    if(op==='create'){
      if(req.socket.localAddress!=='127.0.0.1'||req.socket.remoteAddress!=='127.0.0.1')throw Error('Skapa rum på värddatorn med 127.0.0.1')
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
    res.end(JSON.stringify({code,key,address,privateAddress:state.i<0?privateAddress:undefined,state}))
  }catch(e){
    const gone=['Rummet finns inte kvar','Platsen finns inte kvar'].includes(e.message)
    res.writeHead(gone?410:400,{'Content-Type':'application/json'})
    res.end(JSON.stringify({error:e.constructor===Error&&e.message||'Felaktig förfrågan'}))
  }
}

// Varje adress godtar bara sina egna värdnamn. Bind aldrig till alla interface.
function listen(ip,names=[]){
  const origins=[ip,...names].map(url)
  const server=http.createServer((req,res)=>respond(req,res,origins))
  server.listen(port,ip)
  return once(server,'listening')
}

const useTailscale=process.argv.includes('--tailscale')
const tail=useTailscale&&tailscaleHost(await tailscaleStatus(),os.networkInterfaces())
const lan=process.argv.includes('--lan')&&lanIp(os.networkInterfaces())
await listen('127.0.0.1',['localhost'])
if(lan){
  try{
    await listen(lan)
    address=url(lan)
  }catch{ console.warn('Kunde inte starta på wifi-adressen.') }
}
if(tail){
  try{
    await listen(tail.ip,tail.names)
    privateAddress=url(tail.ip)
  }catch{ console.warn('Kunde inte starta på Tailscale-adressen.') }
}else if(useTailscale) console.warn('Ingen aktiv Tailscale-adress hittades. Fortsätter utan Tailscale.')
console.log('TV',tv,'Mobil',address)
if(privateAddress) console.log('Tailscale',privateAddress,...tail.names.map(url))
if(process.argv.includes('--open'))execFile('open',[tv])
