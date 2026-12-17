const assert=require('node:assert/strict'),plan=require('./plan')
const p=plan({stock:30,budget:300,target:95,weeks:[[80,0,6],[80,40,2],[60,170,8],[80,60,3]]})
assert.deepEqual([p.units,p.cost,p.minimum,p.orders],[63,298,370,[23,40,0,0]])
assert.throws(()=>plan({stock:0,budget:0,target:95,weeks:[[0,0,1]]}))
let seed=812
function rand(n){seed=seed*16807%2147483647;return seed%n}
for(let j=0;j<1000;j++){
 const weeks=Array.from({length:4},()=>[rand(5)+1,rand(4),1+rand(12)])
 const budget=rand(220),target=rand(100)+1,stock=rand(6)
 const r=plan({stock,budget,target,weeks})
 let min=Infinity,units=-1,cost=Infinity
 function visit(i,spent,rescued){
  if(i===4){
   if(rescued>=r.needed)min=Math.min(min,spent)
   if(spent<=budget&&rescued<=r.needed&&(rescued>units||rescued===units&&spent<cost)){units=rescued;cost=spent}
   return
  }
  for(let q=0;q<=r.gaps[i];q++)visit(i+1,spent+(q?40+q*weeks[i][2]:0),rescued+q)
 }
 visit(0,0,0)
 assert.equal(r.supply+r.missed,r.demand+r.stock)
 assert.deepEqual([r.minimum,r.units,r.cost],[min,units,cost])
}
console.log('1,000 schedules matched exhaustive enumeration. Default and zero-demand checks passed.')
