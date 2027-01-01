// Skapa en ren GitHub Pages-version med TV-fliken som värd. Inga hemligheter eller serverfiler.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {files} from './files.mjs'
const target=resolve(process.argv[2]||'dist/soffspel')
if(target===process.cwd()) throw Error('Bygg till en separat mapp.')
const read=path=>readFile(path,'utf8')
const revision=async path=>createHash('sha256').update(await readFile(resolve(target,path))).digest('hex').slice(0,10)
const added=['shared/vendor/peerjs.min.js','shared/vendor/PEERJS-LICENSE.txt','shared/peer-room.js']
for(const path of [...files,...added]){
  if(path==='index.html') continue
  await mkdir(dirname(resolve(target,path)),{recursive:true})
  await copyFile(path,resolve(target,path))
}
// Även filer som laddas först under ett spel ska följa den aktuella versionen.
for(const [file,ref,dep] of [
  ['games/bluffbyran/ui.js','games/bluffbyran/byrachefen.webp','games/bluffbyran/byrachefen.webp'],
  ['games/bluffbyran/style.css','arkivet.webp','games/bluffbyran/arkivet.webp'],
  ['games/tick/rooms.css','bevisrum.jpg','games/tick/bevisrum.jpg'],
  ['games/tick/ui.js','games/tick/bord.jpg','games/tick/bord.jpg'],
  ['games/tick/bomb.js','games/tick/ytor.jpg','games/tick/ytor.jpg'],
  ['games/tick/bomb.js','./bodies.js','games/tick/bodies.js'],
  ...files.filter(path=>path.endsWith('.woff2')).map(path=>['shared/type.css',path.replace('shared/',''),path]),
  ...files.filter(path=>path.startsWith('games/tick/telefon/')).map(path=>['games/tick/blackout.js',path,path]),
  ['games/tick/receiver.js','games/tick/radio.wav','games/tick/radio.wav'],
  ['shared/sound.js','games/bluffbyran/final.wav','games/bluffbyran/final.wav'],
  ['shared/sound.js','./shared/foley.wav','shared/foley.wav']
]){
  const contents=await read(resolve(target,file))
  if(!contents.includes("'"+ref+"'")) throw Error('Saknar resurs i '+file)
  await writeFile(resolve(target,file),contents.replace("'"+ref+"'","'"+ref+"?v="+await revision(dep)+"'"))
}
// Samma Room används av Node och den statiska TV-sidan.
const source=await read('shared/room.js')
const room=source.replace(/^const (game|TickGame|KlurGame|BluffGame)=require\(.*\)\n/gm,'').replace('module.exports=Room','return Room')
if(room.includes('require(')||room.includes('module.exports')||!room.includes('return Room')) throw Error('Kontrollera Room-exporten')
await writeFile(resolve(target,'shared/host.js'),`const Room=((game)=>{\n${room}\n})(Relay)\n`)
const extra=['shared/host.js','shared/vendor/peerjs.min.js','shared/peer-room.js'].map(path=>`<script defer src="${path}"></script>`).join('\n  ')
let html=(await read('index.html'))
  .replace('<head>',`<head>
  <meta name="public-rooms" content="peer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self' https://0.peerjs.com wss://0.peerjs.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'">
  <meta name="referrer" content="no-referrer">`)
  .replace('<script defer src="games/ritstafetten/ui.js">',extra+'\n  <script defer src="games/ritstafetten/ui.js">')
for(const [,file] of html.matchAll(/(?:href|src)="([^"]+\.(?:css|js))"/g)){
  html=html.replace('"'+file+'"','"'+file+'?v='+await revision(file)+'"')
}
await writeFile(resolve(target,'index.html'),html)
await writeFile(resolve(target,'.nojekyll'),'')
