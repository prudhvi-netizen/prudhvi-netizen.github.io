// Observed counts in llm-gateway/reports/meaning.json. Gap, accepted, wrong.
const policies=[[0.0, 5500, 1449], [0.15, 4480, 563], [0.3, 4075, 305], [0.5, 3667, 166], [0.68, 3281, 90], [0.75, 3131, 72], [1.0, 2524, 37], [1.25, 1804, 16], [1.5, 1090, 12]]
function decide({limit,slots,penalty}){
 if(!Number.isInteger(limit)||limit<0||limit>5500||!Number.isInteger(slots)||slots<0||slots>5500||!Number.isFinite(penalty)||penalty<0)throw RangeError('Invalid review, error or cost input')
 const options=[...policies,['manual',0,0]].map(([gap,accepted,wrong])=>{
  const review=5500-accepted
  const reasons=[]
  if(review>slots)reasons.push('Capacity')
  if(wrong>limit)reasons.push('Errors')
  return {reviewSlack:slots-review,errorSlack:limit-wrong,gap,accepted,wrong,review,correct:accepted-wrong,cost:review+penalty*wrong,reasons}
 })
 const rank=(a,b)=>a.cost-b.cost||a.wrong-b.wrong
 const best=options.filter(r=>!r.reasons.length).sort(rank)[0]
 const safestFit=options.filter(r=>r.wrong<=limit).sort((a,b)=>a.review-b.review)[0]
 return {options,best:best||null,extra:Math.max(0,safestFit.review-slots),safestFit}
}
if(typeof module!=='undefined')module.exports=decide
