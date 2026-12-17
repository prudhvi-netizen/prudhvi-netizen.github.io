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
