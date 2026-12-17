'use strict'
// 0 = human, 1 = direct suggestion, 2 = ask before suggesting.
function policies(buckets,eligible,retain=100,catchRate=100){
 return Array.from({length:27},(_,code)=>{
  const choices=buckets.map((_,i)=>Math.floor(code/3**i)%3)
  let right=0,wrong=0,transfers=0,asks=0,unchecked=0
  buckets.forEach((b,i)=>{
   const action=choices[i]
   if(!action)return
   if(action===2)asks+=b.right+b.wrong
   else unchecked+=b.transfer
   right+=b.right*(action===2?retain:100)
   wrong+=b.wrong*(action===2?100-catchRate:100)
   transfers+=b.transfer*(action===2?100-catchRate:100)
  })
  const precision=right+wrong?right/(right+wrong):null,recovery=right/(eligible*100)
  const meets=right>0&&right>=19*wrong&&right>=50*eligible&&transfers===0
  return {code,choices,right:right/100,wrong:wrong/100,asks,unchecked,transfers:transfers/100,precision,recovery,meets}
 }).sort((a,b)=>Number(b.meets)-Number(a.meets)||a.asks-b.asks||b.right-a.right||a.wrong-b.wrong||a.code-b.code)
}
if(typeof module!=='undefined')module.exports=policies
