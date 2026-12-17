const assert=require('node:assert/strict'),{schedule,summarize,validate,markets,allowed,target}=require('./study')
for(const market of Object.keys(markets)){
 const counts=Array(4).fill(0)
 const sessions=[]
 for(let seed=0;seed<8;seed++){
  const plan=schedule(seed)
  assert.equal(new Set(plan.map(r=>r.id)).size,4)
  assert.equal(new Set(plan.map(r=>r.diff+'-'+allowed[r.id])).size,4)
  plan.forEach(x=>counts[x.id]+=Number(x.diff))
  sessions.push({market,v:1,token:String(seed).repeat(32),seed,signal:'none',answers:plan.map(r=>({ms:1000,accept:allowed[r.id]}))})
  for(let bits=0;bits<16;bits++){
   const log={...sessions.at(-1),answers:plan.map((r,i)=>({ms:1000,accept:Boolean(bits&(1<<i))}))}
   const s=summarize([log,log],market)
   assert.equal(s.n,1)
   assert.equal(s.arms.reduce((a,b)=>a+b.reject+b.miss,0),validate(log).filter(r=>!r.correct).length)
   assert.equal(s.arms[0].median,1)
  }
 }
 assert.deepEqual(counts,[4,4,4,4])
 assert.equal(summarize(sessions,market).arms[1].miss,0)
 assert.throws(()=>validate({...sessions[0],name:'x'}))
 assert.throws(()=>summarize([sessions[0],{...sessions[0],signal:'route'}],market))
 assert.throws(()=>summarize(sessions,'wrong'))
}
assert.equal(target(1200,30,60,2),44)
assert.equal(target(1201,30,60,2),45)
assert.throws(()=>target(0,0,0,0))
console.log('Verified 256 answer patterns across two markets, duplicate handling and break-even logic')
const {stress}=require('./study')
for(const market of Object.keys(markets)){
 const inputs=stress(market),r=summarize(inputs,market)
 assert.deepEqual(r.arms.map(a=>a.miss),[12,8])
 assert.deepEqual(r.balanced,[.375,.625])
 assert.equal(r.reversal,true)
 assert.equal(summarize([inputs[0]],market).balanced,null)
 assert.deepEqual(summarize(inputs.concat(inputs),market),r)
}
const {initial,step,events}=require('./consent')
let tested=0
function enumerate(s,depth){
 if(!depth)return
 for(const event of events){
  const next=step(s,event)
  assert(next.sent===null||next.sent===next.approved)
  if(s.sent!==null)assert.equal(s.sent,next.sent)
  if(s.state==='pending'&&event!=='check')assert.equal(next.state,'pending')
  if(s.state==='done')assert.equal(next.state,'done')
  tested++;enumerate(next,depth-1)
 }
}
enumerate(initial(),6)
const replay=(list,guard)=>list.reduce((s,e)=>step(s,e,guard),initial())
const edit=['approve','change','submit']
assert.equal(replay(edit,false).sent,2)
assert.equal(replay(edit,true).sent,null)
assert.equal(replay([...edit,'approve','submit'],true).sent,2)
assert.equal(replay(['approve','withdraw','submit'],true).sent,null)
assert.equal(replay(['approve','timeout','retry','check'],true).state,'done')
console.log(tested,'simulated event sequences verified through six steps')
