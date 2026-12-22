import { DatabaseSync } from 'node:sqlite'
import { generateKeyPairSync, randomBytes, verify } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pass } from '../lib/pass.ts'
import { personalize } from '../lib/download.ts'

const raw = new DatabaseSync(':memory:')
raw.exec(readFileSync('drizzle/0000_gigantic_cable.sql','utf8'))
const db = { prepare(query) {
 const stmt=raw.prepare(query)
 return { bind(...args) {
  return { first: () => stmt.get(...args), run: () => ({meta:stmt.run(...args)}) }
 }}
}}
const {privateKey, publicKey} = generateKeyPairSync('rsa',{modulusLength:2048})
const secret=privateKey.export({format:'der',type:'pkcs8'}).toString('base64')
const request = payload => pass(new Request('https://localhost/api/pass',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(payload)}),db,secret)
const owner=randomBytes(32).toString('hex')
const device=randomBytes(32).toString('hex')
const {id}=await (await request({action:'issue',owner})).json()
assert.equal(id.length,32)
const command={action:'activate',owner,device,id}
assert.equal((await request({...command,owner:'0'.repeat(64)})).status,403)
assert.equal((await request({...command,device:'invalid'})).status,400)
const check=async (device)=> (await (await request({action:'verify',id,device})).json()).proof
assert.equal(await check(device),'')
const {proof}=await (await request(command)).json()
assert.ok(proof)
assert.ok(verify('sha256',Buffer.from('NG4|'+id+'|'+device),publicKey,Buffer.from(proof,'base64')))
assert.equal(await check(device),proof)
assert.equal((await (await request(command)).json()).proof,proof)
const other='f'.repeat(64)
assert.equal((await request({...command,device:other})).status,409)
assert.equal(await check(other),'')
assert.equal(await check(device),proof)
console.log('PASS issue, pending, browser ownership, activation, verification, repeat and second device blocked')
if(process.argv[2]) {
 const m=JSON.parse(readFileSync('public/files/index.json'))
 const pack=Buffer.concat(m.parts.map(p=>readFileSync('public/files/'+p.file)))
 const folder=process.argv[2]
 writeFileSync(folder+'/qa.zip',personalize(new Uint8Array(pack),m,id))
 writeFileSync(folder+'/qa.json',JSON.stringify({publicKey:publicKey.export({format:'pem',type:'spki'}),id,proof,device}))
}
