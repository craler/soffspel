// Kopiera bara spel och byggfiler till den separata katalogen för publicering.
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {files} from './files.mjs'
const out=resolve('.sites-output')
const config=JSON.parse(await readFile(resolve(out,'.openai/hosting.json'),'utf8'))
if(!config.project_id || config.d1!=='DB' || config.static) throw Error('Kontrollera webbplatsens projekt-id och D1-inställning')
for(const file of [...files,'shared/room.js','shared/public-room.mjs','hosting/build.mjs','hosting/files.mjs','hosting/worker.js','hosting/drizzle/0000_rooms.sql']){
  const path=resolve(out,file.replace('hosting/drizzle/','drizzle/'))
  await mkdir(dirname(path),{recursive:true})
  await copyFile(file,path)
}
await writeFile(resolve(out,'.gitignore'),'dist/\n.DS_Store\n')
