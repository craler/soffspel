// Bombens kropp går sönder i 3D-scenen. Ljusskenet och gnistorna fortsätter
// förbi dess kanter, över verkstadsbordet och hela vägen ut till TV:ns ram.
const TickBlast = (() => {
  const tau=Math.PI*2
  const clamp=x=>Math.min(1,Math.max(0,x))
  let frame,layer,shake,zoom
  let plumes
  // Turbulens i flera skalor ger både små glödande kanter och stora rökmoln.
  function textures(){
    if(plumes)return plumes
    const side=192,grid=Float32Array.from({length:4096},()=>Math.random())
    const sample=(x,y)=>grid[(Math.floor(y)&63)*64+(Math.floor(x)&63)]
    const smooth=x=>x*x*(3-2*x)
    function noise(x,y){
      const a=smooth(x%1),b=smooth(y%1)
      return (sample(x,y)*(1-a)+sample(x+1,y)*a)*(1-b)+
        (sample(x,y+1)*(1-a)+sample(x+1,y+1)*a)*b
    }
    const tiles=[false,true].map(fire=>{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=side
      const g=canvas.getContext('2d')
      const field=g.createImageData(side,side),pixels=field.data
      for(let y=0;y<side;y++)for(let x=0;x<side;x++){
        let value=0
        for(let i=0,f=.022,w=.46;i<6;i++,f*=2.09,w*=.58)value+=w*noise(x*f,y*f)
        const r=Math.hypot(x-side/2,y-side/2)*2/side
        const density=clamp(.62+1.15*value-1.22*r)
        const temp=clamp(density*.77+.83*value-.28)
        const at=(x+side*y)*4
        pixels[at]=fire?85+315*temp:20+107*temp
        pixels[at+1]=fire?285*temp*temp:17+86*temp
        pixels[at+2]=fire?202*Math.pow(temp,5):20+69*temp
        pixels[at+3]=255*clamp(3.2*density)*clamp((1-r)*9)
      }
      g.putImageData(field,0,0)
      return canvas
    })
    return plumes={ash:tiles[0],flame:tiles[1]}
  }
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
    const {flame,ash}=textures()
    const billows=Array.from({length:42},(_,i)=>{
      const angle=i*2.39996,r=.09+Math.random()*.43
      return {dx:r*Math.cos(angle),dy:r*Math.sin(angle)*.8,delay:.04+Math.random()*.25,
        fade:.5+Math.random()*.53,size:.18+Math.random()*.29,turn:Math.random()-.5}
    })
    const chips=Array.from({length:46},(_,i)=>{
      const a=i*2.39996,speed=.35+Math.random()*.85
      return {vx:speed*Math.cos(a),vy:speed*Math.sin(a)-.36,angle:a,spin:14+Math.random()*19,
        size:.002+Math.random()*.009,bolt:i%3===0}
    })
    const sparks=Array.from({length:Math.min(240,Math.round(size*.18))},(_,i)=>{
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
    ],{duration:1320,easing:'ease-out'})
    shake=main.animate?.([
      'none','translate(0,-.8vh) scale(1.032)','translate(.55vw,.65vh) rotate(.3deg)',
      'translate(-.38vw,-.5vh)','translate(.2vw,.24vh) rotate(-.14deg)',
      'translate(-.16vw,-.1vh)','none'
    ].map(transform=>({transform})),{duration:480,easing:'ease-out'})
    const start=performance.now()
    const draw=now=>{
      const t=Math.max(0,(now-start)/1000)
      if (t>2.08||document.hidden) return stop()
      ctx.clearRect(0,0,innerWidth,innerHeight)
      ctx.globalCompositeOperation='source-over'
      ctx.globalAlpha=clamp((t-.18)*2.1)*clamp((1.91-t)*2.3)
      ctx.fillStyle='#160c0a'
      ctx.fillRect(0,0,innerWidth,innerHeight)
      for(const puff of billows){
        const age=t-puff.delay
        if(age<0)continue
        const distance=size*(1-Math.exp(-4.2*age))
        const opacity=clamp(age*8)*clamp((2.02-t)*1.75)
        const fire=clamp((puff.fade-age)*3.1)
        const d=size*puff.size*(1-Math.exp(-3.8*age))
        ctx.save()
        ctx.translate(x+puff.dx*distance,y+puff.dy*distance-size*.066*age*age)
        ctx.rotate(puff.turn*(tau+age*2.2))
        ctx.globalAlpha=opacity*(1-fire)
        ctx.drawImage(ash,-d/2,-d/2,d,d)
        if(fire>0){
          ctx.globalAlpha=opacity*fire
          ctx.drawImage(flame,-d/2,-d/2,d,d)
        }
        ctx.restore()
      }
      // Skruvskallar och lackflagor kastas ut, tumlar och faller.
      if(t<1.38)for(const c of chips){
        const travel=size*t/(1+1.1*t)
        ctx.save()
        ctx.translate(x+c.vx*travel,y+c.vy*travel+size*.51*t*t)
        ctx.rotate(c.angle+c.spin*t)
        ctx.scale(c.size*size,c.size*size*Math.cos(t*c.spin))
        ctx.globalAlpha=clamp(t*10)*clamp((1.38-t)*2)
        ctx.fillStyle='#201410'
        ctx.strokeStyle= t<.44?'#ffcd81':'#a5693f'
        ctx.lineWidth=.14
        ctx.beginPath()
        if(c.bolt){
          for(let j=0;j<6;j++)ctx.lineTo(Math.cos(j*tau/6),Math.sin(j*tau/6))
          ctx.closePath();ctx.moveTo(.4,0);ctx.arc(0,0,.4,0,tau)
        }else{
          ctx.moveTo(-2,1);ctx.lineTo(-1,-.58);ctx.lineTo(1,-1);ctx.lineTo(1.7,.45);ctx.closePath()
        }
        ctx.fill('evenodd');ctx.stroke();ctx.restore()
      }
      // En sammanhängande varm puls, därefter en tunn utåtgående front.
      ctx.globalCompositeOperation='screen'
      ctx.globalAlpha=clamp(1.28-t*1.44)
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
