'use strict'
const outcomes=['changed','confirmed','missed','unclear']
function validLog(log,day){
 if(!log||typeof log!=='object'||Object.keys(log).sort().join()!=='days,id,v'||log.v!==1||typeof log.id!=='string'||!/^([a-f0-9]{32})$/.test(log.id)||!Array.isArray(log.days)||!log.days.length||log.days.length>90)throw Error('Invalid report')
 let last=-1
 for(const row of log.days){
  if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<=last||row[0]>day||!outcomes.includes(row[1]))throw Error('Invalid review')
  last=row[0]
 }
 return log
}
function record(log,day,vote,local,id){
 if(!local)throw Error('Sample excluded')
 const days=log?validLog(log,day).days:[]
 if(days.at(-1)?.[0]===day)throw Error('Already counted today')
 return validLog({v:1,id:log?.id||id,days:[...days,[day,vote]]},day)
}
function summarize(logs,day){
 const profiles=new Map()
 for(const log of logs){
  validLog(log,day)
  const old=profiles.get(log.id)
  if(old){
   const n=Math.min(old.length,log.days.length)
   if(JSON.stringify(old.slice(0,n))!==JSON.stringify(log.days.slice(0,n)))throw Error('Conflicting reports for one profile')
   if(old.length>=log.days.length)continue
  }
  profiles.set(log.id,log.days)
 }
 let eligible=0,returned=0,misses=0,changed=0
 for(const rows of profiles.values()){
  const first=rows[0][0]
  if(day>first+7){eligible++;if(rows.some(([d])=>d>first&&d<=first+7))returned++}
  if(rows.some(([,v])=>v==='missed'))misses++
  if(rows[0][1]==='changed')changed++
 }
 return {profiles:profiles.size,eligible,returned,misses,changed}
}
function trails(report){
 const prev=new Map()
 for(const [a,b] of report.edges)if(!prev.has(b)&&b!==report.start)prev.set(b,a)
 return report.files.filter(f=>f.test&&f.hops>0).map(({path,hops})=>{
  const chain=[path]
  for(let i=0;i<hops;i++)chain.unshift(prev.get(chain[0]))
  if(chain[0]!==report.start)throw Error('Broken path')
  return chain
 })
}
if(typeof module!=='undefined')module.exports={record,summarize,trails,validLog}
