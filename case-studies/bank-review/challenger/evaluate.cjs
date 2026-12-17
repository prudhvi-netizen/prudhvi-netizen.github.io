const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {bankScore,measure,choose}=require('./engine')
const {destinations,exceptions}=require('../counts')
const names=Object.fromEntries(Object.entries(destinations).map(([k,v])=>[v,k]))
const b=fs.readFileSync('../../meaning/meaning.bin'),base=require('../../meaning/model')(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const bytes=fs.readFileSync('weights.json'),model=JSON.parse(bytes)
const {fit,excluded,groups}=JSON.parse(fs.readFileSync(0,'utf8'))
let maxDifference=0
function score(rows){
 return rows.map(({category,text,check})=>{
  const m=bankScore(model,text),p=base(text)
  maxDifference=Math.max(maxDifference,...m.scores.map((v,i)=>Math.abs(v-check[i])))
  return {category,score:m.score,label:m.label,eligible:!!destinations[category],exception:exceptions.includes(category),base:p.margin>=.68?names[p.candidate]:null}
 })
}
const select=score(groups.select),selection=choose(select)
const summary={fit,excluded,sha:crypto.createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,...selection}
for(const key of ['select','holdout','public']){
 const rows=key==='select'?select:score(groups[key])
 summary[key]={base:measure(rows,null,true),candidate:measure(rows,selection.threshold)}
}
assert(maxDifference<.0001)
summary.maxDifference=maxDifference
fs.writeFileSync('report.js','const report='+JSON.stringify(summary)+'\nif(typeof module!=="undefined")module.exports=report\n')
