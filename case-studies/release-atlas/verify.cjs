const {inspect,paths,maps,suggest}=require('./engine'),{score,studies}=require('./models'),assert=require('node:assert/strict')
const gold=[[[-2.4,0],[6.6,0],[4.76,23]],[[100,0],[105,4],[55,1]],[[400,0],[313,5],[165,1]],[[320,0],[296,4],[140,1]],[[0,0],[180,3],[84,1]]]
let runs=0
for(const [i,[k,s]] of Object.entries(studies).entries()){
 const map=maps[k],list=[map[0][0]+'a',map[3][0]+'b'].join('\n')
 const pass=Object.fromEntries(map.map(r=>[r[3],'pass']))
 assert.equal(inspect(list,map,pass).verdict,'Ready for review')
 assert.equal(inspect(list+'\nother',map,pass).verdict,'Needs evidence')
 assert.equal(inspect(list,map,{}).gaps.length,3)
 assert.equal(inspect(list,map,{...pass,[map[1][3]]:'fail'}).verdict,'Hold release')
 for(let p=0;p<3;p++){
 const a=score(s,s.range[2],p)
 assert.deepEqual([a.total,a.harm],gold[i][p])
 for(let x=s.range[0];x<=s.range[1];x++){
 const r=score(s,x,p);assert(Number.isFinite(r.total)&&r.harm>=0)
 if(k==='chargebee'){assert.equal(r.harm+r.rows.reduce((a,b)=>a+b[2],0),100);if(p===2)assert(r.rows.reduce((a,b)=>a+b[3],0)<=10.00001)}
 else assert(r.total>=0)
 runs++
 }
}
}
assert.deepEqual(paths('--- a/old\n+++ b/new\n@@\n+foo'),['old','new'])
assert.throws(()=>inspect('',maps.postman,{}))
assert.throws(()=>inspect('a',maps.postman,{a:'ok'}))
console.log(runs,'policy configurations checked')
const cases=[['chargebee','billing/credit_warning.ts','Warn before cap'],['chargebee','queue/replay.ts','Retry a job'],['nanonets','invoice/sum_check.py','Match totals'],['nanonets','vendor/x.py',null],['postman','alerts/login.py','Page on login'],['postman','lib/helpers.ts',null],['browserstack','new/banner.py','Hide banner noise'],['browserstack','checkout/selector.ts','Locate pay button'],['sarvam','v2/day_match.ts','Confirm dates'],['sarvam','audio/quantity.py','Book seats']]
let right=0,shown=0
for(const [k,f,want] of cases){
 const got=suggest(f,maps[k])?.row[2]??null
 if(got)shown++
 if(got&&got===want)right++
 console.log(f,want,got)
}
console.log({right,shown,known:cases.filter(r=>r[2]).length})
