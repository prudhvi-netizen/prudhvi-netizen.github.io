const decide=require('./model'),assert=require('node:assert/strict')
let count=0
for(let penalty of [1,5,20,40,70,150,500])for(let slots=0;slots<=5500;slots+=50)for(let limit of [0,10,12,16,50,90,120,563,1449]){
 const {options,best,extra}=decide({penalty,slots,limit})
 for(let o of options){
  assert.equal(o.correct+o.review+o.wrong,5500)
  if(o.review<=slots&&o.wrong<=limit)assert(best&&best.cost<=o.cost)
 }
 assert.equal(!best,extra>0)
 if(best)assert(best.wrong<=limit&&best.review<=slots)
 else assert(decide({penalty,slots:slots+extra,limit}).best)
 count++
}
console.log(count,'constraint combinations verified')
const params={slots:2500,limit:100,penalty:20}
const {best:p}=decide(params)
assert.deepEqual([p.gap,p.review,p.wrong,p.reviewSlack,p.errorSlack],[.75,2369,72,131,28])
assert.equal(decide({...params,slots:1600}).extra,619)
for(const change of [{limit:-1},{slots:NaN},{slots:1.1},{penalty:Infinity}])assert.throws(()=>decide({...params,...change}),RangeError)
for(const o of decide(params).options){
 const edge={...params,slots:o.review,limit:o.wrong}
 assert(decide(edge).best)
 if(o.review)assert.equal(decide({...edge,slots:o.review-1}).extra,1)
}
console.log('Verified boundary conditions, slack and invalid inputs')
