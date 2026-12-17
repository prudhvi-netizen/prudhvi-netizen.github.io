function workload(rows,minutes,cutoff,policy){
 const jobs=rows.map(([id,form,age])=>({id,form,age,effort:[12,10,8,4,6,9][form]}))
 if(policy==='oldest')jobs.sort((a,b)=>b.age-a.age||a.id-b.id)
 if(policy==='quick')jobs.sort((a,b)=>a.effort-b.effort||b.age-a.age)
 if(policy==='priority')jobs.sort((a,b)=>Number(b.age>=cutoff)-Number(a.age>=cutoff)||a.effort-b.effort||b.age-a.age)
 let used=0,selected=[],remaining=[]
 for(const job of jobs){
   if(used+job.effort<=minutes){used+=job.effort;selected.push(job)}
   else remaining.push(job)
 }
 const overdue=remaining.filter(x=>x.age>=cutoff).length
 const maxAge=remaining.reduce((m,x)=>Math.max(x.age,m),0)
 return {selected,used,overdue,maxAge,remaining}
}
if(typeof module!=='undefined')module.exports=workload
