'use strict'
function bankScore(model,text){
 const words=text.toLowerCase().match(/[a-z0-9]+/g)||[],keys=new Set()
 words.forEach((w,i)=>{
  keys.add('w'+w)
  if(i)keys.add('b'+words[i-1]+' '+w)
  const padded='^'+w+'$'
  for(let j=0;j<w.length;j++)keys.add('c'+padded.slice(j,j+3))
 })
 const totals=[0,0,0]
 let norm=0
 for(const k of keys){
  const row=model.vocab[k];if(!row)continue
  norm+=row[0]*row[0]
  for(let i=0;i<3;i++)totals[i]+=row[0]*row[i+1]
 }
 const scores=totals.map((x,i)=>x/(Math.sqrt(norm)||1)+model.bias[i])
 const score=Math.max(...scores)
 return {scores,score,label:model.labels[scores.indexOf(score)],known:norm>0}
}
function interval(ok,n){
 if(!n)return null
 const z=1.96,p=ok/n,d=1+z*z/n,center=(p+z*z/(2*n))/d,half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d
 return [Math.max(0,center-half),Math.min(1,center+half)]
}
function measure(rows,threshold,baseline=false){
 let ok=0,issued=0,eligible=0,exceptions=0
 const mistakes={}
 for(const r of rows){
  if(r.eligible)eligible++
  const label=baseline?r.base:r.score>=threshold?r.label:null
  if(!label)continue
  issued++
  if(r.category===label)ok++
  else{
   const pair=r.category+' → '+label
   mistakes[pair]=(mistakes[pair]||0)+1
  }
  if(r.exception)exceptions++
 }
 const recovery=eligible?ok/eligible:0,precision=issued?ok/issued:null
 return {ok,issued,eligible,exceptions,total:rows.length,recovery,precision,interval:interval(ok,issued),pass:recovery>=.5&&precision>=.95&&exceptions===0,errors:Object.entries(mistakes).sort((a,b)=>b[1]-a[1]).slice(0,6)}
}
function choose(rows){
 const grid=Array.from({length:41},(_,i)=>{const t=(i-20)/20;return {t,...measure(rows,t)}})
 const best=grid.filter(x=>x.precision>=.95&&!x.exceptions).sort((a,b)=>b.ok-a.ok||a.issued-b.issued||b.t-a.t)[0]
 return {grid,threshold:best?best.t:0,qualified:!!best}
}
if(typeof module!=='undefined')module.exports={bankScore,interval,measure,choose}
function timeCase(pair,seconds,repair,extra){
 const {base:a,candidate:b}=pair
 const gross=(b.ok-a.ok)*seconds+(a.issued-a.ok-b.issued+b.ok)*repair
 const risk=b.exceptions-a.exceptions
 return {net:gross-risk*extra,limit:risk>0?gross/risk:null}
}
if(typeof module!=='undefined')module.exports.timeCase=timeCase
