// All cohorts, scores and costs are synthetic. Scores are observable before a decision.
// Outcome fields are only used to score a decision.
const studies = {
chargebee:{
 company:'Chargebee',title:'Should every AI request cost one credit?',
 source:'https://apidocs.chargebee.com/docs/api/credit_units',ref:'Credit Units',
 knob:'Long requests per 100 attempts',range:[0,100,30],metric:'Contribution in USD',higher:true,
 policies:['Flat rate','Weighted rate','Spend cap'],
 fields:['Request','Attempts','Served','Billed USD','Cost USD'],
 run(x,p){
 let left=100
 return [['Short',100-x,.04],['Long',x,.32]].map(([name,n,cost],i)=>{
 const credits=p&&i?4:1, served=p===2?Math.min(n,Math.floor(left/credits)):n
 left-=credits*served
 return [name,n,served,served*credits*.1,served*cost]
 })},
 value:r=>r[3]-r[4],guard:r=>r[1]-r[2],unit:'requests blocked',
 detail:'Attempts arrive short first. Each credit earns $0.10 on use. The cap allows 100 credits. Unused balance earns nothing in this model.'},
nanonets:{
 company:'Nanonets',title:'Which invoices deserve a second look?',
 source:'https://docs.nanonets.com/do/docs/confidence-scores',ref:'Confidence scores',
 knob:'Cost of an escaped error in USD',range:[0,100,20],metric:'Processing loss in USD',
 policies:['Review all','Score below 95','Score or mismatch'],
 fields:['Batch','Score / 100','Mismatch','Invoices','Errors','Reviewed','Escaped','Loss USD'],
 run(x,p){return [['A',99,0,60,0],['B',97,1,10,3],['C',92,0,20,2],['D',88,1,5,3],['E',98,0,5,1]].map(([id,s,m,n,e])=>{
 let review=!p||s<95||p===2&&m,miss=review?0:e
 return [id,s,m,n,e,review?n:0,miss,review?n:miss*x]})},
 value:r=>r[7],guard:r=>r[6],unit:'errors escaped',
 detail:'Each review costs $1 and catches every error by assumption. A mismatch means extracted line items disagree with the invoice total. Scores are illustrative.'},
postman:{
 company:'Postman',title:'When should a passing retry still wake someone?',
 source:'https://learning.postman.com/docs/monitoring-your-api/setting-up-monitor/',ref:'Set up a monitor in Postman',
 knob:'Minutes lost per missed incident',range:[0,120,45],metric:'Response burden in minutes',
 policies:['Page on failure','Page if retry fails','Keep high-risk alerts'],
 fields:['Monitor','Retry','Risk / 10','Failures','Incidents','Pages','Missed','Minutes'],
 run(x,p){return [['Search','Pass',2,48,0],['Export','Pass',5,22,1],['Login','Pass',9,8,4],['Orders','Fail',9,12,11],['Feed','Fail',3,10,2]].map(([id,s,r,n,e])=>{
 let page=!p||s==='Fail'||p===2&&r>=8
 return [id,s,r,n,e,page?n:0,page?0:e,page?n*4:e*x]})},
 value:r=>r[7],guard:r=>r[6],unit:'incidents missed',
 detail:'Each page consumes four minutes. All policies see the same retry history from read-only checks. The risk score represents a hypothetical classifier.'},
browserstack:{
 company:'BrowserStack',title:'Can a visual filter hide a checkout regression?',
 source:'https://www.browserstack.com/docs/percy/set-regions/overview',ref:'Regions in Percy',
 knob:'Minutes to repair a missed defect',range:[0,180,60],metric:'Combined effort in minutes',
 policies:['Review every diff','Suppress dynamic','Protect checkout'],
 fields:['Region','Dynamic','Critical','Diffs','Defects','Reviewed','Missed','Minutes'],
 run(x,p){return [['Hero',1,0,80,1],['Clock',1,0,40,0],['Total',1,1,12,3],['Pay button',0,1,8,2],['Footer',0,0,20,1]].map(([id,d,c,n,e])=>{
 let review=!p||!d||p===2&&c
 return [id,d,c,n,e,review?n:0,review?0:e,review?n*2:e*x]})},
 value:r=>r[7],guard:r=>r[6],unit:'defects missed',
 detail:'A reviewer spends two minutes per diff and catches all defects in reviewed regions. Dynamic is a simulated model tag. Critical is assigned by the product owner.'},
sarvam:{
 company:'Sarvam AI',title:'Can a better transcript produce a worse booking?',
 source:'https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/select-output-mode',ref:'How to select output mode',
 knob:'Seconds lost per booking correction',range:[0,180,60],metric:'Customer time lost in seconds',
 policies:['Transcript A','Transcript B','B with readback'],
 fields:['Reference','Heard','Flag','Word edits','Confirmed','Wrong bookings','Seconds'],
 run(x,p){return [
 ['book gate four','book gate four','book gate five',1],
 ['kal at noon','kal noon','kal at noon',1],
 ['reserve two seats','reserve two seats','reserve ten seats',1],
 ['pickup near metro','pickup metro','pickup near metro',0],
 ['meet at six','meet six','meet at six',0],
 ['move to monday','move to monday','move to friday',0],
 ['please book return','book return','please book return',0],
 ['cab for tomorrow','cab tomorrow','cab for tomorrow',1]
 ].map(([ref,a,b,flag])=>{
 let heard=p?b:a,check=p===2&&flag,wrong=Number(!check&&ref.split(' ').at(-1)!==heard.split(' ').at(-1)||!check&&ref.includes('two')&&heard.includes('ten'))
 return [ref,heard,flag,Number(ref!==heard),Number(check),wrong,Number(check)*6+wrong*x]})},
 value:r=>r[6],guard:r=>r[5],unit:'wrong bookings',
 detail:'Every altered transcript has one edit. Only the gate, quantity and day substitutions change the booking. A flagged readback takes six seconds and fixes any flagged error. No audio or vendor model was tested.'}
}
function score(s,x,p){
 const rows=s.run(x,p),sum=f=>rows.reduce((a,r)=>a+f(r),0)
 return {rows,total:Math.round(sum(s.value)*100)/100,harm:sum(s.guard)}
}
if(typeof module!=='undefined')module.exports={studies,score}
