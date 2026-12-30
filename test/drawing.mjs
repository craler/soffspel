import {test} from 'node:test'
import assert from 'node:assert/strict'
import Drawing from '../games/ritstafetten/drawing.js'

const png = 'data:image/png;base64,AAAA'

// Spela in kurvor och följ prickarnas mittpunkter, utan en webbläsare.
function setup({encode=()=>png, decode=async()=>{}}={}) {
  const curves=[], captures=[], changes=[], radii=[]
  function surface() {
    const ctx = {
      marks:new Map(),
      beginPath(){}, moveTo(){},
      arc(x,y,r){this.dot = [x,y,r];radii.push(r)},
      fill(){
        const [x,y,r] = this.dot, key = x+','+y
        if (this.globalCompositeOperation === 'destination-out') this.marks.delete(key)
        else this.marks.set(key,[this.fillStyle,r])
      },
      quadraticCurveTo(...args){curves.push(args)},
      stroke(){},
      clearRect(){this.marks.clear()},
      drawImage(source){this.marks = new Map(source.ctx.marks)},
      getImageData(){return {data:[0,0,0,this.marks.size ? 255 : 0]}}
    }
    return {
      ctx, width:720, height:480, clientWidth:360, clientHeight:240, clientLeft:2, clientTop:2,
      getBoundingClientRect:()=>({left:10,top:20}),
      getContext:()=>ctx,
      setPointerCapture:id=>captures.push(id),
      toDataURL(){return encode(this.width)},
      ownerDocument:{
        createElement(tag){
          if (tag === 'img') return {decode, ctx:{marks:[['utkast',true]]}}
          return surface()
        }
      }
    }
  }
  const canvas = surface()
  const board = Drawing.create(canvas, ()=>changes.push(board.isEmpty()))
  function emit(type,x=0,y=0,id=1,extra={}) {
    canvas['on'+type]({type,button:0,isPrimary:true,pointerId:id,clientX:x+12,clientY:y+22,...extra})
  }
  function dot(x,y){emit('pointerdown',x,y);emit('pointerup',x,y)}
  return {board, emit, dot, curves, captures, changes, radii, ctx:canvas.ctx}
}

test('Alla tre tjocklekarna påverkar både penna och sudd',()=>{
  const {board, dot, radii} = setup()
  for (const width of [8,18,32]) {
    board.setSize(width)
    board.setEraser(false)
    dot(100,50)
    board.setEraser(true)
    dot(100,50)
  }
  assert.deepEqual(radii,[4,21,9,26,16,33])
})

test('Tryck ger en prick. Sudd tar bort färgen och tom bild kan inte skickas',()=>{
  const {board, dot, changes, ctx} = setup()
  assert.throws(()=>board.toPNG(),/Rita något/)
  board.setSize(22)
  board.setColor('#496cf5')
  dot(100,50)
  assert.deepEqual(ctx.marks.get('200,100'),['#496cf5',11])
  assert.equal(board.toPNG(),png)
  board.setEraser(true)
  dot(100,50)
  assert.equal(ctx.globalCompositeOperation,'destination-out')
  assert.throws(()=>board.toPNG(),/Rita något/)
  dot(100,50)
  board.setColor('#f74467')
  dot(100,50)
  assert.deepEqual(changes,[false,true,false])
})

test('Ett finger åt gången. Kurvan går via samlade mätningar ända till sista punkten',()=>{
  const {emit, curves, captures, changes} = setup()
  emit('pointerdown',0,0,3,{button:2})
  emit('pointerdown',0,0,4,{isPrimary:false})
  emit('pointerdown',10,10)
  emit('pointerdown',40,20,2)
  emit('pointermove',50,10,2)
  emit('pointercancel',0,0,2)
  emit('pointermove',30,20,1,{getCoalescedEvents:()=>[{clientX:32,clientY:32}]})
  emit('pointerup',40,30)
  emit('lostpointercapture')
  assert.deepEqual(captures,[1])
  assert.deepEqual(curves,[[20,20,30,20],[40,20,50,30],[60,40,70,50],[80,60,80,60]])
  assert.deepEqual(changes,[false])
})

test('Avbruten pekning avslutar strecket och låter nästa finger rita',()=>{
  const {emit, curves, changes} = setup()
  for (const type of ['pointercancel','lostpointercapture']) {
    emit('pointerdown',40,20)
    emit('pointermove',50,20)
    emit(type)
    emit('pointerup',0,0)
    assert.deepEqual(curves.at(-1),[100,40,100,40])
  }
  assert.deepEqual(changes,[false,false])
})

test('Ångra och gör om gäller även sudd och rensning. Ett nytt streck bryter historiken framåt',()=>{
  const {board, dot, ctx} = setup()
  dot(60,40)
  dot(80,40)
  board.setEraser(true)
  dot(60,40)
  assert.equal(ctx.marks.size,1)
  board.undo()
  assert.equal(ctx.marks.size,2)
  board.redo()
  assert.equal(ctx.marks.size,1)
  board.clear()
  assert.ok(board.isEmpty())
  board.undo()
  assert.ok(board.canRedo())
  assert.equal(ctx.marks.size,1)
  board.setEraser(false)
  dot(20,40)
  assert.equal(board.canRedo(),false)
  assert.equal(ctx.marks.size,2)
})

test('Gamla streck finns kvar på bilden när ångrahistoriken är full',()=>{
  const {board, dot, ctx} = setup()
  for (let x=1; x<=42; x++) dot(x,10)
  for (let i=0; i<40; i++) board.undo()
  assert.equal(board.canUndo(),false)
  assert.deepEqual([...ctx.marks.keys()],['2,20','4,20'])
  board.redo()
  assert.equal(ctx.marks.size,3)
})

test('Stora bilder förminskas inför sändning. Originalbilden påverkas inte',()=>{
  const widths=[]
  const {board, dot, ctx} = setup({encode(w){
    widths.push(w)
    return w > 360 ? png+'A'.repeat(400000) : png
  }})
  dot(10,20)
  assert.equal(board.toPNG(),png)
  assert.deepEqual(widths,[720,540,360])
  assert.ok(ctx.marks.has('20,40'))
})

test('Felaktiga eller alltjämt för stora bilddata skickas aldrig',()=>{
  for (const data of ['data:,',png+'A'.repeat(400000)]) {
    const {board, dot} = setup({encode:()=>data})
    dot(10,20)
    assert.throws(()=>board.toPNG(),/Bilden gick inte att skicka/)
    assert.ok(board.canUndo())
  }
})

test('Utkast blir underlag och ersätter aldrig streck som hann ritas under läsningen', async()=>{
  const {board, dot, ctx} = setup()
  const pending = board.restore(png)
  dot(10,20)
  assert.equal(await pending,false)
  assert.ok(ctx.marks.has('20,40'))
  await assert.rejects(board.restore('https://example.invalid'),/sparade bilden/)
  assert.equal(await board.restore(png),true)
  assert.equal(board.canUndo(),false)
  board.clear()
  board.undo()
  assert.deepEqual([...ctx.marks.keys()],['utkast'])
  const broken = setup({decode:async()=>{throw Error()}})
  await assert.rejects(broken.board.restore(png),/sparade bilden/)
})
