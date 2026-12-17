'use strict'
// Rows are downstream tests. Each column is a changed file or null when no path exists.
function scorePlan(rows,n){
 const hits=Array(n).fill(0)
 for(const row of rows)row.paths.forEach((p,i)=>{if(p)hits[i]++})
 const lost=rows.map(r=>r.paths.flatMap((p,i)=>p&&hits[i]===1?[i]:[]))
 const reach=hits.filter(Boolean).length
 const worst=reach-Math.max(0,...lost.map(x=>x.length))
 return {reach,worst,hits,lost,rows,double:hits.filter(v=>v>=2).length}
}
function optimize(rows,n,budget){
 if(!Number.isInteger(budget)||budget<1||budget>4||!Number.isInteger(n)||n<1||n>6||rows.length>24)throw Error('Choose 1–6 files with at most 24 linked tests and a budget of 1–4.')
 const candidates=rows.slice().sort((a,b)=>a.test<b.test?-1:a.test>b.test?1:0)
 let count=0,best,baseline
 function better(a,b,robust){
  if(!b)return true
  const keys=robust?['worst','reach','double']:['reach']
  for(const key of keys)if(a[key]!==b[key])return a[key]>b[key]
  return a.rows.length<b.rows.length
 }
 function visit(start,picked){
  const s=scorePlan(picked,n)
  count++
  if(better(s,best,true))best=s
  if(better(s,baseline,false))baseline=s
  if(picked.length===budget)return
  for(let j=start;j<candidates.length;j++)visit(j+1,picked.concat(candidates[j]))
 }
 visit(0,[])
 return {best,baseline,count}
}
if(typeof module!=='undefined')module.exports={scorePlan,optimize}
