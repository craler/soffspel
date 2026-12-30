import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lanIp,tailscaleHost} from '../shared/addresses.mjs'

const ip='100.74.1.4'
const network=(address=ip)=>({utun3:[{address,family:'IPv4',internal:false}]})
const status={
  BackendState:'Running',
  Self:{Online:true,TailscaleIPs:['fd00::1',ip],DNSName:'Spel.Exempel.test.'},
  CurrentTailnet:{MagicDNSEnabled:true}
}

test('Wifi prioriterar en0 och tar aldrig en Tailscale-adress',()=>{
  assert.equal(lanIp(network()),undefined)
  const wifi={...network(),en1:[{address:'172.31.0.2',family:'IPv4'}]}
  assert.equal(lanIp(wifi),'172.31.0.2')
  wifi.en0=[{address:'192.168.10.3',family:'IPv4'}]
  assert.equal(lanIp(wifi),'192.168.10.3')
})

test('Tailscale kräver en aktiv egen adress som också finns på datorn',()=>{
  for(const invalid of [null,{},[],{...status,BackendState:'Stopped'},{...status,Self:null},
    {...status,Self:{...status.Self,Online:false}},{...status,Self:{TailscaleIPs:ip}}]){
    assert.equal(tailscaleHost(invalid,network()),undefined)
  }
  assert.equal(tailscaleHost(status,network('100.74.1.5')),undefined)
  assert.equal(tailscaleHost({...status,Self:{},Peer:[status.Self]},network()),undefined)
  assert.equal(tailscaleHost(status,{}),undefined)
})

test('Bara giltiga IPv4-adresser i 100.64.0.0/10 används',()=>{
  for(const address of ['100.64.0.1','100.127.255.254','100.63.255.254','100.128.0.1',
    '0.0.0.0','192.168.1.3','127.0.0.1','fd00::1','100.91.1.300',null]){
    const data={...status,Self:{TailscaleIPs:[address]}}
    const valid=['100.64.0.1','100.127.255.254'].includes(address)
    assert.equal(tailscaleHost(data,network(address))?.ip,valid?address:undefined)
  }
})

test('MagicDNS godtar eget fullständigt och kort namn bara när funktionen är på',()=>{
  assert.deepEqual(tailscaleHost(status,network()),{ip,names:['spel.exempel.test','spel']})
  for(const CurrentTailnet of [undefined,{}, {MagicDNSEnabled:false}]){
    assert.deepEqual(tailscaleHost({...status,CurrentTailnet},network()),{ip,names:[]})
  }
  for(const DNSName of [null,'','spel/a.test','*.test','-spel.test','spel..test','spel.test:80']){
    const data={...status,Self:{...status.Self,DNSName}}
    assert.deepEqual(tailscaleHost(data,network()),{ip,names:[]})
  }
})
