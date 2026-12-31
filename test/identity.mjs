import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source=file=>readFile(new URL('../games/'+file,import.meta.url),'utf8')
const art=await source('ritstafetten/art.js')
const badges=await source('tick/identity.js')
const load=(...scripts)=>runInNewContext([...scripts,'Art'].join('\n'))
const paper=load(art)
const playerIds=Array.from({length:8},(_,i)=>i)
const visibleArt=html=>html.match(/<g class="paper-emblem">([\s\S]*?)<\/g>/)[1].trim()
const workshopArt=html=>html.match(/<g class="tick-emblem"[^>]*>([\s\S]*?)<\/g>/)[1].trim()

test('Märkena delar färg med varsin figur och behåller en enda spelarplats i vyn',()=>{
  const combined=load(badges,art)
  const colors=new Set(), signs=new Set()
  for(const id of playerIds){
    const original=paper.avatar(id), both=combined.avatar(id)
    assert.equal(both.match(/<svg\b/g).length,1)
    assert.equal(both.match(/class="avatar"/g).length,1)
    assert.equal(both.match(/^<svg[^>]*>/)[0],original.match(/^<svg[^>]*>/)[0])
    assert.ok(original.includes(visibleArt(both)))
    assert.match(both,/<g class="tick-emblem"[^>]*display="none"/)
    assert.doesNotMatch(both,/\bid=/)
    colors.add(both.match(/fill="(#[0-9a-f]+)"/)[1])
    signs.add(workshopArt(both))
  }
  assert.equal(colors.size,8)
  assert.equal(signs.size,8)
})

test('Soffmärket byts inom samma logotyp även om grafiken laddas i omvänd ordning',()=>{
  const first=load(badges,art), last=load(art,badges)
  assert.equal(first.logo,last.logo)
  assert.equal(first.logo.match(/<svg\b/g).length,1)
  assert.equal(first.logo.match(/Soffspel/g).length,1)
  assert.ok(paper.logo.includes(visibleArt(first.logo)))
  assert.notEqual(visibleArt(first.logo),workshopArt(first.logo))
  assert.doesNotMatch(paper.logo+paper.avatar(0),/tick-emblem/)
  for(const id of playerIds)assert.equal(first.avatar(id),last.avatar(id))
})

test('Skurna ikoner i Ritstafetten och tunna linjer i TICK! använder samma knapp',()=>{
  const combined=load(badges,art)
  const ids=['arrow','back','x','tick','tv','group','phone','pencil','undo','redo',
    'erase','fill','clear','cards','play','pause','zoom']
  for(const id of ids){
    const svg=combined.icon(id)
    assert.equal(svg.match(/<svg\b/g).length,1)
    assert.match(svg,/aria-hidden="true"/)
    assert.match(svg,/class="paper-emblem" d="M[^"]+" fill="currentColor"/)
    assert.match(svg,/class="tick-emblem" display="none"/)
    assert.doesNotMatch(svg,/undefined|NaN/)
  }
  assert.equal(new Set(ids.map(combined.icon)).size,ids.length)
  assert.doesNotMatch(combined.icon('help'),/display="none"/)
})
