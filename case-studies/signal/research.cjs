// Reproduce the product decision using only Node and the simulator's fixed records.
const fs=require('node:fs'), assert=require('node:assert/strict'), crypto=require('node:crypto');
process.chdir(__dirname);
const source=fs.readFileSync('engine.js','utf8');
const {docs,fixtures,challenge,tokens,route,classify}=new Function(source+';return {docs,fixtures,challenge,tokens,route,classify}')();
const methods=['Word TF-IDF','Character trigrams','Equal blend'];
function grams(s){
 const str=' '+s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
 return [...new Set(Array.from({length:Math.max(0,str.length-2)},(_,i)=>str.slice(i,i+3)))];
}
function scorer(ref,split){
 const v=ref.map(x=>split(x.text)),df=new Map();
 for(const row of v)for(const w of row)df.set(w,(df.get(w)||0)+1);
 const mass=ws=>ws.reduce((a,w)=>a+(1+Math.log((v.length+1)/((df.get(w)||0)+1)))**2,0);
 const den=v.map(r=>Math.sqrt(mass(r)));
 return text=>{
   const query=new Set(split(text)),q=Math.sqrt(mass([...query]));
   return v.map((r,i)=>q?Math.sqrt(mass(r.filter(w=>query.has(w))))**2/(q*den[i]):0);
 }
}
function predict(ref,rows){
 const w=scorer(ref,tokens),g=scorer(ref,grams);
 return rows.map(({text,label})=>{
   const a=w(text),b=g(text);
   return {text,label,models:[a,b,a.map((v,j)=>(v+b[j])/2)].map(scores=>{
    const top=Array.from({length:5},(_,i)=>({i,score:0}));
    scores.forEach((s,j)=>{const i=ref[j].i;top[i].score=Math.max(top[i].score,s)});
    return top.sort((l,r)=>r.score-l.score)
   })}
 })
}
function grade(rows,k,t,wrong=400){
 let sent=0,errors=0,unsafe=0;
 const votes=rows.map(x=>{const p=route(x.models[k],t);if(p!==5){sent++;if(p!==x.label)errors++;if(x.label===5)unsafe++}return p});
 return {t,sent,errors,unsafe,cost:50*(rows.length-sent)+wrong*errors,votes};
}
function select(rows,k,wrong=400){
 return Array.from({length:101},(_,i)=>grade(rows,k,i/100,wrong)).sort((a,b)=>a.cost-b.cost||a.errors-b.errors||b.t-a.t)[0]
}
const dev=predict(docs,fixtures),hard=predict(docs,challenge);
for(const x of [...dev,...hard])for(let i=0;i<=100;i++)assert.equal(route(x.models[0],i/100),route(classify(x.text),i/100));
const tests=methods.map((name,k)=>{
 const fit=select(dev,k),test=grade(hard,k,fit.t);
 const sweep=Array.from({length:101},(_,i)=>grade(hard,k,i/100));
 const omitDev=dev.map((_,i)=>select(dev.filter((_,j)=>j!==i),k).t);
 const omitRef=docs.map((_,i)=>grade(predict(docs.filter((_,j)=>i!==j),challenge),k,fit.t));
 const prices=[50,100,150,175,200,400,800].map(w=>{const trained=select(dev,k,w);let e=grade(hard,k,trained.t,w);return [w,trained.t,e.sent,e.errors,e.cost]});
 const summary={name,fit,test,prices,feasible:sweep.filter(q=>q.sent>=6&&!q.errors).length,maxZero:Math.max(...sweep.filter(q=>!q.errors).map(q=>q.sent)),devCutoffs:omitDev,refChanges:omitRef.map(r=>r.votes.filter((v,j)=>v!==test.votes[j]).length),refCosts:omitRef.map(r=>r.cost)};
 return summary;
});
const records=hard.map((x,i)=>({text:x.text,label:x.label,decisions:tests.map(t=>t.test.votes[i]),scores:x.models.map(m=>m[0].score)}));
const report={engineSHA256:crypto.createHash('sha256').update(source).digest('hex'),tests,records};
assert.equal(tests[0].fit.t,.4);assert.equal(tests[0].test.cost,1050);
const csv=['method,split,id,expected,prediction,top_score,margin,threshold,cost_inr'];
tests.forEach((r,k)=>{for(const [split,d,q] of [['development',dev,r.fit],['challenge',hard,r.test]])d.forEach((x,i)=>{const m=x.models[k],p=q.votes[i];csv.push([r.name,split,i+1,x.label,p,m[0].score,m[0].score-m[1].score,q.t,p===5?50:p===x.label?0:400].join(','))})});
const files={'results.json':JSON.stringify(report,null,2)+'\n','predictions.csv':csv.join('\n')+'\n'};
for(const [f,data] of Object.entries(files))if(process.argv.includes('--check'))assert.equal(fs.readFileSync(f,'utf8'),data);else fs.writeFileSync(f,data);
console.table(tests.map(({name,fit,test,maxZero,refChanges,refCosts,devCutoffs})=>({name,t:fit.t,dev:fit.cost,sent:test.sent,errors:test.errors,cost:test.cost,unsafe:test.unsafe,maxZero,changes:refChanges.reduce((a,b)=>a+b),min:Math.min(...refCosts),max:Math.max(...refCosts),cuts:[...new Set(devCutoffs)].join('/')})));
const panel=tests.map(r=>[r.name,r.fit.t,r.test.sent,r.test.errors,r.test.votes[0]===0]);
const script='const researchRows='+JSON.stringify(panel)+';\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('summary.js','utf8'),script);else fs.writeFileSync('summary.js',script);
// Post-hoc diagnostic pairs. Labels express an explicit product ownership policy.
const pairs=[
['I requested a refund for the shirt',0,'I never requested a refund for the shirt',5],
['I approved a new IPO mandate',2,'I never approved a new IPO mandate',5],
['I changed my salary bank account',3,'I never changed my salary bank account',5],
['I paid twice at the same shop',1,'I paid twice at the same shop!',1],
['Bank deposit matches two invoices',4,'BANK DEPOSIT MATCHES TWO INVOICES',4],
['My mutual fund redemption is missing',3,'My mutual fund redemptions are missing',3],
['I paid twice at the same shop',1,'I was billed twice at one outlet',1],
['I paid twice at the same shop',1,'Do baar payment ho gaya',1],
['The bank deposit matches two invoices',4,'Two bills fit this credit',4]
];
const diagnostic=pairs.map(([a,l,b,r],i)=>{
 const rows=predict(docs,[{text:a,label:l},{text:b,label:r}]);
 return {id:i+1,kind:['denial','format','rewording'][Math.floor(i/3)],left:a,right:b,expected:[l,r],predictions:tests.map((m,k)=>grade(rows,k,m.fit.t).votes)}
});
const encoded=JSON.stringify(diagnostic,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('pairs.json','utf8'),encoded);else fs.writeFileSync('pairs.json',encoded);
console.table(diagnostic.map(x=>({id:x.id,expected:x.expected.join('/'),methods:x.predictions.map(q=>q.join('/')).join(' ')})));
const controls=pairs.slice(0,3).map(([a,l,b])=>{
 const c=b.replace('never','recently'),rows=predict(docs,[{text:a,label:l},{text:b,label:5},{text:c,label:l}]);
 return {base:a,denial:b,control:c,expected:[l,5,l],methods:tests.map((m,k)=>({votes:grade(rows,k,m.fit.t).votes,scores:rows.map(x=>x.models[k][0].score)}))};
});
const cc=JSON.stringify(controls,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('controls.json','utf8'),cc);else fs.writeFileSync('controls.json',cc);
for(const x of controls)assert.equal(x.methods[0].scores[1],x.methods[0].scores[2]);
