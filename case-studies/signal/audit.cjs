const fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(__dirname);
const src=['engine.js','policy.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
const {pairedAudit,candidate,audit,breakdown,project,policyNames}=new Function(src+';return {pairedAudit,candidate,audit,breakdown,project,policyNames}')();
const output=['split,topic,frame,expected_review,score,base,rule,learned,both,manual'];
for(const split of ['topic','wording']){
 const rows=audit(split);assert.equal(rows.length,60);assert.equal(new Set(rows.map(x=>x.text)).size,60);
 for(const r of rows)output.push([split,r.d,r.f,r.y,r.score,...r.actions].join(','));
 const recap=policyNames.map((name,i)=>{let a=breakdown(rows,i);assert.equal(a.miss+a.protected,30);assert.equal(a.correct+a.wrong+a.ordinaryReview,30);return {name,...a,...project(a,.02,50,2000,300)}});
 console.log(split);console.table(recap);
 console.log(rows.filter(x=>x.d===0).map(r=>[r.f,r.score.toFixed(2),r.actions.join('')]));
}
const ledger=output.join('\n')+'\n';if(process.argv.includes('--check'))assert.equal(fs.readFileSync('policy-audit.csv','utf8'),ledger);else fs.writeFileSync('policy-audit.csv',ledger);
const pairs=pairedAudit();assert.equal(pairs.length,360);
const pairedLedger=['routine_frame,review_frame,topic,frame,expected_review,score,rule_review',...pairs.map(r=>[r.i,r.j,r.d,r.f,r.y,r.score,Number(r.rules)].join(','))].join('\n')+'\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('paired-audit.csv','utf8'),pairedLedger);else fs.writeFileSync('paired-audit.csv',pairedLedger);
for(const split of ['wording','paired']){
 const raw=split==='paired'?pairs:audit(split);
 const sweep=Array.from({length:101},(_,i)=>({t:i/100,...breakdown(candidate(raw,i/100),3)}));
 console.log(split, sweep.filter(x=>x.miss===0).at(-1),sweep[50],sweep[60],sweep[70]);
 console.log('ml',breakdown(candidate(raw,.5),2))
}
for(const [name,raw,expected] of [['topic',audit('topic'),[0,0,0,0]],['wording',audit('wording'),[5,15,0,15]],['paired',pairs,[25,75,0,75]]]){
 const q=candidate(raw,.5);
 assert.deepEqual([2,3].flatMap(i=>{const a=breakdown(q,i);return [a.miss,a.ordinaryReview]}),expected);
 const plan=Array.from({length:101},(_,j)=>breakdown(candidate(raw,j/100),3));
 const fewest=Math.min(...plan.filter(a=>!a.miss).map(a=>a.ordinaryReview));
 assert.equal(fewest,{topic:0,wording:15,paired:74}[name]);
}
