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
const {stats,model}=require('./snapshot'),project=require('./shift')
assert.equal(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(require('node:path').join(__dirname,'../meaning/meaning.bin'))).digest('hex'),model)
const fixture=project(stats,1000,2500,10,35)
assert.deepEqual(fixture.policies.map(x=>[x.reviews,x.wrong,x.action]),[[2219,90,16],[2425,89,16],[2369,72,14],[2305,74,0]])
assert.equal(fixture.pick.name,'Action review')
assert.equal(project(stats,2000,2500,10,35).needed,2967)
assert.equal(project(stats,1000,2500,20,2).pick.name,'Wider gap')
let scenarios=0
for(let u=0;u<=5500;u+=50)for(let c=0;c<=5500;c+=250)for(const l of [0,10,20,65])for(const w of [1,35,100]){
 const {pick,needed,policies}=project(stats,u,c,l,w)
 assert.equal(!!pick,needed<=c)
 for(const p of policies){
  assert(p.action<=p.wrong&&p.reviews+p.wrong<=5500.000001)
  if(!p.reasons.length)assert(pick.cost<=p.cost)
 }
 scenarios++
}
console.log(scenarios,'mix and staffing scenarios verified')

require('./replay-check.cjs')
