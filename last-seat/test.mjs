import {DatabaseSync} from 'node:sqlite'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {readFileSync,mkdtempSync,rmSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import app from './worker/index.js'
const dir=isMainThread?mkdtempSync(process.cwd()+'/last-seat-'):workerData.dir
const db=new DatabaseSync(dir+'/db.sqlite')
db.exec('PRAGMA busy_timeout=10000; PRAGMA foreign_keys=ON;')
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...values){return {first:()=>stmt.get(...values),all:()=>({results:stmt.all(...values)}),run:()=>stmt.run(...values)}}}},batch(stmts){db.exec('BEGIN');try{stmts.forEach(s=>s.run());db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}
async function call(path,body){
 const r=await app.fetch(new Request('https://example.org/api/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}),{DB})
 return {status:r.status,...await r.json()}
}
if(!isMainThread){
 const {id,gate}=workerData
 const flag=new Int32Array(gate)
 const owner=crypto.randomUUID()
 parentPort.postMessage('ready')
 Atomics.wait(flag,0,0)
 const {status}=await call('book',{id,owner,slot:0})
 db.close();parentPort.postMessage({status,owner})
}else{
 try{
 db.exec('PRAGMA journal_mode=WAL;')
 db.exec(readFileSync('drizzle/'+readdirSync('drizzle').find(f=>f.endsWith('.sql')),'utf8'))
 const page=await (await app.fetch(new Request('https://example.org/'))).text()
 new Function(page.split('<script>')[1].split('</script>')[0])
 assert.equal((await call('create',{start:1,count:3,duration:30})).status,400)
 const {id}=await call('create',{start:Date.now()+3600000,count:3,duration:30})
 const gate=new SharedArrayBuffer(4),flag=new Int32Array(gate),total=20
 let ready=0
 const attempts=await Promise.all(Array.from({length:total},()=>new Promise((resolve,reject)=>{
 const w=new Worker(new URL(import.meta.url),{workerData:{id,dir,gate}})
 w.on('error',reject);w.on('message',m=>{
 if(m!=='ready')return resolve(m)
 if(++ready===total){Atomics.store(flag,0,1);Atomics.notify(flag,0)}
 })
 })))
 assert.equal(attempts.filter(a=>a.status===201).length,1)
 assert.equal(attempts.filter(a=>a.status===409).length,19)
 const owner=attempts.find(a=>a.status===201).owner,other=crypto.randomUUID()
 const claim={id,owner,slot:0}
 const listing=await call('list',claim)
 assert.deepEqual(listing.bookings,[{slot:0,mine:1}])
 assert.equal((await call('book',claim)).replayed,true)
 assert.equal((await call('book',{...claim,slot:1})).status,409)
 assert.equal((await call('book',{...claim,slot:10})).status,400)
 assert.equal((await call('cancel',{...claim,owner:other})).status,404)
 assert.equal((await call('cancel',claim)).status,200)
 assert.equal((await call('book',{...claim,owner:other})).status,201)
 db.exec('UPDATE sessions SET expires=0')
 assert.equal((await call('list',claim)).status,404)
 assert.equal((await call('create',{demo:true})).status,201)
 assert.equal(db.prepare('SELECT count(*) AS n FROM bookings').get().n,0)
 console.log('20 concurrent SQLite connections: 1 created, 19 conflicts, 1 row. Repeat, bounds, cancellation, rebooking and expiry checks passed.')
 }finally{db.close();rmSync(dir,{recursive:true,force:true})}
}
