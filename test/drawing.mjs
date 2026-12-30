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

test('En flik som döljs mitt i ett drag kan avsluta och spara det precis en gång',async()=>{
  const {board,emit,changes}=setup()
  emit('pointerdown',30,20)
  emit('pointermove',40,20)
  assert.equal(board.isDrawing(),true)
  board.finish()
  board.finish()
  emit('pointerup',100,20)
  assert.equal(board.isDrawing(),false)
  assert.deepEqual(changes,[false])
  const fresh=setup()
  await fresh.board.restore(board.draft())
  assert.ok(fresh.board.canUndo())
  assert.deepEqual(fresh.curves.at(-1),[80,40,80,40])
})

test('Ångrat sudd och rensning kan göras om efter omladdning utan att koda en PNG för varje drag',async()=>{
  const {board,dot}=setup({encode:()=>assert.fail('Oväntad bildkodning')})
  dot(15,20)
  board.setEraser(true)
  dot(15,20)
  board.undo()
  const saved=JSON.parse(JSON.stringify(board.draft()))
  const fresh=setup()
  await fresh.board.restore(saved)
  assert.ok(fresh.board.canRedo() && fresh.board.canUndo())
  fresh.board.redo()
  assert.ok(fresh.board.isEmpty())
  fresh.board.undo()
  fresh.board.clear()
  const afterClear=setup()
  await afterClear.board.restore(fresh.board.draft())
  assert.ok(afterClear.board.isEmpty())
  afterClear.board.undo()
  assert.ok(afterClear.ctx.marks.has('30,40'))
})

test('Inbakade streck sparas en gång och ångras aldrig tillsammans med de senaste fyrtio dragen',async()=>{
  let encoded=0
  const {board,dot}=setup({encode:()=>{encoded++;return png}})
  for(let x=0;x<41;x++) dot(x,10)
  const saved=board.draft()
  assert.equal(saved.base,png)
  assert.equal(saved.position,40)
  board.undo()
  assert.equal(board.draft().position,39)
  assert.equal(encoded,1)
  const fresh=setup()
  await fresh.board.restore(saved)
  assert.equal(fresh.ctx.marks.size,41)
  for(let i=0;i<40;i++) fresh.board.undo()
  assert.equal(fresh.board.canUndo(),false)
  assert.deepEqual([...fresh.ctx.marks.keys()],['utkast'])
})

test('Skadade lokala ritkommandon avvisas innan en påbörjad bild kan raderas',async()=>{
  const {board,dot,ctx}=setup()
  dot(2,2)
  const ink='#231c45'
  const broken=[
    null,{}, {position:1,history:[],base:null},
    ...[null,{points:[]},{points:[[2,3]],ink:'grön',radius:8},{points:[[1,NaN]],ink,radius:8},
      {ink,under:true,runs:[719,2]},{ink,under:false,runs:[720*480,2]},{ink,under:true,runs:[0]}]
      .map(stroke=>({position:1,history:[stroke],base:null}))
  ]
  for(const entry of broken) await assert.rejects(board.restore(entry),/sparade bilden/)
  assert.ok(ctx.marks.has('4,4'))
})

// Liten rityta med skarpa pixelgränser för att testa färghinkens vägval.
function raster() {
  const width=5, height=5
  function surface() {
    const data=new Uint8ClampedArray(width*height*4)
    const ctx={
      getImageData:()=>({data:data.slice()}),
      clearRect:()=>data.fill(0),
      drawImage:source=>data.set(source.data),
      fillRect(x,y,w,h) {
        assert.ok(x>=0 && x+w<=width && y>=0 && y<height && h===1)
        const rgb=this.fillStyle.slice(1).match(/../g).map(v=>parseInt(v,16))
        for(let i=0;i<w;i++) data.set([...rgb,255],4*(y*width+x+i))
      }
    }
    return {
      width,height,data,getContext:()=>ctx,ownerDocument:{createElement:surface},
      getBoundingClientRect:()=>({left:0,top:0}),clientLeft:0,clientTop:0,clientWidth:width,clientHeight:height
    }
  }
  const canvas=surface(),board=Drawing.create(canvas)
  const at=(x,y)=>4*(y*width+x)
  function fill(x,y,ink){
    board.setColor(ink)
    board.setBucket(true)
    canvas.onpointerdown({button:0,isPrimary:true,clientX:x,clientY:y})
  }
  return {board,fill,rgba:(x,y)=>[...canvas.data.slice(at(x,y),at(x,y)+4)]}
}

test('Färghinken stannar vid konturer och diagonala hörn, kan färga om och sparas i utkast',async()=>{
  const {board,fill,rgba}=raster()
  // Fyra svarta pixlar runt mittpunkten.
  await board.restore({base:null,position:1,history:[{ink:'#000000',under:true,runs:[7,1,11,1,13,1,17,1]}]})
  fill(2,2,'#ffb328')
  fill(0,0,'#4266ef')
  const blue=[66,102,239,255],yellow=[255,179,40,255]
  assert.deepEqual(rgba(2,2),yellow)
  assert.deepEqual(rgba(2,1),[0,0,0,255])
  for(const x of [0,4]) for(const y of [0,4]) assert.deepEqual(rgba(x,y),blue)
  fill(2,2,'#4266ef')
  fill(2,2,'#4266ef')
  board.undo()
  assert.deepEqual(rgba(2,2),yellow)
  const fresh=raster()
  await fresh.board.restore(JSON.parse(JSON.stringify(board.draft())))
  assert.deepEqual(fresh.rgba(2,2),yellow)
  fresh.board.redo()
  assert.deepEqual(fresh.rgba(2,2),blue)
  assert.deepEqual(fresh.rgba(3,2),[0,0,0,255])
})
