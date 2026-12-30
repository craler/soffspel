import {execFile} from 'node:child_process'
import {isIPv4} from 'node:net'
import {promisify} from 'node:util'

export function lanIp(interfaces){
  return Object.entries(interfaces)
    .sort(([a],[b])=>Number(b==='en0')-Number(a==='en0'))
    .flatMap(([,items])=>items)
    .find(x=>x.family==='IPv4'&&!x.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address
}

export async function tailscaleStatus(){
  try{
    const {stdout}=await promisify(execFile)('tailscale',['status','--json'],{timeout:3000,maxBuffer:4*1024*1024})
    return JSON.parse(stdout)
  }catch{
    // Kommandot är frivilligt. Feltexten kan innehålla privata nätverksuppgifter.
    return null
  }
}

export function tailscaleHost(status,interfaces){
  const self=status?.Self
  if(status?.BackendState!=='Running'||self?.Online===false||!Array.isArray(self?.TailscaleIPs)) return
  const local=Object.values(interfaces).flat().filter(x=>x.family==='IPv4'&&!x.internal)
  const ip=self.TailscaleIPs.find(address=>{
    if(typeof address!=='string'||!isIPv4(address)) return false
    const [a,b]=address.split('.').map(Number)
    return a===100&&b>=64&&b<=127&&local.some(x=>x.address===address)
  })
  if(!ip) return

  const names=[]
  if(status.CurrentTailnet?.MagicDNSEnabled===true&&typeof self.DNSName==='string'){
    const dns=self.DNSName.toLowerCase().replace(/\.$/,'')
    const labels=dns.split('.')
    if(dns.length<=253&&labels.length>1&&labels.every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)))
      names.push(dns,labels[0])
  }
  return {ip,names}
}
