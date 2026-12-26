import { DatabaseSync } from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {coop} from '../lib/coop.ts'

const raw=new DatabaseSync(':memory:')
raw.exec(readFileSync('drizzle/0000_gigantic_cable.sql','utf8'))
raw.exec(readFileSync('drizzle/0001_reflective_nighthawk.sql','utf8'))
const db={prepare: query=>({bind(...args){
 const stmt=raw.prepare(query)
 return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}
}})}
const request=(buf,now)=>coop(new Request('http://127.0.0.1/api/coop',{method:'POST',
 headers:{'content-type':'application/json'},body:buf}),db,now)
let t=Date.now()
const call=async (action, data={},status=200)=>{
 const res=await request(JSON.stringify({v:1,action,...data}),t)
 assert.equal(res.status,status,action)
 return res.json()
}
const h=await call('create')
assert.match(h.code,/^[1-9][0-9]{7}$/)
const {code}=h
const invite=()=>call('join',{code})
const g=await invite()
assert.notEqual(h.key,g.key)
await call('join',{code},409)
const pose=[-1.6,0,9.3,1.4,false]
await call('host',{...h,seq:1,pose,shop:{cash:2}},400)
await call('guest',{...g,seq:1,pose,free:true,stock:[],ops:[[1,"abc"]]},400)
const a=await call('host',{...h,seq:1,pose})
assert.deepEqual(a.peer,{})
const ops=[[1,"buy",9],[2,"second"]]
const b=await call('guest',{...g,seq:1,pose,ops,free:true,stock:[]})
assert.deepEqual(b.pose,pose)
assert.ok(!JSON.stringify(b).includes(h.key))
assert.deepEqual((await call('host',{...h,seq:2,pose})).peer.ops,ops)
await call('host',{code,key:g.key,seq:3,pose},410)
await call('host',{...h,seq:1,pose},410)
await call('leave',g)
const g2=await invite()
assert.equal(g2.epoch,2)
assert.deepEqual((await call('host',{...h,seq:3,pose})).peer,{})
await call('guest',{...g,seq:2,pose,ops,free:true,stock:[]},410)
t+=33000
assert.equal((await invite()).epoch,3)
t+=92000
await call('join',{code},409)
await call('host',{...h,seq:4,pose},410)
const h2=await call('create')
await call('leave',h2)
assert.equal(raw.prepare("SELECT count(*) AS n FROM rooms").get().n,0)
console.log("PASS room membership, packets, order, expiry, replacement, cleanup")
if(process.argv.includes('--serve')){
 createServer(async(req,res)=>{
  if(req.url!='/api/coop'){res.writeHead(404).end();return}
  let buf=''
  for await (const chunk of req)buf+=chunk
  const result=await request(buf)
  if(result.status!==200)console.error(result.status, JSON.parse(buf).action)
  res.writeHead(result.status,{'content-type':'application/json'})
  res.end(await result.text())
 }).listen(17861,'127.0.0.1',()=>console.log("READY"))
}
