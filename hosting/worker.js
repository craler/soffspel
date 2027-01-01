// Byggsteget lägger till de uttryckligen valda filerna och handleRoom ovan.
const contentTypes={html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',jpg:'image/jpeg',webp:'image/webp',wav:'audio/wav',woff2:'font/woff2',txt:'text/plain'}
function decode(data){
  if(Uint8Array.fromBase64) return Uint8Array.fromBase64(data)
  const raw=atob(data),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i)
  return bytes
}
export default {
  async fetch(request,env){
    const {pathname}=new URL(request.url)
    if(pathname==='/room') return handleRoom(request,env.DB)
    const path=pathname==='/'?'/index.html':pathname
    if(!['GET','HEAD'].includes(request.method)||!Object.hasOwn(assets,path)) return new Response('Hittades inte',{status:404})
    const type=path.split('.').pop()
    // Samma engångsvärde används av spelklienten och värdens webbläsarkontroll.
    const nonce=type==='html'?btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))):null
    const image=type==='png'||type==='jpg'||type==='webp'
    const binary=image||type==='wav'||type==='woff2'
    const bytes=binary?decode(assets[path]):nonce
      ?assets[path].replaceAll('<script defer','<script nonce="'+nonce+'" defer')
      :assets[path]
    return new Response(request.method==='HEAD'?null:bytes,{headers:{
      'Content-Type':contentTypes[type]+(binary?'':'; charset=utf-8'),
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':nonce?'no-store':image||type==='woff2'||path.includes('/vendor/')?'public, max-age=3600':'no-cache',
      'Referrer-Policy':'no-referrer',
      'Content-Security-Policy':"default-src 'self'; script-src 'self' "+(nonce?"'nonce-"+nonce+"'":"")+"; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    }})
  }
}
