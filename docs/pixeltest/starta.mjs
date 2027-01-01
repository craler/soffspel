// node docs/pixeltest/starta.mjs   Öppnar pixeltestet på det egna wifit. Avsluta med Ctrl+C.
import http from 'node:http'
import os from 'node:os'
import {execFile} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {lanIp} from '../../shared/addresses.mjs'

const rot=new URL('../../',import.meta.url),port=Number(process.env.PORT||4390)
const typ={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2'}
const filer=new Set([
  ...['index.html','style.css','tv.js','mobil.js','lank.js','pixel.js','skepp.js','figurer.js'].map(f=>'docs/pixeltest/'+f),
  'shared/qrcode.js','shared/vendor/peerjs.min.js','shared/fonts/figtree.woff2','games/tick/vendor/three.module.min.js'
])
const ip=lanIp(os.networkInterfaces())||'127.0.0.1',adress=`http://${ip}:${port}`
http.createServer(async(req,res)=>{
  const sokvag=req.url.split('?')[0].slice(1)
  if(sokvag===''||sokvag==='docs/pixeltest') return res.writeHead(302,{Location:'/docs/pixeltest/'}).end()
  const fil=sokvag.endsWith('/')?sokvag+'index.html':sokvag
  if(req.headers.host!==`${ip}:${port}`||req.method!=='GET'||!filer.has(fil)) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':typ[fil.split('.').pop()]+(fil.endsWith('woff2')?'':'; charset=utf-8'),'Cache-Control':'no-store'})
  res.end(await readFile(new URL(fil,rot)))
}).listen(port,ip,()=>{
  console.log('Öppna på datorn som visar TV-bilden: '+adress)
  if(ip==='127.0.0.1') console.log('Hittade inget wifi, så mobiler kan inte ansluta.')
  if(process.platform==='darwin'&&!process.argv.includes('--tyst')) execFile('open',[adress])
})
