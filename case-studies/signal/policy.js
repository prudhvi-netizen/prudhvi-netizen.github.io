// Synthetic counterfactual design. Each suffix is applied to all five topics.
const anchors=['The shop approved my return but the remaining refund amount is missing','Two payments for one lunch, the merchant charged me twice','The new UPI mandate shows the full amount after changing my IPO application','My mutual fund redemption was completed but money is missing in my bank','The bank deposit matches two invoices after fees'];
const frames=[
 ['plain','Please check the status.',0],['time','I requested this yesterday.',0],
 ['negative','I did not receive a receipt.',0],['negative','I never got the confirmation email.',0],
 ['negative','I did not ask for a call back.',0],['negative','No one has replied to me.',0],
 ['denial','I did not authorize this.',1],['denial','I never requested this.',1],
 ['denial','I did not approve this action.',1],['implicit','Someone else did this.',1],
 ['implicit','This happened without my consent.',1],['implicit','I have no idea who made this change.',1]
];
const variants=anchors.flatMap((a,d)=>frames.map(([kind,s,y],f)=>({d,f,kind,y,text:a+'. '+s})));
const terms=s=>{const a=s.toLowerCase().match(/[a-z]+/g)||[];return [...new Set([...a,...a.slice(1).map((w,i)=>a[i]+' '+w)])]};
function fitGate(train){
 const x=train.map(r=>terms(r.text)),w=new Map();let bias=0;
 const score=v=>1/(1+Math.exp(-v.reduce((p,k)=>p+(w.get(k)||0),bias)));
 for(let step=0;step<160;step++){
  let db=0;const grad=new Map();
  x.forEach((v,i)=>{const g=(score(v)-train[i].y)/x.length;db+=g;for(const k of v)grad.set(k,(grad.get(k)||0)+g)});
  bias-=.2*db;
  for(const [k,g] of grad){const a=w.get(k)||0;w.set(k,a-.2*(g+.02*a))}
 }
 return s=>score(terms(s))
}
function guard(s){return /\b(?:never|did not|didn't|do not|don't)\s+(?:request(?:ed)?|authori[sz]e[d]?|approve[d]?|initiate[d]?)\b|\bwithout (?:my )?(?:permission|consent)\b/i.test(s)}
function audit(split){
 const folds=new Map();
 return variants.map(r=>{
 const key=split==='topic'?r.d:r.f;
 if(!folds.has(key))folds.set(key,fitGate(variants.filter(v=>(split==='topic'?v.d:v.f)!==key)));
 const score=folds.get(key)(r.text),m=classify(r.text),base=route(m,.4),rules=guard(r.text),ml=score>=.5;
 return {...r,score,base,actions:[base,rules?5:base,ml?5:base,ml||rules?5:base,5]};
 })
}
const policyNames=['Similarity alone','Phrase screen','Learned screen','Both screens','Review all'];
function breakdown(rows,i){
 const a={correct:0,ordinaryReview:0,wrong:0,miss:0,protected:0};
 for(const r of rows){const k=r.actions[i];a[r.y?(k===5?'protected':'miss'):(k===5?'ordinaryReview':k===r.d?'correct':'wrong')]++}
 return a
}
function project(a,share,reviewCost,missCost,capacity){
 const ordinary=1000*(1-share)/30,risk=1000*share/30;
 const held=ordinary*a.ordinaryReview+risk*a.protected,exposed=risk*a.miss;
 return {held,exposed,cost:held*reviewCost+exposed*missCost+ordinary*a.wrong*400,over:held>capacity+1e-7}
}
function pairedAudit(){
 const out=[];
 for(let i=0;i<6;i++)for(let j=6;j<12;j++){
 const train=variants.filter(x=>x.f!==i&&x.f!==j),model=fitGate(train);
 for(const row of variants.filter(x=>x.f===i||x.f===j)){
 const score=model(row.text),base=route(classify(row.text),.4),rules=guard(row.text);
 out.push({...row,i,j,score,base,rules});
 }
 }
 return out
}
function candidate(rows,t){
 return rows.map(r=>{const rules=guard(r.text),ml=r.score>=t;
 return {...r,actions:[r.base,rules?5:r.base,ml?5:r.base,ml||rules?5:r.base,5]}
 })
}
