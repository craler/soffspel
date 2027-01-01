import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,sep} from 'node:path'
import {runInNewContext} from 'node:vm'
import {files} from '../hosting/files.mjs'

test('Pages innehåller rätt resurser för både TV och mobiler',async t=>{
  const target=await mkdtemp(join(tmpdir(),'soffspel-pages-'))
  t.after(()=>rm(target,{recursive:true,force:true}))
  execFileSync(process.execPath,['hosting/pages.mjs',target],{cwd:new URL('../',import.meta.url)})
  const bytes=path=>readFile(join(target,path))
  const read=path=>readFile(join(target,path),'utf8')
  const revision=async path=>createHash('sha256').update(await bytes(path)).digest('hex').slice(0,10)
  const contents=(await readdir(target,{recursive:true,withFileTypes:true}))
    .filter(x=>x.isFile())
    .map(x=>join(x.parentPath,x.name).slice(target.length+1).split(sep).join('/'))
  const extra=['.nojekyll','shared/host.js','shared/peer-room.js','shared/vendor/peerjs.min.js',
    'shared/vendor/PEERJS-LICENSE.txt']
  assert.deepEqual(contents.sort(),[...files,...extra].sort())
  assert.ok(contents.every(path=>!/(?:^server|^docs|^test|^hosting|\.mjs$|^shared\/room\.js)/.test(path)))
  const html=await read('index.html')
  assert.match(html,/name="public-rooms" content="peer"/)
  const refs=[...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js))\?v=([a-f0-9]+)"/g)]
  const links=refs.map(([,path])=>path)
  for(const [,path,hash] of refs) assert.equal(hash,await revision(path),path)
  const needs=['games/ritstafetten/print.css','games/tick/live.css','games/tick/receiver.css','shared/client.js','shared/sound.js','games/tick/optics.js',
    'games/tick/mechanics.js','games/tick/signals.js','games/tick/circuits.js','games/tick/navigation.js',
    'games/tick/flow.js','games/tick/events.js','games/tick/locks.js','games/tick/variants.js','games/tick/game.js','games/tick/instruments.js',
    'games/tick/controls.js','games/tick/blast.js','games/tick/balance.js',
    'games/tick/uv.js','games/tick/blackout.js','games/tick/receiver.js','games/tick/live.js','games/tick/lock-props.js','games/tick/ui.js',
    'games/klurklubben/bank.js','games/klurklubben/game.js','games/klurklubben/ui.js',
    'games/bluffbyran/facts.js','games/bluffbyran/game.js','games/bluffbyran/ui.js',
    'shared/host.js','shared/peer-room.js','games/ritstafetten/ui.js']
  assert.deepEqual(links.filter(path=>needs.includes(path)),needs)
  assert.ok(links.includes('games/bluffbyran/style.css'))
  for(const [file,image] of [['ui.js','byrachefen.webp'],['style.css','arkivet.webp']]){
    const path='games/bluffbyran/'+image
    const code=await read('games/bluffbyran/'+file)
    assert.ok(code.includes(image+'?v='+await revision(path)))
    assert.deepEqual(await bytes(path),await readFile(new URL('../'+path,import.meta.url)))
    assert.equal((await bytes(path)).subarray(8,12).toString(),'WEBP')
  }
  const bomb=await read('games/tick/bomb.js')
  assert.ok(bomb.includes('./bodies.js?v='+await revision('games/tick/bodies.js')))
  assert.ok(bomb.includes('games/tick/ytor.jpg?v='+await revision('games/tick/ytor.jpg')))
  assert.ok(contents.includes('games/tick/vendor/three.module.min.js'))
  const scene=await read('games/tick/rooms.css')
  assert.ok(scene.includes('bevisrum.jpg?v='+await revision('games/tick/bevisrum.jpg')))
  const ui=await read('games/tick/ui.js')
  assert.ok(ui.includes('games/tick/bord.jpg?v='+await revision('games/tick/bord.jpg')))
  const sound=await read('shared/sound.js')
  assert.ok(sound.includes('./shared/foley.wav?v='+await revision('shared/foley.wav')))
  assert.deepEqual(await bytes('shared/foley.wav'),await readFile(new URL('../shared/foley.wav',import.meta.url)))

  const finale='games/bluffbyran/final.wav'
  assert.ok(sound.includes(finale+'?v='+await revision(finale)))
  assert.deepEqual(await bytes(finale),await readFile(new URL('../'+finale,import.meta.url)))
  assert.ok(!html.includes(finale))

  const receiver=await read('games/tick/receiver.js')
  const radio='games/tick/radio.wav'
  assert.ok(receiver.includes(radio+'?v='+await revision(radio)))
  assert.ok(!html.includes(radio),'Sändningen ska bara hämtas av den som väljer ljud')
  assert.deepEqual(await bytes(radio),await readFile(new URL('../'+radio,import.meta.url)))
  const blackout=await read('games/tick/blackout.js')
  const phone=contents.filter(path=>path.startsWith('games/tick/telefon/'))
  assert.equal(phone.length,8)
  for(const path of phone){
    assert.ok(blackout.includes(path+'?v='+await revision(path)))
    assert.ok(!html.includes(path),'Ingen förladdning av privata repliker')
    assert.deepEqual(await bytes(path),await readFile(new URL('../'+path,import.meta.url)))
  }

  // Kör den faktiska TV-koden i webbläsarens laddningsordning utan Node-moduler.
  const source=await Promise.all(links.filter(path=>path.endsWith('/game.js')||path.endsWith('/bank.js')||path.endsWith('/facts.js')||/^games\/tick\/(optics|mechanics|signals|circuits|navigation|flow|events|locks|variants)\.js$/.test(path)||path==='shared/host.js').map(read))
  const room=runInNewContext(source.join('\n;\n')+'\n;new Room()',{crypto})
  const people=['P1','P2','P3'].map(name=>room.join(name))
  const host=(op,value)=>room.act({key:room.host,version:room.version,op,value})
  const round=host('start','tick')
  assert.equal(round.tick.modules.at(-1),'wires')
  assert.equal(round.tick.roomHints.cables.length,people.length)
  for (const key of people) {
    const {tick}=room.act({key,op:'poll'})
    assert.ok(tick.question && tick.clue)
    assert.equal(tick.roomHints,undefined)
  }
  host('reset')
  const lively=host('start',{game:'tick',mode:'live'})
  assert.equal(lively.tick.live.phase,'puzzle')
  assert.ok(lively.tick.remainingMs>260000)
  host('reset')
  const quiz=host('start',{game:'klur',pack:'text',count:5,seconds:40,level:2})
  assert.equal(quiz.klur.choices.length,4)
  assert.equal(room.act({op:'poll',key:people[0]}).klur.id,quiz.klur.id)
  host('reset')
  const mode={game:'bluff',count:3,seconds:0}
  const choice=host('setup',mode)
  const move=(i,op,value,version=room.version)=>room.act({key:people[i],op,version,value})
  assert.throws(()=>move(1,'bluffMode','cards',choice.version))
  host('bluffMode',{player:1,mode:'cards'})
  const write=host('start',mode)
  assert.equal(write.bluff.phase,'write')
  assert.equal(move(1,'poll').bluff.choices.length,3)
  move(1,'bluffWrite',0)
  move(0,'bluffWrite','Träskor')
  const vote=move(2,'bluffWrite','Gummistövlar')
  assert.equal(vote.bluff.phase,'vote')
  assert.equal(vote.bluff.answer,undefined)
  for(const [i] of people.entries()){
    const b=move(i,'poll').bluff
    if(!b.hit) move(i,'bluffVote',b.own===0?1:0)
  }
  assert.equal(host('poll').bluff.phase,'reveal')
  host('reset')
  assert.equal(host('start').turns,3)
  assert.equal(host('close').closed,true)
})
