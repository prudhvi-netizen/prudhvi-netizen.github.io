const {openRows}=require('./data'),run=require('./engine'),assert=require('node:assert/strict')
assert.equal(openRows.length,730)
for(let h=0;h<=140;h+=2)for(let d of [30,60,90,120]){
 const stats=['quick','oldest','priority'].map(k=>run(openRows,60*h,d,k))
 for(const r of stats){assert(r.used<=h*60);assert.equal(new Set(r.selected.concat(r.remaining).map(x=>x.id)).size,730)}
 assert(stats[2].overdue<=Math.min(stats[0].overdue,stats[1].overdue))
}
for(let k of ['quick','oldest','priority']){let r=run(openRows,480,90,k);console.log(k,r.selected.length,r.overdue,r.maxAge)}
