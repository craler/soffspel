// Anslutning mellan TV och mobiler. Samma teknik som i shared/peer-room.js,
// plus en snabb kanal som hellre tappar ett gammalt läge än väntar på det.
const prefix='soffspel-pixeltest-v1-'
const lokal=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('signal')
const val=lokal?{host:'127.0.0.1',port:+lokal,path:'/',secure:false,config:{iceServers:[]}}:{secure:true,debug:0}

function registrera(id){
  return new Promise((klar,fel)=>{
    const p=new Peer(id,val)
    const stopp=setTimeout(()=>{ p.destroy(); fel(Error('timeout')) },10000)
    p.once('open',()=>{ clearTimeout(stopp); klar(p) })
    p.once('error',e=>{ clearTimeout(stopp); p.destroy(); fel(Error(e.type)) })
  })
}
// Båda sidor öppnar kanal 100 själva. Då behövs ingen ny förhandling.
function kanaler(c,ta){
  const snabb=c.peerConnection.createDataChannel('snabb',{negotiated:true,id:100,ordered:false,maxRetransmits:0})
  const las=text=>{ try{ ta(JSON.parse(text)) }catch{} }
  snabb.onmessage=e=>las(e.data)
  c.on('data',las)
  return {
    c,
    snabbt(x){ if(snabb.readyState==='open'&&snabb.bufferedAmount<2000) snabb.send(JSON.stringify(x)) },
    sakert(x){ if(c.open) c.send(JSON.stringify(x)) }
  }
}

export async function vard({ny,data,bort}){
  for(let i=0;i<5;i++){
    const kod=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
    try{
      const p=await registrera(prefix+kod)
      p.on('error',()=>{})
      p.on('disconnected',()=>setTimeout(()=>{ if(!p.destroyed) p.reconnect() },1000))
      let antal=0
      p.on('connection',c=>{
        if(antal>=12) return c.close()
        antal++
        let k
        c.on('open',()=>{ k=kanaler(c,x=>data(k,x)); ny(k) })
        c.on('close',()=>{ antal--; if(k) bort(k) })
        c.on('error',()=>c.close())
      })
      return kod
    }catch(e){ if(e.message!=='unavailable-id') throw e }
  }
  throw Error('kod')
}

export async function anslut(kod,{data,bort}){
  const p=await registrera(undefined)
  return new Promise((klar,fel)=>{
    const c=p.connect(prefix+kod,{reliable:true})
    let oppen=false,slut=false
    const stang=orsak=>{
      if(slut) return
      slut=true
      clearTimeout(stopp)
      p.destroy()
      if(oppen) bort(orsak)
      else fel(Error(orsak))
    }
    const stopp=setTimeout(()=>stang('timeout'),10000)
    p.on('error',e=>{ if(!oppen) stang(e.type) })
    c.on('error',()=>stang('kanal'))
    c.on('close',()=>stang('stängd'))
    c.on('open',()=>{
      oppen=true
      clearTimeout(stopp)
      klar({...kanaler(c,data),stang:()=>stang('avbruten')})
    })
  })
}

export const median=a=>andel(a,.5)
export function andel(a,q){
  if(!a.length) return NaN
  const s=[...a].sort((x,y)=>x-y)
  return s[Math.min(s.length-1,Math.floor(s.length*q))]
}
