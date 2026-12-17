'use strict'
const cases=[
 {name:'Payments outage',cost:[100,400,900,1200,3000,500]},
 {name:'Price guarantee',cost:[2600,400,900,1200,300,500]},
 {name:'Quote and retry migration',cost:[2000,400,100,1200,1800,500]}
]
const labels=['Charge','Retry','Quote']
const paths=['tests/charge.test.ts','tests/retry.test.ts','tests/quote.spec.ts']
const pairs=[[0,1],[0,2],[1,2]]
function strategy(run,solver,weights,extra=false){
 if(!Array.isArray(weights)||weights.length!==6||weights.some(x=>!Number.isInteger(x)||x<0||x>100000))throw RangeError('Use six whole dollar amounts from 0 to 100,000.')
 const runs=run(extra).slice(1)
 const rows=paths.map((test,i)=>({test,paths:[['core/price.ts',test],i===2?null:['api/charge.ts',test]]}))
 const picked=solver(rows,2,2).best.rows.map(r=>r.test)
 function measure(ids){
  const misses=runs.map((r,i)=>({name:r.name,cost:weights[i],caught:ids.some(j=>r.failures.includes(paths[j]))})).filter(x=>!x.caught)
  return {ids,name:ids.map(i=>labels[i]).join(' + '),misses,count:runs.length-misses.length,cost:misses.reduce((a,b)=>a+b.cost,0)}
 }
 const plans=pairs.map(measure)
 const min=Math.min(...plans.map(p=>p.cost))
 return {plans,min,planner:plans.find(p=>p.ids.every(i=>picked.includes(paths[i]))),winners:plans.filter(p=>p.cost===min),full:measure([0,1,2]),runs}
}
if(typeof module!=='undefined')module.exports={strategy,cases,pairs}
