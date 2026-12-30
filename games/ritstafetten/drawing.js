const Drawing = (() => {
  const maxLength = 400000
  const maxSteps = 40, maxPoints = 8000
  const png = /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/
  const inkColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
  const cost = stroke => stroke.runs ? stroke.runs.length/2 : stroke.points.length

  // Spara sammanhängande pixelrader i stället för en bild per fyllning.
  // Genomskinliga ytor får färg bakom konturens halvtransparenta kant.
  function region(data, width, start, ink) {
    const alpha = data[4*start+3], under = alpha < 128
    const [r,g,b] = data.subarray(4*start, 4*start+3)
    if (!under && (alpha < 255 || parseInt(ink.slice(1),16) === (r<<16 | g<<8 | b))) return
    const matches = under
      ? i => data[4*i+3] < 255
      : i => data[4*i+3] === 255 && data[4*i] === r && data[4*i+1] === g && data[4*i+2] === b
    const runs = [], todo = [start]
    while (todo.length) {
      let x = todo.pop()
      if (!matches(x)) continue
      const end = x - x%width + width
      while (x%width && matches(x-1)) x--
      const from = x
      let above = false, below = false
      for (; x<end && matches(x); x++) {
        // Markera bara i arbetskopian från getImageData.
        data[4*x+3] = under ? 255 : 0
        const up = matches(x-width), down = matches(x+width)
        if (up && !above) todo.push(x-width)
        if (down && !below) todo.push(x+width)
        above = up
        below = down
      }
      runs.push(from,x-from)
    }
    return {runs, under, ink}
  }

  function create(canvas, onChange = () => {}) {
    const {width, height} = canvas
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    function sheet(w, h) {
      const c = canvas.ownerDocument.createElement('canvas')
      c.width = w
      c.height = h
      return c
    }

    // Äldre streck bakas in i underlaget så att vi bara behöver en extra bild.
    const base = sheet(width, height)
    const background = base.getContext('2d', {willReadFrequently:true})
    const history = []
    let position = 0, revision = 0, active = null, empty = true
    let color = '#231c45', size = 8, eraser = false, bucket = false
    // null är ett tomt ark. Först när äldre drag bakats in behöver det kodas.
    let basePNG = null

    // Rita till mittpunkten mellan två mätningar. Sista delen når hela vägen ut.
    function segment(context, stroke, index) {
      const {points, ink, radius} = stroke
      if (index && points.length === 1) return
      context.beginPath()
      if (index === 0) {
        context.globalCompositeOperation = ink ? 'source-over' : 'destination-out'
        context.fillStyle = context.strokeStyle = ink || '#000'
        context.lineWidth = radius * 2
        context.lineCap = context.lineJoin = 'round'
        context.arc(...points[0], radius, 0, 2 * Math.PI)
        context.fill()
        return
      }
      const [x,y] = points[index - 1]
      const [a,b] = points[index - 2] || points[0]
      const [u,v] = points[index] || points[index - 1]
      context.moveTo((a+x)/2, (b+y)/2)
      context.quadraticCurveTo(x,y, (x+u)/2, (y+v)/2)
      context.stroke()
    }

    function replay(context, stroke) {
      if (stroke.clear) return context.clearRect(0,0,width,height)
      if (stroke.runs) {
        context.globalCompositeOperation = stroke.under ? 'destination-over' : 'source-over'
        context.fillStyle = stroke.ink
        const {runs} = stroke
        for (let i=0; i<runs.length; i+=2) {
          context.fillRect(runs[i]%width, Math.floor(runs[i]/width), runs[i+1], 1)
        }
        return
      }
      for (let i=0; i<=stroke.points.length; i++) segment(context, stroke, i)
    }

    function changed(blank) {
      revision++
      empty = blank
      onChange()
    }

    function commit(stroke) {
      history.length = position
      history.push(stroke)
      let count = history.reduce((n,s) => n + cost(s), 0)
      while (history.length > maxSteps || (count > maxPoints && history.length > 1)) {
        const first = history.shift()
        count -= cost(first)
        replay(background, first)
        basePNG = undefined
      }
      position = history.length
      // Bara suddet behöver kontrollera om hela teckningen är borta.
      changed(stroke.clear ? true : stroke.ink ? false : undefined)
    }

    function rewind(to) {
      if (active || to < 0 || to > history.length) return
      ctx.clearRect(0,0,width,height)
      ctx.globalCompositeOperation = 'source-over'
      if (basePNG !== null) ctx.drawImage(base,0,0)
      position = to
      for (let i=0; i<position; i++) replay(ctx, history[i])
      changed()
    }

    function isEmpty() {
      if (empty !== undefined) return empty
      const pixels = ctx.getImageData(0,0,width,height).data
      empty = true
      for (let i=3; i<pixels.length; i+=4) {
        if (pixels[i]) {empty = false; break}
      }
      return empty
    }

    function point(event, rect) {
      const x = (event.clientX - rect.left - canvas.clientLeft) * width / canvas.clientWidth
      const y = (event.clientY - rect.top - canvas.clientTop) * height / canvas.clientHeight
      return [x,y]
    }
    function append(event,rect) {
      let [x,y] = point(event,rect)
      const points = active.points, last = points.at(-1)
      // Kantlinjen tillhör canvas. Låt även tryck precis där ge en synlig prick.
      if (!last) {
        x = Math.max(0,Math.min(x,width))
        y = Math.max(0,Math.min(y,height))
      }
      if (last && last[0] === x && last[1] === y) return
      points.push([x,y])
      segment(ctx, active, points.length - 1)
      empty = undefined
    }

    canvas.onpointerdown = event => {
      if (active || event.button !== 0 || !event.isPrimary || (eraser && isEmpty())) return
      const rect = canvas.getBoundingClientRect()
      if (bucket) {
        const [x,y] = point(event,rect).map(Math.floor)
        if (x<0 || y<0 || x>=width || y>=height) return
        const fill = region(ctx.getImageData(0,0,width,height).data,width,y*width+x,color)
        if (fill) { replay(ctx,fill); commit(fill) }
        return
      }
      canvas.setPointerCapture(event.pointerId)
      revision++
      active = {id:event.pointerId, points:[], ink:eraser ? null : color, radius:size/2 + (eraser ? 17 : 0)}
      append(event,rect)
    }
    canvas.onpointermove = event => {
      if (active?.id !== event.pointerId) return
      const rect = canvas.getBoundingClientRect()
      for (const sample of event.getCoalescedEvents?.() || []) append(sample,rect)
      append(event,rect)
    }
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = event => {
      if (active?.id !== event.pointerId) return
      if (event.type === 'pointerup') append(event,canvas.getBoundingClientRect())
      finish()
    }
    function finish() {
      if (!active) return
      const stroke = active
      active = null
      delete stroke.id
      segment(ctx, stroke, stroke.points.length)
      commit(stroke)
    }

    function clear() {
      if (active || isEmpty()) return
      ctx.clearRect(0,0,width,height)
      commit({clear:true, points:[]})
    }

    function encode(source) {
      let data = source.toDataURL()
      // Skala bara ner mycket detaljrika bilder. Behåll originalet på ritytan.
      for (const w of [540,360,300]) {
        if (data.length <= maxLength) break
        const small = sheet(w, w * height / width)
        small.getContext('2d').drawImage(source,0,0,w,small.height)
        data = small.toDataURL()
        small.width = 0
      }
      if (data.length > maxLength || !png.test(data)) throw Error('Bilden gick inte att skicka. Försök igen.')
      return data
    }

    function toPNG() {
      if (isEmpty()) throw Error('Rita något först!')
      return encode(canvas)
    }

    // Utkastet är lokalt. Endast en färdig PNG skickas till de andra spelarna.
    function draft() {
      if (history.length === 1 && cost(history[0]) > maxPoints) return encode(canvas)
      if (basePNG === undefined) basePNG = encode(base)
      return {base:basePNG, history:history.slice(), position}
    }

    function valid(stroke) {
      if (!stroke || typeof stroke !== 'object') return false
      if (stroke.runs) {
        return !stroke.clear && inkColor(stroke.ink) && typeof stroke.under === 'boolean' &&
          Array.isArray(stroke.runs) && stroke.runs.length%2 === 0 &&
          stroke.runs.every((v,i,a) => Number.isInteger(v) &&
            (i%2 ? v>0 && v<=width-a[i-1]%width : v>=0 && v<width*height))
      }
      if (!Array.isArray(stroke.points)) return false
      if (stroke.clear) return stroke.points.length === 0
      return (stroke.ink === null || inkColor(stroke.ink)) && Number.isFinite(stroke.radius) &&
        stroke.radius>0 && stroke.radius<=64 && stroke.points.length>0 &&
        stroke.points.every(p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite))
    }

    async function restore(data) {
      const invalid = 'Kunde inte läsa den sparade bilden.'
      // Tidigare versioner lämnade en enda PNG i fliken.
      const saved = typeof data === 'string' ? {base:data,history:[],position:0} : data
      if (!Array.isArray(saved?.history) || saved.history.length>maxSteps ||
          !Number.isInteger(saved.position) || saved.position<0 || saved.position>saved.history.length ||
          !saved.history.every(valid) || saved.history.reduce((n,s)=>n+cost(s),0)>maxPoints) throw Error(invalid)
      const ticket = ++revision
      let image
      if (saved.base !== null) {
        if (typeof saved.base !== 'string' || saved.base.length > maxLength || !png.test(saved.base)) throw Error(invalid)
        image = canvas.ownerDocument.createElement('img')
        image.src = saved.base
        try { await image.decode() } catch { throw Error(invalid) }
      }
      // En fördröjd läsning får aldrig skriva över en ny teckning.
      if (ticket !== revision || active) return false
      background.clearRect(0,0,width,height)
      background.globalCompositeOperation = 'source-over'
      if (image) background.drawImage(image,0,0,width,height)
      basePNG = saved.base
      history.length = 0
      history.push(...saved.history)
      rewind(saved.position)
      return true
    }

    return {
      setColor(hex) {color = hex; eraser = false},
      setSize(px) {size = px},
      setEraser(enabled) {eraser = enabled; bucket = false},
      setBucket(enabled) {bucket = enabled; eraser = false},
      isDrawing:() => !!active,
      undo:() => rewind(position - 1), redo:() => rewind(position + 1),
      canUndo:() => position > 0, canRedo:() => position < history.length,
      clear, finish, isEmpty, toPNG, draft, restore
    }
  }
  return {create}
})()
if (typeof module !== 'undefined') module.exports = Drawing
