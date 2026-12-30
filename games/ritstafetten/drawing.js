const Drawing = (() => {
  const maxLength = 400000
  const png = /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/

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
    const background = base.getContext('2d')
    const history = []
    let position = 0, revision = 0, active = null, empty = true
    let color = '#231c45', size = 8, eraser = false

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
      for (let i=0; i<=stroke.points.length; i++) segment(context, stroke, i)
    }

    function changed() {
      revision++
      empty = undefined
      onChange()
    }

    function commit(stroke) {
      history.length = position
      history.push(stroke)
      let count = history.reduce((n,s) => n + s.points.length, 0)
      while (history.length > 40 || (count > 8000 && history.length > 1)) {
        const first = history.shift()
        count -= first.points.length
        replay(background, first)
      }
      position = history.length
      changed()
    }

    function rewind(to) {
      if (active || to < 0 || to > history.length) return
      ctx.clearRect(0,0,width,height)
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(base,0,0)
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

    function append(event) {
      const rect = canvas.getBoundingClientRect()
      const x = (event.clientX - rect.left - canvas.clientLeft) * width / canvas.clientWidth
      const y = (event.clientY - rect.top - canvas.clientTop) * height / canvas.clientHeight
      const points = active.points, last = points.at(-1)
      if (last && last[0] === x && last[1] === y) return
      points.push([x,y])
      segment(ctx, active, points.length - 1)
      empty = undefined
    }

    canvas.onpointerdown = event => {
      if (active || event.button !== 0 || !event.isPrimary || (eraser && isEmpty())) return
      canvas.setPointerCapture(event.pointerId)
      revision++
      active = {id:event.pointerId, points:[], ink:eraser ? null : color, radius:size/2 + (eraser ? 17 : 0)}
      append(event)
    }
    canvas.onpointermove = event => {
      if (active?.id !== event.pointerId) return
      for (const sample of event.getCoalescedEvents?.() || []) append(sample)
      append(event)
    }
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = event => {
      if (active?.id !== event.pointerId) return
      if (event.type === 'pointerup') append(event)
      const stroke = active
      active = null
      segment(ctx, stroke, stroke.points.length)
      commit(stroke)
    }

    function clear() {
      if (active || isEmpty()) return
      ctx.clearRect(0,0,width,height)
      commit({clear:true, points:[]})
    }

    function toPNG() {
      if (isEmpty()) throw Error('Rita något först!')
      let data = canvas.toDataURL()
      // Skala bara ner mycket detaljrika bilder. Behåll originalet på ritytan.
      for (const w of [540,360,300]) {
        if (data.length <= maxLength) break
        const small = sheet(w, w * height / width)
        small.getContext('2d').drawImage(canvas,0,0,w,small.height)
        data = small.toDataURL()
        small.width = 0
      }
      if (data.length > maxLength || !png.test(data)) throw Error('Bilden gick inte att skicka. Försök igen.')
      return data
    }

    async function restore(data) {
      const invalid = 'Kunde inte läsa den sparade bilden.'
      if (typeof data !== 'string' || data.length > maxLength || !png.test(data)) throw Error(invalid)
      const ticket = ++revision
      const image = canvas.ownerDocument.createElement('img')
      image.src = data
      try { await image.decode() } catch { throw Error(invalid) }
      // En fördröjd läsning får aldrig skriva över en ny teckning.
      if (ticket !== revision || active) return false
      background.clearRect(0,0,width,height)
      background.globalCompositeOperation = 'source-over'
      background.drawImage(image,0,0,width,height)
      history.length = 0
      rewind(0)
      return true
    }

    return {
      setColor(hex) {color = hex; eraser = false},
      setSize(px) {size = px},
      setEraser(enabled) {eraser = enabled},
      undo:() => rewind(position - 1), redo:() => rewind(position + 1),
      canUndo:() => position > 0, canRedo:() => position < history.length,
      clear, isEmpty, toPNG, restore
    }
  }
  return {create}
})()
if (typeof module !== 'undefined') module.exports = Drawing
