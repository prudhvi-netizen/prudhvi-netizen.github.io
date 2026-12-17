function compare(data,ms,metric,base=0){
 const r=data.rows
 if(!Number.isFinite(ms)||ms<0||!['recall@5','mrr@10','ndcg@10'].includes(metric)||!r[base])throw Error('Invalid decision settings')
 const ids=r.map((_,i)=>i).filter(i=>r[i].ms_per_query<=ms)
 ids.sort((a,b)=>r[b][metric]-r[a][metric]||r[a].ms_per_query-r[b].ms_per_query)
 if(!ids.length)return {pick:null}
 const pick=ids[0],miss=i=>r[i].misses.map(m=>m.id)
 const old=miss(base),fresh=miss(pick)
 const recovered=old.filter(q=>!fresh.includes(q)),lost=fresh.filter(q=>!old.includes(q))
 const shared=fresh.filter(q=>old.includes(q))
 // Two-sided exact binomial test on discordant top-five outcomes.
 const n=recovered.length+lost.length
 let term=1,sum=1
 for(let i=1;i<=Math.min(recovered.length,lost.length);i++){
   term*= (n-i+1)/i
   sum+=term
 }
 return {pick,recovered,lost,shared,p:Math.min(1,2*sum/2**n)}
}
if(typeof module!=='undefined')module.exports=compare
