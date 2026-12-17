const {stress,score,exportGrid}=require('./risk')
const assert=require('node:assert/strict')
const {replay}=require(process.argv[2]||'../planning.js')
const r=stress({volume:1000,spread:30,staff:6,minutes:6,share:2,f:41.67})
assert.equal(r.length,1890)
assert.equal(exportGrid(r).split('\r\n').length,1891)
for(const x of r){
 const q=staff=>replay({...x,share:x.share,staff,shift:x.schedule==='Midday'},{f:x.false_positive_rate,r:1}).q
 assert(q(x.minimum_staff)<=1e-6)
 if(x.minimum_staff>3)assert(q(x.minimum_staff-1)>1e-6)
 assert.equal(q(6),x.end_queue)
}
for(const name of ['Flat','Midday']){
 const g=r.filter(x=>x.schedule===name)
 console.log(name,score(g,90))
 for(let t=50;t<=100;t++){
  const seats=score(g,t).minimum
  const clear=k=>g.filter(x=>x.minimum_staff<=k).length*100>=g.length*t
  assert(clear(seats)&&!clear(seats-1))
 }
}
