// En enda tunn duk över rummet. Spridning i luften och träffytan ritas
// separat så att käglan kan nå både väggen och det låga bordet.
const TickUV=(()=>{
  function ramp(gradient,stops){
    for(const [at,color] of stops)gradient.addColorStop(at,color)
    return gradient
  }
  function glow(c,x,y,rx,ry,stops){
    c.save()
    c.translate(x,y)
    c.scale(rx,ry)
    c.fillStyle=ramp(c.createRadialGradient(0,0,0,0,0,1),stops)
    c.fillRect(-1,-1,2,2)
    c.restore()
  }

  // Lamphuvud i förgrunden, med räfflat grepp, linshållare och glas.
  function lamp(c,r){
    c.save()
    c.scale(r,r)
    const metal=ramp(c.createLinearGradient(0,-1,0,1),[
      [0,'#9089a9'],[.065,'#343148'],[.17,'#171722'],[.32,'#393749'],
      [.36,'#4e4d59'],[.46,'#232332'],[.68,'#13131a'],[.91,'#05050b'],[1,'#39344a']])
    c.fillStyle=metal
    c.fillRect(-8,-.72,7.3,1.44)
    for(let i=0;i<32;i++){
      c.fillStyle=i%2?'#05030f9c':'#716e8135'
      c.fillRect(-1.32-i*.11,-.72,.064,1.44)
    }
    c.fillStyle=metal
    c.beginPath()
    c.moveTo(-1.92,-.72);c.lineTo(-1.5,-1);c.lineTo(-.05,-1)
    c.lineTo(-.05,1);c.lineTo(-1.5,1);c.lineTo(-1.92,.72)
    c.fill()
    for(let j=0;j<7;j++){
      const x=-1.52+j*.155
      c.fillStyle='#080713'
      c.fillRect(x,-1,.081,2)
      c.fillStyle='#bdacf87a'
      c.fillRect(x+.078,-.96,.025,1.49)
    }
    function ring(x,width,height,fill){
      c.fillStyle=fill
      c.beginPath()
      c.ellipse(x,0,width,height,0,0,Math.PI*2)
      c.fill()
    }
    ring(-.3,.28,1,'#060611')
    ring(-.23,.29,1,metal)
    ring(-.07,.27,1,'#141225')
    ring(-.04,.26,.95,'#7763a9')
    ring(-.01,.26,.9,'#201934')
    ring(0,.248,.835,'#7834ff')
    ring(.03,.213,.77,'#dec2ff')
    ring(.075,.16,.68,'#fffaff')
    c.restore()
  }
  function cast(c,w,h,point,practice,mini,onDrawer){
    const x=point[0]*w/100,y=point[1]*h/100
    const unit=Math.min(w/1.49,h)
    const originX=w*(practice?.506:.902),originY=h*(mini?1.11:.93)
    const dx=x-originX,dy=y-originY
    const distance=Math.max(1,Math.hypot(dx,dy))
    const r=unit*(mini?.019:.046)
    // Den sneda träffen på bordet blir en bredare, kortare ellips.
    const desk=onDrawer?0:Math.min(1,Math.max(0,(point[1]-49)/26))
    const rx=unit*((practice?.197:.247)+desk*.027)
    const ry=unit*((practice?.184:.248)-desk*.093)
    const cross=rx*ry/Math.max(1,Math.hypot(ry*dy/distance,rx*dx/distance))
    const spread=Math.min(cross*.89,r+distance*.48)
    c.save()
    c.translate(originX,originY)
    c.rotate(Math.atan2(dy,dx))
    if(!mini)lamp(c,r)
    c.globalCompositeOperation='lighter'
    const fog=ramp(c.createLinearGradient(0,0,distance,0),[
      [0,'#d7b4ff'],[.055,'#a276ff'],[.19,'#7136fa'],[.56,'#6435e9'],
      [.82,'#7149f6b8'],[1,'#754cff00']])
    function shaft(a,b,opacity){
      c.globalAlpha=opacity
      c.fillStyle=fog
      c.beginPath()
      c.moveTo(0,a*r*.75);c.lineTo(distance,a*spread)
      c.lineTo(distance,b*spread);c.lineTo(0,b*r*.75)
      c.fill()
    }
    // Mjuka ytterkanter och svagare stråk i reflektorns riktning.
    for(let i=0;i<5;i++){
      const edge=.57+.152*i
      shaft(-edge,edge,.053)
    }
    for(const t of [-.84,-.63,-.31,-.05,.44,.67,.91])shaft(t-.027,t+.028,.035)
    c.globalAlpha=1
    glow(c,0,0,3.8*r,2.4*r,[[0,'#ceacffc2'],[.23,'#9b69ff97'],[.56,'#6726ff4c'],[1,'#6126fe00']])
    c.restore()
    c.save()
    c.globalCompositeOperation='lighter'
    // Bara damm som träffas av strålen syns. Kornen ligger kvar när man
    // sveper tillbaka. Ingen animering går när handen håller lampan still.
    if(!mini)for(let k=1;k<=450;k++){
      const u=w*((k*1399)%937)/937,v=h*((k*k*281)%761)/761
      const f=((u-originX)*dx+(v-originY)*dy)/(distance*distance)
      if(f<=.02||f>=1)continue
      const offset=Math.hypot(u-originX-f*dx,v-originY-f*dy)
      if(offset>r+(spread-r)*f)continue
      c.fillStyle=k%3?'#af7bff64':'#f3d9ffc9'
      c.beginPath()
      c.arc(u,v,unit*(.00045+(k%7)*.00019),0,Math.PI*2)
      c.fill()
    }
    if(onDrawer)c.globalAlpha=.57
    glow(c,x,y,rx*1.77,ry*1.68,[
      [0,'#6822ef52'],[.43,'#6618ff63'],[.67,'#4d1ad234'],[1,'#5d20ff00']])
    glow(c,x,y,rx,ry,[
      [0,'#b17fff60'],[.4,'#9250ff56'],[.68,'#7515ff42'],[.76,'#9855ff52'],
      [.8,'#aa71ff40'],[.86,'#7228ff37'],[1,'#5005fa00']])
    c.restore()
  }

  function mount(surface,signal,{mini=false,model,center}){
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
    if(!c)return ()=>{}
    canvas.className='uv-ray'
    canvas.setAttribute('aria-hidden','true')
    surface.append(canvas)
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const wide=matchMedia('(min-width:801px) and (min-height:501px)')
    let raw,desk,point,start,goal,stamp,frame,flood,onDrawer
    function paint(now){
      frame=null
      if(signal.aborted||!point||!canvas.width||!canvas.height)return
      const t=motion.matches||!stamp?1:Math.max(0,Math.min(1,(now-stamp)/115))
      point=goal.map((v,k)=>v+(start[k]-v)*(1-t)**2)
      surface.style.setProperty('--uv-x',point[0]+'%')
      surface.style.setProperty('--uv-y',point[1]+'%')
      c.clearRect(0,0,canvas.width,canvas.height)
      if(flood)return
      cast(c,canvas.width,canvas.height,point,!!desk&&wide.matches,mini,onDrawer)
      if(t<1)frame=requestAnimationFrame(paint)
    }
    function drawer(){
      const rect=surface.getBoundingClientRect(),box=model.getBoundingClientRect()
      const unit=Math.min(box.width,box.height)
      if(!unit||!rect.width||!rect.height)return
      return [(box.left-rect.left+box.width/2+(center[0]-.5)*unit)*100/rect.width,
        (box.top-rect.top+box.height/2+(center[1]-.5)*unit)*100/rect.height]
    }
    function aim(position,alternate,all=false,compartment=false,immediate=false){
      if(!position||signal.aborted)return
      raw=position;desk=alternate;flood=all
      onDrawer=compartment
      goal=(compartment&&model&&drawer())||(desk&&wide.matches?desk:raw)
      start=point||goal
      stamp=immediate||!point||mini||flood||goal.every((v,k)=>v===start[k])?0:performance.now()
      point=start
      cancelAnimationFrame(frame)
      paint(performance.now())
    }
    function resize(){
      const w=surface.clientWidth,h=surface.clientHeight
      const scale=Math.min(devicePixelRatio||1,(mini?640:1600)/Math.max(w,h,1))
      canvas.width=Math.round(w*scale)
      canvas.height=Math.round(h*scale)
      aim(raw,desk,flood,onDrawer,true)
    }
    const observer=new ResizeObserver(resize)
    observer.observe(surface)
    if(model)observer.observe(model)
    wide.addEventListener('change',resize,{signal})
    signal.addEventListener('abort',()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.remove()
    },{once:true})
    resize()
    return aim
  }
  return {mount}
})()
