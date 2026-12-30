'use strict'
const styles = [...document.querySelectorAll('nav button')]
const descriptions = [
  'Bokstäver av lera och mjuka knappar som sjunker in när du trycker.',
  document.querySelector('#description').textContent,
  'Pixlar och neonljus. När du skickar tänds den sista lampan.'
]

function chooseStyle() {
  const active = styles.find(button => button.dataset.style === location.hash.slice(1)) || styles[1]
  document.documentElement.dataset.style = active.dataset.style
  for (const button of styles) button.setAttribute('aria-pressed',button === active)
  document.querySelector('#name').textContent = active.textContent
  document.querySelector('#description').textContent = descriptions[styles.indexOf(active)]
}
function step(offset) {
  const current = styles.indexOf(document.querySelector('nav [aria-pressed="true"]'))
  const next = styles[(current + offset + styles.length) % styles.length]
  if (styles.includes(document.activeElement)) next.focus()
  next.click()
}
for (const button of styles) button.onclick = () => { location.hash = button.dataset.style }
document.querySelector('#previous').onclick = () => step(-1)
document.querySelector('#next').onclick = () => step(1)
window.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
})
window.addEventListener('hashchange',chooseStyle)
chooseStyle()

// Hela provrundan stannar på sidan. Behåll teckningen vid stilbyte.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const pens = [...document.querySelectorAll('[data-pen]')]
const send = document.querySelector('#send')
const undo = document.querySelector('#undo')
const clear = document.querySelector('#clear')
let color = pens[0].dataset.pen
let drawing = false
let sent = false
let example = true
const strokes = []

function drawExample() {
  ctx.save()
  ctx.translate(300,306)
  ctx.rotate(-.12)
  ctx.fillStyle = '#ffce43'
  ctx.beginPath()
  ctx.ellipse(0,0,158,150,0,0,Math.PI*2)
  ctx.fill()
  ctx.lineWidth = 22
  ctx.strokeStyle = '#ffb516'
  for (let i=0;i<12;i++) {
    ctx.beginPath()
    ctx.moveTo(0,-195)
    ctx.lineTo(i%2 ? 10 : -6, i%3 ? -235 : -250)
    ctx.stroke()
    ctx.rotate(Math.PI/6)
  }
  ctx.strokeStyle = ctx.fillStyle = '#242136'
  ctx.fill(new Path2D('M-174-62 Q-150 69 -32 5 L-22-62 Z M174-62 Q150 69 32 5 L22-62 Z'))
  ctx.stroke(new Path2D('M-175-62 Q0-49 175-62 M-64 61 Q-9 114 66 44'))
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 13
  ctx.stroke(new Path2D('M-112-6l27-27 M-78-7l10-10 M70-8l25-24 M104-6l10-10'))
  ctx.restore()
}
function paint() {
  ctx.clearRect(0,0,600,600)
  ctx.lineCap = ctx.lineJoin = 'round'
  if (example) drawExample()
  ctx.lineWidth = 14
  for (const stroke of strokes) {
    ctx.strokeStyle = stroke.color
    ctx.stroke(stroke.path)
  }
  send.disabled = undo.disabled = clear.disabled = !example && !strokes.length
}
function point(event) {
  const box = canvas.getBoundingClientRect()
  return [(event.clientX-box.left)*600/box.width,(event.clientY-box.top)*600/box.height]
}
canvas.onpointerdown = event => {
  if (sent || drawing || event.button !== 0) return
  canvas.setPointerCapture(event.pointerId)
  drawing = true
  const path = new Path2D()
  const [x,y] = point(event)
  path.moveTo(x,y)
  path.lineTo(x+.1,y) // Ett kort tryck utan rörelse sätter en prick.
  strokes.push({path,color})
  paint()
}
canvas.onpointermove = event => {
  if (!canvas.hasPointerCapture(event.pointerId)) return
  strokes.at(-1).path.lineTo(...point(event))
  paint()
}
canvas.onlostpointercapture = () => { drawing = false }
for (const pen of pens) {
  pen.style.setProperty('--color',pen.dataset.pen)
  pen.onclick = () => {
    color = pen.dataset.pen
    for (const button of pens) button.setAttribute('aria-pressed',button === pen)
  }
}
undo.onclick = () => {
  if (drawing) return
  if (!strokes.pop()) example = false
  paint()
}
clear.onclick = () => {
  if (drawing) return
  example = false
  strokes.length = 0
  paint()
}
send.onclick = () => {
  if (drawing) return
  sent = !sent
  document.querySelector('.devices').classList.toggle('sent',sent)
  document.querySelector('#score').textContent = sent ? '4 av 4 klara' : '3 av 4 klara'
  document.querySelector('#action').textContent = sent ? 'klara!' : 'ritar!'
  document.querySelector('#task').textContent = sent ? 'Skickat!' : 'Ditt uppdrag'
  send.textContent = sent ? 'Rita igen ↺' : 'Skicka →'
  document.querySelector('.tools').inert = sent
}
paint()
