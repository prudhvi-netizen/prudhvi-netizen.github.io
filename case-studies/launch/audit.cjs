const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path')
const sha=x=>crypto.createHash('sha256').update(x).digest('hex')
const raw=fs.readFileSync(process.argv[2]),bytes=fs.readFileSync(path.join(__dirname,'../meaning/meaning.bin'))
if(sha(raw)!=='3bd88b9e7fa656f83ba89d9bd12ff39807a246a070e7a75e080e6537d6521aa0')throw Error('Check dataset version')
const db=JSON.parse(raw),predict=require('../meaning/model.js')(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
const rows=db.test.concat(db.oos_test).map(([q,target])=>({...predict(q),target}))
const protectedTopics=['calendar_update','make_call','text']
const rules=[['Default',.68],['Wording filter',.68],['Wider gap',.75],['Action review',.68]]
const stats=rules.map(([name,gap],i)=>{
 const groups=[0,1].map(oos=>{
  const group=rows.filter(x=>Number(x.target==='oos')===oos)
  const accepted=group.filter(x=>x.margin>=gap&&!(i===1&&x.veto)&&!(i===3&&protectedTopics.includes(x.candidate)))
  const wrong=accepted.filter(x=>x.target!==x.candidate)
  const action=wrong.filter(x=>protectedTopics.includes(x.candidate))
  const errors={}
  for(const x of wrong){const key=x.target+' → '+x.candidate;errors[key]=(errors[key]||0)+1}
  return {n:group.length,reviews:group.length-accepted.length,wrong:wrong.length,action:action.length,errors:Object.entries(errors).sort((a,b)=>b[1]-a[1]).slice(0,5)}
 })
 return {name,groups}
})
console.log('const snapshot = '+JSON.stringify({dataset:sha(raw),model:sha(bytes),protectedTopics,stats},null,2)+'\nif(typeof module!=="undefined")module.exports=snapshot')
