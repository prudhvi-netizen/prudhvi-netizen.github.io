const assert=require('node:assert/strict')
const {record,summarize,trails,validLog}=require('./pilot')
const {graph,impact}=require('../case-studies/release-atlas/trace/trace')
const id='a'.repeat(32)
const a=record(null,100,'changed',true,id)
const b=record(a,107,'missed',true)
assert.throws(()=>record(null,100,'changed',false,id))
assert.throws(()=>record(a,100,'confirmed',true))
assert.throws(()=>validLog({...a,path:'private'},100))
assert.throws(()=>validLog(b,106))
assert.throws(()=>summarize([a,record(null,100,'confirmed',true,id)],110))
assert.equal(summarize([b],107).eligible,0)
assert.deepEqual(summarize([b,a,b],108),{profiles:1,eligible:1,returned:1,misses:1,changed:1})
assert.equal(summarize([record(a,108,'confirmed',true)],110).returned,0)
let full=null
for(let i=0;i<90;i++)full=record(full,i,'confirmed',true,id)
assert.throws(()=>record(full,90,'unclear',true,id))
const files=new Map([['a.ts',"import './b'"],['b.ts',"import './a'"],['c.test.ts',"import './b'"],['d.test.ts',"import './a';import './b'"]])
assert.deepEqual(trails(impact(graph(files),'a.ts')),[['a.ts','d.test.ts'],['a.ts','b.ts','c.test.ts']])
console.log('Pilot checks passed')
const {optimize}=require('./resilience')
const make=masks=>masks.map((m,i)=>({test:String(i),paths:[1,2,4].map(b=>m&b?['a','b']:null)}))
const demo=optimize(make([3,3,5]),3,3)
assert.deepEqual([demo.baseline.reach,demo.baseline.worst,demo.best.reach,demo.best.worst],[3,2,3,2])
assert.throws(()=>optimize(make(Array(25).fill(1)),3,3))
let checked=0
for(let seed=0;seed<512;seed++){
 const sets=[seed&7,(seed>>3)&7,(seed>>6)&7]
 const reach=ms=>[1,2,4].filter(bit=>ms.some(m=>m&bit)).length
 for(let k=1;k<=3;k++){
  const {best,baseline}=optimize(make(sets),3,k)
  let expected=0,wide=0
  for(let bits=1;bits<8;bits++){
   const chosen=sets.filter((_,i)=>bits&(1<<i))
   if(chosen.length>k)continue
   wide=Math.max(wide,reach(chosen))
   expected=Math.max(expected,Math.min(...chosen.map((_,j)=>reach(chosen.filter((_,i)=>i!==j)))))
  }
  assert.equal(best.worst,expected)
  assert.equal(baseline.reach,wide)
  checked++
 }
}
console.log(checked,'independent plan comparisons passed')
const start=optimize(make([3,3,1]).map(r=>({...r,paths:r.paths.slice(0,2)})),2,2)
assert.deepEqual([start.baseline.worst,start.best.worst],[0,2])
const {faultRuns,measured,readCases}=require('./evidence')
const charge='tests/charge.test.ts',retry='tests/retry.test.ts',quote='tests/quote.spec.ts'
for(const extra of [false,true]){
 const runs=faultRuns(extra)
 assert.deepEqual(runs[0].failures,[])
 assert.equal(measured(runs,[charge]).caught,3)
 assert.equal(measured(runs,[charge,retry]).caught,4)
 assert.equal(measured(runs,[charge,retry,quote]).caught,extra?6:5)
 assert.equal(measured(runs,[]).caught,0)
}
const matches=readCases([{file:'./'+charge,failed:true},{file:charge,failed:false},{file:retry,skipped:true},{file:quote.replace('/','\\'),failed:true},{file:'elsewhere/'+quote,failed:true},{file:null}], [charge,retry,quote])
assert.deepEqual(matches,{untested:[retry],failures:[charge,quote],skipped:1,unmatched:2,unknownFailures:1})
assert.throws(()=>readCases([],[]))
assert.throws(()=>readCases(Array(10001).fill({}),[]))
console.log('Checkout assertions, fault replay and CI case matching passed')
const {strategy,cases}=require('./strategy')
for(const [i,c] of cases.entries()){
 const result=strategy(faultRuns,optimize,c.cost)
 assert.deepEqual(result.plans.map(p=>p.count),[4,4,4])
 assert.equal(result.winners.length,1)
 assert.equal(result.winners[0],result.plans[i])
 assert.equal(result.planner,result.plans[0])
}
assert.deepEqual(strategy(faultRuns,optimize,cases[1].cost).plans.map(p=>p.cost),[3100,800,1400])
assert.equal(strategy(faultRuns,optimize,Array(6).fill(0)).winners.length,3)
assert.throws(()=>strategy(faultRuns,optimize,[1,1,1,1,-1,1]))
let rounds=0
for(let mask=0;mask<729;mask++)for(const extra of [false,true]){
 const w=Array.from({length:6},(_,i)=>Math.floor(mask/3**i)%3)
 const r=strategy(faultRuns,optimize,w,extra)
 const expected=[w[0]+w[5],w[4]+(extra?0:w[5]),w[2]+(extra?0:w[5])]
 assert.deepEqual(r.plans.map(p=>p.cost),expected)
 assert.equal(r.min,Math.min(...expected))
 assert.equal(r.full.cost,extra?0:w[5])
 rounds++
}
console.log(rounds,'checkout cost scenarios verified')
