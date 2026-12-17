const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {assess,examples}=require('./challenge')
const b=fs.readFileSync(path.join(__dirname,'../meaning/meaning.bin'))
const classify=require('../meaning/model')(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const policies=['Default','Wording','Wider gap','Action review','Both checks']
function run(data){
 const scored=data.map(x=>({...x,...classify(x.text)}))
 return policies.map((name,i)=>{
  const {correct,wrong,passed,review}=assess(scored,i)
  return {name,correct,wrong,passed,review}
 })
}
const probes=examples()
assert.equal(new Set(probes.map(x=>x.text)).size,160)
const stress=run(probes)
assert.deepEqual(stress.map(x=>[x.correct,x.wrong,x.passed,x.review]),[[20,0,60,80],[20,0,27,113],[19,0,50,91],[12,0,38,110],[12,0,16,132]])
console.error('Verified 160 probes across five policies')
if(process.argv[2]){
 const raw=fs.readFileSync(process.argv[2])
 assert.equal(require('node:crypto').createHash('sha256').update(raw).digest('hex'),require('./snapshot').dataset)
 const d=JSON.parse(raw)
 const prior=new Set(Object.values(d).flat().map(([q])=>q.toLowerCase().replace(/[^a-z0-9]/g,'')))
 console.error('Normalized matches',probes.filter(x=>prior.has(x.text.toLowerCase().replace(/[^a-z0-9]/g,''))).map(x=>x.text))
 const splits={}
 for(const k of ['test','val']){
 const data=d[k].concat(d['oos_'+k]).map(([text,topic])=>({text,topic}))
 splits[k]=run(data)
 }
 console.log('const splits='+JSON.stringify(splits,null,2))
}
