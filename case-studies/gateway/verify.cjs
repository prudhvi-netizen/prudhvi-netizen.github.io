const {replay}=require('./replay')
const assert=require('node:assert/strict')
let n=0
for(const shared of [false,true])for(const outage of [0,1,34,75,100])for(const deadline of [100,250,500,800])for(const loss of [0,.5,5])for(let policy=0;policy<4;policy++){
  const r=replay({shared,outage,deadline,loss},policy)
  assert.equal(r.good+r.miss,2000)
  assert.equal(r.timeline.filter(t=>t.down).length,outage)
  assert.equal(r.timeline.reduce((a,t)=>a+t.miss,0),r.miss)
  assert.equal(r.timeline.reduce((a,t)=>a+t.calls,0),r.calls)
  assert(Math.abs(r.timeline.reduce((a,t)=>a+t.cost,0)/1000-r.bill)<1e-8)
  if(shared)assert(r.miss>=outage*20)
  if(!shared&&deadline===800&&policy>=2)assert.equal(r.miss,0)
  if(policy===0)assert.equal(r.calls,2000)
  n++
}
console.log(n,'configurations passed')
