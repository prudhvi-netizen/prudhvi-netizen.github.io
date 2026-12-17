const d=require('./data'),compare=require('./decision'),a=require('node:assert/strict')
for(const r of d.rows)a.equal(57-r.misses.length,Math.round(r['recall@5']*57))
a.equal(compare(d,5,'recall@5').pick,null)
a.equal(compare(d,7.4,'mrr@10').pick,0)
a.equal(compare(d,133.5,'mrr@10').pick,4)
a.equal(compare(d,133.5,'recall@5').pick,1)
let t=compare(d,10,'recall@5')
a.deepEqual(t.lost,['q49'])
a.equal(t.p,.375)
for(let b=5;b<=160;b+=.5)for(const m of ['recall@5','mrr@10','ndcg@10'])for(let i=0;i<5;i++){
 let r=compare(d,b,m,i)
 if(r.pick===null){a(d.rows.every(x=>x.ms_per_query>b));continue}
 a(d.rows[r.pick].ms_per_query<=b)
 a(d.rows.every(x=>x.ms_per_query>b||x[m]<=d.rows[r.pick][m]))
 a.equal(r.recovered.length+r.shared.length,d.rows[i].misses.length)
 a.equal(r.lost.length+r.shared.length,d.rows[r.pick].misses.length)
}
console.log('4665 combinations verified')
