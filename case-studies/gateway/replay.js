const policies=['Direct','Retry twice','Fail over','Circuit breaker']
function replay({outage,deadline,loss,shared},policy){
  let seed=1701, streak=0, until=0, timeline=[], bill=0, good=0, calls=0
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const start=Math.floor((100-outage)/2)
  for(let i=0;i<2000;i++){
    const bucket=Math.floor(i/20),down=bucket>=start&&bucket<start+outage
    if(i%20===0)timeline.push({down,miss:0,calls:0,cost:0})
    const t=timeline[bucket]
    // Draw every potential outcome before making the policy decision.
    const candidates=[0,1,2,3,4].map(j=>{
      const [base,jitter,p,price]=j<3?[80,25,.15,.27]:j===3?[110,30,.1,.45]:[250,60,0,6]
      const ms=base+Math.round((rand()*2-1)*jitter)
      const ok=rand()>=p&&!(down&&(j<3||shared))
      return {ms,ok,price}
    })
    const route=policy===0?[0]:policy===1?[0,1,2]:policy===3&&i<until?[3,4]:[0,3,4]
    let elapsed=0, hit=false
    for(const j of route){
      if(j===1||j===2)elapsed+=j*50
      if(elapsed>=deadline)break
      const {ms,ok,price}=candidates[j]
      calls++; t.calls++; elapsed+=ms
      if(policy===3&&j===0){
        streak=ok?0:streak+1
        if(streak>=5){until=i+41;streak=0}
      }
      if(ok){
        bill+=price;t.cost+=price
        hit=elapsed<=deadline
        break
      }
    }
    if(hit)good++
    else t.miss++
  }
  return {name:policies[policy],calls,good,miss:2000-good,bill:bill/1000,total:bill/1000+(2000-good)*loss/100,timeline}
}
if(typeof module!=='undefined')module.exports={replay,policies}
