import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {files} from './files.mjs'
const read=path=>readFile(path,'utf8')

// Både Macen och webbservern kör samma regler och rumslogik.
const modules=[]
for(const path of ['games/ritstafetten/game.js','games/tick/game.js','games/klurklubben/game.js','games/bluffbyran/game.js','shared/room.js']){
  const source=await read(path)
  modules.push(`'../${path}': (module,require)=>{\n${source}\n}`)
}
for(const name of ['optics','mechanics','signals','circuits','navigation','flow','events','locks','variants']){
  modules.push(`'./${name}.js': (module,require)=>{\n${await read('games/tick/'+name+'.js')}\n}`)
}
modules.push(`'./bank.js': (module,require)=>{\n${await read('games/klurklubben/bank.js')}\n}`)
modules.push(`'./facts.js': (module,require)=>{\n${await read('games/bluffbyran/facts.js')}\n}`)
const room=await read('shared/public-room.mjs')
const worker=await read('hosting/worker.js')
const assets={}
for (const path of files) {
  const type=path.split('.').pop()
  let content=['png','jpg','webp','wav','woff2'].includes(type)?(await readFile(path)).toString('base64'):await read(path)
  if(type==='html') content=content.replace('<head>', '<head><meta name="public-rooms" content="true">')
  assets['/'+path]=content
}

const script=`const modules={${modules.join(',\n')}}
function loadModule(path){
  const module={exports:{}}
  modules[path](module,loadModule)
  return module.exports
}
const Room=loadModule('../shared/room.js')
${room.replace("import Room from './room.js'",'')}
const assets=${JSON.stringify(assets)}
${worker}`

await mkdir('dist/server',{recursive:true})
await mkdir('dist/.openai',{recursive:true})
await copyFile('.openai/hosting.json','dist/.openai/hosting.json')
await writeFile('dist/server/index.js',script)
