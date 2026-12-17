const solve=require('./engine'),assert=require('node:assert/strict')
let n=0
for(let fee=0;fee<=80;fee+=10)for(let radius of [0,5,10,20])for(let qty=1;qty<=30;qty++){
 const offers=[['A',6,13,5,fee],['B',11,9,10,28],['C',10,14,15,2]]
 let best=Infinity,max=-1
 for(let a=0;a<=(radius>=5?6:0);a++)for(let b=0;b<=(radius>=10?11:0);b++)for(let c=0;c<=(radius>=15?10:0);c++){
  let q=a+b+c
  if(q>qty)continue
  let cost=a*13+b*9+c*14+(a?fee:0)+(b?28:0)+(c?2:0)
  if(q>max||q===max&&cost<best){max=q;best=cost}
 }
 let r=solve(offers,qty,radius)
 assert.deepEqual([r.available,r.cost],[max,best]);n++
}
console.log(n,'exhaustive comparisons passed')
