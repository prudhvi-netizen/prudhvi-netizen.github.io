// Run inside challenger. Accept the same grouped input as evaluate.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {bankScore}=require('./engine'),{exceptions}=require('../counts')
const report=require('./report'),model=require('./weights.json')
const {groups}=JSON.parse(fs.readFileSync(0,'utf8'))
const audit={}
for(const [split,rows] of Object.entries(groups)){
 const buckets=model.labels.map(()=>({right:0,wrong:0,transfer:0,errors:{}}))
 for(const {text,category} of rows){
  const {label,score}=bankScore(model,text)
  if(score<report.threshold)continue
  const b=buckets[model.labels.indexOf(label)]
  if(category===label)b.right++
  else{
   b.wrong++
   if(exceptions.includes(category))b.transfer++
   b.errors[category]=(b.errors[category]||0)+1
  }
 }
 const ref=report[split].candidate
 for(const [key,count] of [['right',ref.ok],['wrong',ref.issued-ref.ok],['transfer',ref.exceptions]])
  assert.equal(buckets.reduce((s,b)=>s+b[key],0),count)
 audit[split]=buckets
}
fs.writeFileSync('audit.js','const audit='+JSON.stringify(audit)+'\nif(typeof module!=="undefined")module.exports=audit\n')
