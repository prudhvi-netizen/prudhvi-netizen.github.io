'use strict'
function project(stats,unknown,capacity,limit,weight){
 if(![unknown,capacity,limit,weight].every(Number.isInteger)||unknown<0||unknown>5500||capacity<0||limit<0||weight<1)throw RangeError('Invalid constraints')
 const policies=stats.map(({name,groups})=>{
  function total(k){return (5500-unknown)*groups[0][k]/groups[0].n+unknown*groups[1][k]/groups[1].n}
  const reviews=total('reviews'),wrong=total('wrong'),action=total('action')
  const reasons=[]
  if(reviews>capacity+1e-8)reasons.push('Staffing')
  if(action>limit+1e-8)reasons.push('Action risk')
  return {name,reviews,wrong,action,cost:reviews+10*(wrong-action)+weight*action,reasons}
 })
 const pick=policies.filter(p=>!p.reasons.length).sort((a,b)=>a.cost-b.cost||a.wrong-b.wrong)[0]
 const needed=Math.ceil(Math.min(...policies.filter(p=>p.action<=limit+1e-8).map(p=>p.reviews))-1e-8)
 return {policies,pick,needed}
}
if(typeof module!=='undefined')module.exports=project
