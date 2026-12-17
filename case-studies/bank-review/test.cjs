const assert=require('node:assert/strict'),fs=require('node:fs')
const data=require('./counts'),{summary,economics}=require('./metrics')
const bytes=fs.readFileSync('../meaning/meaning.bin')
assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),data.sha)
const classify=require('../meaning/model')(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
const blocked=classify('my pin is blocked'),ordinary=classify('how can I change my pin')
assert.equal(blocked.candidate,'pin_change')
assert.equal(ordinary.candidate,'pin_change')
assert(blocked.margin>ordinary.margin&&ordinary.margin>=.68)
for(const clean of [false,true]){
 const result=[0,1,2,3].map(id=>summary(data,id,clean))
 for(const r of result){
  assert.equal(r.rows.length,77);assert.equal(r.n,clean?3073:3080)
  assert.equal(r.issued+r.review,r.n);assert(!r.pass)
  for(const row of r.rows){
   assert.equal(row.ok+row.wrong+row.review+row.leak,row.n)
   if(!clean)assert.equal(row.n,40)
   assert(row.eligible?row.leak===0:row.wrong+row.ok===0)
  }
 }
 assert.equal(result[0].precision,null)
 assert.deepEqual(result.map(x=>[x.ok,x.wrong,x.leak,x.exceptions]),clean?[[0,0,0,0],[55,6,295,42],[54,5,227,29],[55,0,98,16]]:[[0,0,0,0],[56,6,301,42],[55,5,233,29],[56,0,98,16]])
 assert(result[3].gates.every(x=>!x))
}
assert.equal(economics(summary(data,3),45,3).hours,-4.2)
console.log('External benchmark replay checks passed')
