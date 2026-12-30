import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync(new URL('../docs/meny/menu.js',import.meta.url),'utf8')
function setup(){
  let click
  const panel={addEventListener(k,f){if(k==='click')click=f},querySelectorAll(){return []}}
  const root={querySelectorAll(){return [panel]}}
  vm.runInNewContext(source,{document:{getElementById(){return root}}})
  return function(...steps){
    for(const ks of steps){
      assert.ok(panel.innerHTML.includes('data-ks="'+ks+'"'),ks)
      const target={dataset:{ks}}
      target.closest=()=>target
      panel.contains=t=>t===target
      click({target,detail:1})
    }
    return panel.innerHTML
  }
}
test('Rösta och byt spel utan att lämna rummet',()=>{
  const go=setup()
  assert.match(go('lobby','phone','vote2','tv'),/1 röst/)
  for(const [i,n] of [2,0,2].entries()){
    const result=go('game'+i,'preview','phone','answer'+n)
    assert.match(result,/Rätt!/)
    assert.ok(result.includes('Omgång '+(i+1)))
    assert.equal((result.match(/class="person"/g)||[]).length,4)
    assert.match(go('lobby'),/SOFF 4826/)
  }
  assert.doesNotMatch(go('end'),/SOFF 4826/)
})
test('Välj spel först och prova om en runda',()=>{
  const go=setup()
  assert.match(go('game1','create','preview','phone','answer1'),/Rätt svar är/)
  assert.match(go('preview','phone','answer0'),/Rätt!/)
})
