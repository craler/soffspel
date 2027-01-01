import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const mapp=new URL('../docs/pixeltest/',import.meta.url)

test('pixeltestet serverar sina filer och inget annat',async t=>{
  const port=4300+process.pid%60
  const p=spawn(process.execPath,[new URL('starta.mjs',mapp).pathname,'--tyst'],{env:{...process.env,PORT:String(port)}})
  t.after(()=>p.kill())
  const [rad]=await once(p.stdout,'data')
  const adress=String(rad).match(/http:\/\/[\d.:]+/)[0]
  for(const fil of (await readdir(mapp)).filter(f=>/\.(html|js|css)$/.test(f))){
    assert.equal((await fetch(adress+'/docs/pixeltest/'+fil)).status,200,fil)
  }
  // Alla filer som sidan hämtar utanför mappen ska också gå att nå.
  for(const fil of ['index.html','pixel.js','skepp.js','figurer.js','style.css']){
    const text=await readFile(new URL(fil,mapp),'utf8')
    for(const [,vag] of text.matchAll(/['"(](\.\.\/\.\.\/[^'")]+)['")]/g)){
      assert.equal((await fetch(new URL(vag,adress+'/docs/pixeltest/'))).status,200,vag)
    }
  }
  assert.equal((await fetch(adress+'/server.mjs')).status,404)
  assert.equal((await fetch(adress+'/docs/pixeltest/starta.mjs')).status,404)
})

test('pixeltestet ingår inte i den publika spelsidan',async()=>{
  const {files}=await import('../hosting/files.mjs')
  assert.ok(!files.some(f=>f.includes('pixeltest')))
})
