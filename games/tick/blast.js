// Bombens kropp går sönder i 3D-scenen. Ljusskenet och gnistorna fortsätter
// förbi dess kanter, över verkstadsbordet och hela vägen ut till TV:ns ram.
const TickBlast = (() => {
  const tau=Math.PI*2
  const clamp=x=>Math.min(1,Math.max(0,x))
  let frame,layer,shake,zoom
  function stop(){
    cancelAnimationFrame(frame)
    layer?.remove()
    shake?.cancel()
    zoom?.cancel()
    document.body.classList.remove('tick-blasting')
    layer=shake=zoom=null
  }

  function play(container){
    stop()
    if (!container || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box=container.getBoundingClientRect()
    if (!box.width) return
    const size=Math.hypot(innerWidth,innerHeight)
    const scale=Math.min(devicePixelRatio,1900/size)
    const x=box.left+box.width*.5,y=box.top+box.height*.56
    layer=document.createElement('canvas')
    layer.setAttribute('aria-hidden','true')
    layer.width=Math.round(innerWidth*scale)
    layer.height=Math.round(innerHeight*scale)
    layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none'
    document.body.append(layer)
    const ctx=layer.getContext('2d')
    if (!ctx) return stop()
    ctx.scale(scale,scale)
    const glow=(r,stops)=>{
      const light=ctx.createRadialGradient(x,y,0,x,y,r)
      for (const [at,color] of stops) light.addColorStop(at,color)
      ctx.fillStyle=light
      ctx.fillRect(x-r,y-r,2*r,2*r)
    }
    const sparks=Array.from({length:Math.min(155,Math.round(size*.12))},(_,i)=>{
      const a=i*2.39996+Math.random()*.17,speed=.38+Math.random()*1.28
      return {dx:speed*Math.cos(a),dy:speed*Math.sin(a)-.13,
        delay:.065+Math.random()*.21,life:.46+Math.random()*.91,width:.6+Math.random()*1.9}
    })
    document.body.classList.add('tick-blasting')
    zoom=container.animate?.([
      {transform:'scale(1)',offset:0},
      {transform:'scale(1.7)',offset:.18},
      {transform:'scale(1.56)',offset:.42},
      {transform:'scale(1)',offset:1}
    ],{duration:1480,easing:'ease-out'})
    shake=main.animate?.([
      'none','translate(0,-.8vh) scale(1.032)','translate(.55vw,.65vh) rotate(.3deg)',
      'translate(-.38vw,-.5vh)','translate(.2vw,.24vh) rotate(-.14deg)',
      'translate(-.16vw,-.1vh)','none'
    ].map(transform=>({transform})),{duration:480,easing:'ease-out'})
    const start=performance.now()
    const draw=now=>{
      const t=Math.max(0,(now-start)/1000)
      if (t>1.65||document.hidden) return stop()
      ctx.clearRect(0,0,innerWidth,innerHeight)
      // En sammanhängande varm puls, därefter en tunn utåtgående front.
      ctx.globalCompositeOperation='screen'
      ctx.globalAlpha=clamp(1.2-t*1.32)
      glow(size*(.22+.61*(1-Math.exp(-7*t))),[
        [0,'#ffec9c'],[.16,'#ff9426b5'],[.52,'#de400057'],[1,'#a7190000']])
      if (t<.68) {
        ctx.globalAlpha=Math.pow(1-t/.68,1.35)
        glow(size*(.06+.84*(1-Math.exp(-3.65*t))),[
          [0,'#ff7b1300'],[.72,'#ffb35500'],[.93,'#f77c2744'],
          [.963,'#ffe8abbb'],[.974,'#f777172b'],[1,'#ffd26700']])
      }
      ctx.lineCap='round'
      const distance=u=>size*(1-Math.exp(-2.2*u))*.49
      for(const s of sparks){
        const age=t-s.delay
        if(age<0||age>s.life) continue
        const trail=Math.max(0,age-.025)
        ctx.globalAlpha=clamp(1.5*(1-age/s.life))
        ctx.lineWidth=s.width*size/1400
        ctx.strokeStyle=age<.24?'#fff5b6':age<.55?'#ffaf39':'#fb5c16'
        ctx.beginPath()
        ctx.moveTo(x+s.dx*distance(trail),y+s.dy*distance(trail)+.33*size*trail*trail)
        ctx.lineTo(x+s.dx*distance(age),y+s.dy*distance(age)+.33*size*age*age)
        ctx.stroke()
      }
      frame=requestAnimationFrame(draw)
    }
    draw(start)
  }
  return {play,stop}
})()
