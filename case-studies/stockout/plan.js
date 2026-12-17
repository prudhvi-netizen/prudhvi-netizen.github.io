// Lost demand expires each week. Emergency units go straight to the customer.
function plan({stock,budget,target,weeks}){
 const demand=weeks.reduce((a,[d])=>a+d,0)
 if(!demand)throw Error('Enter demand in at least one week.')
 const supply=weeks.reduce((a,[,r])=>a+r,stock)
 const gaps=weeks.map(([d,r])=>{
   const loss=Math.max(0,d-stock-r)
   stock+=r-d+loss
   return loss
 })
 const missed=gaps.reduce((a,b)=>a+b)
 const needed=Math.max(0,Math.ceil(target*demand/100)-(demand-missed))
 // For each achievable unit count keep the cheapest schedule.
 let costs=[{cost:0,orders:[]}]
 weeks.forEach(([,,price],i)=>{
   const next=[]
   costs.forEach(({cost,orders},j)=>{
     for(let q=0;q<=gaps[i];q++){
       const c=cost+(q?40+q*price:0)
       if(!next[j+q]||c<next[j+q].cost)next[j+q]={cost:c,orders:[...orders,q]}
     }
   })
   costs=next
 })
 let units=needed
 while(costs[units].cost>budget) units--
 return {demand,supply,gaps,missed,needed,units,minimum:costs[needed].cost,stock,...costs[units]}
}
if(typeof module!=='undefined')module.exports=plan
