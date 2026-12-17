// Fixed scenario design. Preserve the original pilot's hourly queue assumptions.
const simulate=typeof module==='undefined'?replay:require(process.argv[2]||'../planning.js').replay
function axis(mid,span,n){
 return Array.from({length:2*n+1},(_,i)=>mid*(1+span*(i-n)/n))
}
function stress(p){
 const rows=[]
 for(const pattern of ['steady','peak','late'])
 for(const volume of axis(p.volume,p.spread/100,4))
 for(const minutes of axis(p.minutes,.25,3))
 for(const f of axis(p.f/100,.2,2)){
  const demand=volume*((1-p.share/100)*f+p.share/100)
  for(const shift of [false,true]){
   const test=staff=>simulate({pattern,volume,minutes,shift,staff,share:p.share/100,
    unit:0,price:0,fixed:0,days:1,manual:0,agent:0},{r:1,f})
   const base=test(p.staff)
   // For staff >=3 the hourly adjustment is fixed, so clearance is monotone.
   let lo=3,hi=Math.max(3,Math.ceil(demand*minutes/60)+2)
   while(lo<hi){
    const mid=Math.floor((lo+hi)/2)
    if(test(mid).q>1e-6)lo=mid+1
    else hi=mid
   }
   rows.push({pattern,volume,minutes,false_positive_rate:f,share:p.share/100,
    staff:p.staff,schedule:shift?'Midday':'Flat',escalations:demand,
    peak_queue:base.peak,end_queue:base.q,minimum_staff:lo})
  }
 }
 return rows
}
function score(rows,target){
 const sorted=rows.slice().sort((a,b)=>a.minimum_staff-b.minimum_staff)
 const failed=rows.filter(r=>r.end_queue>1e-6).length
 return {n:rows.length,failed,rate:100*failed/rows.length,
  minimum:sorted[Math.ceil(target*rows.length/100)-1].minimum_staff,
  worst:Math.max(...rows.map(r=>r.end_queue))}
}
function exportGrid(rows){
 const keys=Object.keys(rows[0])
 return [keys.join(','),...rows.map(row=>keys.map(k=>row[k]).join(','))].join('\r\n')
}
if(typeof module!=='undefined')module.exports={stress,score,exportGrid}
