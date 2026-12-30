// Manometrar, kugghjul och stubiner. Bilden tillhör en annan spelare.
const TickInstruments = (() => {
  const letters = 'ABCD'
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
  const key = (id,text,attrs='') => `<button type="button" data-id="${id}" ${attrs}>${text}</button>`
  const lock = text => key('lock',text,'class="primary"')
  const sound = name => globalThis.SoffSound?.effect(name)

  // Samma 240-graders skala på de två givarna och på svarspanelen.
  const angle = n => (n-5)*30
  const scale = repeat(33,i => {
    const a = angle(1+i/4)
    return `<path d="M60 12v${i%4?4:9}" stroke-width="${i%4?1.4:3}" transform="rotate(${a} 60 60)"/>`
  })
  function meter(value,control=false) {
    const numbers = repeat(9,i=>{
      if (!control && i%2) return ''
      const a = angle(i+1)*Math.PI/180
      return `<text x="${60+Math.sin(a)*31}" y="${65-Math.cos(a)*31}">${i+1}</text>`
    })
    const attrs = control ?
      `role="slider" tabindex="0" aria-label="Tryck" aria-valuemin="1" aria-valuemax="9" aria-valuenow="${value}"` :
      `role="img" aria-label="Tryck ${value}"`
    return `<div class="tick-meter" ${attrs}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" stroke="#616665" fill="none" stroke-width="1.1"/>
        <circle cx="60" cy="60" r="49.5" stroke="#545652" fill="none" stroke-width=".6"/>
        <circle cx="60" cy="60" r="24" stroke="#8e989b" fill="none" stroke-width=".7" stroke-dasharray="1 3"/>
        <g fill="#4a5354" stroke="#aab1b0" stroke-width=".8">
          <circle cx="27" cy="90" r="3.1"/><circle cx="93" cy="90" r="3.1"/>
          <path d="m25 91 4-2m62 0 4 2"/>
        </g>
        <path d="M85 17a50 50 0 0 1 18 68" fill="none" stroke="#d64c2e" stroke-width="5"/>
        <g stroke="#222421">${scale}</g>
        <g class="tick-needle" style="transform:rotate(${angle(value)}deg)">
          <path d="M58 62 62 14 66 64Z" fill="#271a1450"/>
          <path d="M55 61 60 14 65 61 63 70H57Z" fill="#d5351b" stroke="#7b250e" stroke-width="1.5"/>
        </g>
        <g fill="#191c1e" stroke="#ecebe4" stroke-width="2.5" paint-order="stroke"
          font-size="14" font-weight="900" text-anchor="middle">${numbers}</g>
        <circle cx="60" cy="60" r="7" fill="#272720"/><circle cx="60" cy="60" r="3" fill="#b9bbba"/>
        <path d="M58 62l4-4" stroke="#404445" stroke-width=".95"/>
      </svg><b>${value}</b>
    </div>`
  }
  function pressure(box,t,answer) {
    let value = Number.isInteger(t.lastWrong) && t.lastWrong>=1 && t.lastWrong<=9 ? t.lastWrong : 5
    box.innerHTML = `<div class="tick-regulator">
      ${key('pressureMinus','−','aria-label="Minska trycket"')}
      ${meter(value,true)}
      ${key('pressurePlus','+','aria-label="Öka trycket"')}
    </div>${lock('Lås trycket')}`
    const [minus,plus,confirm] = box.querySelectorAll('button')
    const dial = box.querySelector('.tick-meter')
    function set(n) {
      n = Math.min(9,Math.max(1,n))
      if (value!==n) sound('dial')
      value = n
      dial.querySelector('.tick-needle').style.transform = 'rotate('+angle(n)+'deg)'
      dial.querySelector('b').textContent = n
      dial.setAttribute('aria-valuenow',n)
      minus.disabled = n===1
      plus.disabled = n===9
    }
    function point(e) {
      const rect = dial.getBoundingClientRect()
      const x = e.clientX-rect.left-rect.width/2, y = e.clientY-rect.top-rect.height/2
      const a = Math.atan2(x,-y)*180/Math.PI
      // Låt värdet stå kvar över navet och i luckan mellan ändlägena.
      if (Math.hypot(x,y)>rect.width*.1 && Math.abs(a)<145) set(Math.round(a/30)+5)
    }
    dial.onpointerdown = e=>{
      if (!e.isPrimary || e.button!==0) return
      dial.setPointerCapture(e.pointerId)
      point(e)
    }
    dial.onpointermove = dial.onpointerup = e=>{ if (dial.hasPointerCapture(e.pointerId)) point(e) }
    dial.onkeydown = e=>{
      const n = {Home:1,End:9,ArrowLeft:value-1,ArrowDown:value-1,ArrowRight:value+1,ArrowUp:value+1}[e.key]
      if (!Number.isInteger(n)) return
      e.preventDefault()
      set(n)
    }
    minus.onclick = ()=>set(value-1)
    plus.onclick = ()=>set(value+1)
    confirm.onclick = ()=>answer(value)
    set(value)
  }

  // Samma tanddelning för stora hjul och små mellanhjul.
  function cog(teeth) {
    const points = []
    for (let i=0;i<teeth;i++) {
      for (const [phase,tip] of [[-.27,-3.6],[-.15,3],[.15,3],[.27,-3.6]]) {
        const a = (i+phase)*2*Math.PI/teeth, r=teeth*2+tip
        points.push((r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1))
      }
    }
    return points.join(' ')
  }
  const iron = cog(14), reducer = cog(8)
  function assembly(clue) {
    let x = 34, phase = false
    function wheel(small,label) {
      // En tand möter en lucka. Vrid nästa hjul ett halvt tandsteg.
      const rotation = phase ? 180/(small?8:14) : 0
      phase = !phase
      return `<g transform="translate(${x} 34)">
        <polygon points="${small?reducer:iron}" transform="rotate(${rotation})" stroke="#131a1b" stroke-width="1.2"
          fill="url(#tick-${small?'idler':'steel'})"/>
        ${small ? '<circle r="9.7" fill="#161819" stroke="#703215" stroke-width="1.5"/><circle r="6" fill="#d2d7d4" stroke="#788086" stroke-width="1.4"/><path d="M-3.5 2 3.5-2" stroke="#222629" stroke-width="2"/>' :
          `<circle r="24" fill="none" stroke="#515b5c" stroke-width="1.3"/><circle r="21.5" fill="#22282d" stroke="#d4d7d3" stroke-width="1.2"/>
          <circle r="18.8" fill="#0f171b" stroke="#667278" stroke-width="1.2" stroke-dasharray="2 4"/>
          <text y="9" fill="#fff5de" font-size="26" text-anchor="middle" font-weight="900">${label}</text>`}
      </g>`
    }
    const description = clue.map((bit,i)=>letters[i]+' till '+letters[i+1]+(bit?' med mellanhjul':' direkt')).join(', ')
    let wheels = wheel(false,'A')
    clue.forEach((bit,i)=>{
      if (bit) x+=44
      wheels += `<g data-gap="${letters.slice(i,i+2)}" data-idler="${bit}">${bit?wheel(true):''}</g>`
      x+=bit?44:56
      wheels+=wheel(false,letters[i+1])
    })
    return `<svg role="img" aria-label="${description}" viewBox="0 0 ${x+34} 68">
      <defs>
        <linearGradient id="tick-steel" x2=".35" y2="1">
          <stop stop-color="#fcf5e1"/><stop offset=".45" stop-color="#a8b2b5"/>
          <stop offset=".8" stop-color="#6e787a"/><stop offset="1" stop-color="#cac8bf"/>
        </linearGradient>
        <linearGradient id="tick-idler" x2=".35" y2="1">
          <stop stop-color="#ffe2c4"/><stop offset=".42" stop-color="#fb9951"/><stop offset=".53" stop-color="#d05e20"/><stop offset="1" stop-color="#793011"/>
        </linearGradient>
      </defs>
      <path d="M2 4H${x+31}M2 64H${x+31}" stroke="#737d82" stroke-width="1.5" stroke-dasharray="1.5 6"/>
      <path d="M2 34H${x+31}" stroke="#eff0e5" stroke-width=".7" stroke-dasharray="9 3"/>
      ${wheels}
    </svg>`
  }
  const arrow = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M17 49a22 22 0 1 1 37-18" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="5"/>
    <path d="M45 28h18L53 45Z" fill="currentColor"/>
  </svg>`
  function gears(box,t,answer) {
    const bits = t.lastWrong?.slice() || [0,0,0]
    box.innerHTML = '<div class="tick-rotation">'+
      repeat(3,i=>key('gear'+i,`<span>${arrow}<b>${letters[i+1]}</b></span><small></small>`))+
      '</div>'+lock('Lås riktningarna')
    box.querySelectorAll('.tick-rotation button').forEach((button,i)=>{
      function show() {
        button.dataset.bit = bits[i]
        button.setAttribute('aria-pressed',!!bits[i])
        button.querySelector('small').textContent = bits[i] ? 'Medurs' : 'Moturs'
      }
      button.onclick = ()=>{ bits[i] = 1-bits[i]; sound('lever'); show() }
      show()
    })
    box.querySelector('[data-id=lock]').onclick = ()=>answer(bits.slice())
  }

  function cords(clue) {
    return clue.map((n,i)=>`<div><span>${letters[i]}</span>
      <div aria-hidden="true"><i style="width:${n/9*100}%"></i></div><b>${n}</b>
    </div>`).join('')
  }
  function fuses(box,t,answer) {
    const order = []
    box.innerHTML = `<div class="tick-cord-order">
      <div role="status" aria-label="Vald ordning"></div>
      ${key('undoFuse',Art.icon('undo'),'aria-label="Ångra sista stubinen"')}
    </div><div class="tick-cord-keys">${repeat(4,i=>key('fuse'+i,letters[i]))}</div>${lock('Lås ordningen')}`
    const slots = box.querySelector('.tick-cord-order div')
    const keys = box.querySelectorAll('.tick-cord-keys button')
    const undo = box.querySelector('[data-id=undoFuse]'), confirm = box.querySelector('[data-id=lock]')
    function show() {
      slots.innerHTML = repeat(4,i=>i<order.length ? '<b>'+letters[order[i]]+'</b>' : '<span aria-hidden="true">'+(i+1)+'</span>')
      keys.forEach((button,i)=>{ button.disabled = order.includes(i) })
      undo.disabled = !order.length
      confirm.disabled = order.length!==4
    }
    keys.forEach((button,i)=>button.onclick = ()=>{ order.push(i); sound('tap'); show() })
    undo.onclick = ()=>{ order.pop(); sound('tap'); show() }
    confirm.onclick = ()=>answer(order.slice())
    show()
  }

  function picture(id,clue) {
    clue = clue.map(Number)
    const content = id==='pressure' ? clue.map(n=>meter(n)).join('') :
      id==='gears' ? assembly(clue) : cords(clue)
    return `<div class="tick-picture ${id}">${content}</div>`
  }
  function mount(id,box,t,answer) {
    const controls = {pressure,gears,fuses}
    controls[id](box,t,answer)
  }
  return {picture,mount}
})()
