import {test} from 'node:test'
import assert from 'node:assert/strict'
import Room from '../shared/room.js'

const image = 'data:image/png;base64,AAAA'
test('En missad teckning går vidare utan att påverka andra kedjor', () => {
  const room = new Room()
  const keys = [0,1,2,3].map(i => room.join('Mobil ' + i))
  const act = (op, i, value) => room.act({op, key:keys[i] ?? room.host, version:room.version, value})
  act('start')
  const first = act('poll',0).task
  act('send',1,image)
  act('send',2,image)
  act('skip')
  assert.deepEqual(act('poll',1).task, first)
  assert.deepEqual(act('poll',2).task, {draw:false, item:{image,i:1}})
  assert.throws(() => act('send',1,'En gissning'))
  act('send',2,'Månen')
  act('skip')
  // Efter två missade svar får tredje spelaren fortfarande originalet.
  assert.deepEqual(act('poll',2).task, first)
  assert.deepEqual(act('poll',3).task, {draw:true, item:{text:'Månen',i:2}})
  // Om spelare 3 missade gissningen ska spelare 0 få se samma bild.
  assert.deepEqual(act('poll',0).task, {draw:false, item:{image,i:2}})
  act('send',2,image)
  act('skip')
  assert.deepEqual(act('poll',3).task, {draw:false, item:{image,i:2}})
  act('send',3,'En katt')
  act('skip')
  const chain = act('revealChain').show
  assert.deepEqual(chain.items, [
    first.item, {skip:true,i:0}, {skip:true,i:1}, {image,i:2}, {text:'En katt',i:3}
  ])
  assert.equal(act('poll',0).show,true)
})
