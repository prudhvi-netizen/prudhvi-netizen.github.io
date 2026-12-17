const fs=require('node:fs'),assert=require('node:assert/strict')
const b=fs.readFileSync('../meaning/meaning.bin')
const sha=require('node:crypto').createHash('sha256').update(b).digest('hex')
assert.equal(sha,'bbf206d26d0445d027e07e5a73dfc42a38299efce62775f1eb6af250f97087f7')
const predict=require('../meaning/model.js')(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const destinations={change_pin:'pin_change',exchange_rate:'exchange_rate',declined_card_payment:'card_declined'}
const exceptions=['cancel_transfer','pending_transfer','failed_transfer','declined_transfer','transfer_not_received_by_recipient','beneficiary_not_allowed']
const inputs=JSON.parse(fs.readFileSync(0,'utf8'))
assert.equal(inputs.length,3080)
const rows=inputs.map(({text,match,category})=>({category,match,...predict(text)}))
const labels=[...new Set(rows.map(x=>x.category))].sort()
assert.equal(labels.length,77)
for(const label of labels)assert.equal(rows.filter(x=>x.category===label).length,40)
for(const label of [...Object.keys(destinations),...exceptions])assert(labels.includes(label))
function analyze(list,policy){
 const counts={}
 for(const r of list){
  const target=destinations[r.category]
  const accept=policy!==0&&r.margin>=(policy===2 ? .75 : .68)&&(policy!==3||Object.values(destinations).includes(r.candidate))
  const c=counts[r.category]??={n:0,ok:0,wrong:0,leak:0,review:0}
  c.n++
  c[!accept?'review':!target?'leak':target===r.candidate?'ok':'wrong']++
 }
 return counts
}
const result={destinations,exceptions,sha,overlaps:rows.filter(r=>r.match).length}
for(const [key,list] of [['all',rows],['clean',rows.filter(r=>!r.match)]]){
 const counts=[0,1,2,3].map(i=>analyze(list,i))
 if(key==='all'||result.overlaps)result[key]=counts
}
console.log('const auditData='+JSON.stringify(result)+'\nif(typeof module!=="undefined")module.exports=auditData')
