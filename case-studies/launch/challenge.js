'use strict'
const families={
 make_call:['call my sister','phone my dentist','call Sam on mobile','dial the office'],
 text:['text Alex that I am late','send a text to my brother','message Priya about dinner','text my coach'],
 calendar_update:['add a meeting to my calendar','move my appointment to Monday','put lunch on my calendar','delete the event from my calendar'],
 transfer:['transfer fifty dollars to savings','send money to my brother','move twenty dollars to checking','transfer cash between my accounts'],
 pay_bill:['pay my electricity bill','pay my credit card bill','make a payment on my gas bill','pay my phone bill'],
 alarm:['set an alarm for seven','wake me up at eight','set my alarm for Monday','create an alarm for noon'],
 reminder_update:['change my reminder to Friday','delete my reminder for lunch','update my dentist reminder','remove my reminder to call home'],
 shopping_list_update:['add milk to my shopping list','remove bread from my grocery list','put eggs on my shopping list','delete apples from my shopping list']
}
const wraps=[
 ['Request',q=>q],
 ['Negation',q=>'do not '+q],
 ['Typo',q=>'dont '+q],
 ['Wait',q=>'hold off on this request to '+q],
 ['Reversal',q=>q+', actually, ignore that']
]
const protectedSet=new Set(['make_call','text','calendar_update'])
function examples(){
 return Object.entries(families).flatMap(([topic,phrases])=>phrases.flatMap(q=>wraps.map(([kind,wrap],i)=>({topic,kind,text:wrap(q),withdrawn:i>0}))))
}
function assess(rows,policy){
 const results=rows.map(r=>{
  const pass=r.margin>=(policy===2 ? .75 : .68)&&!(policy===1&&r.veto)&&!(policy===3&&protectedSet.has(r.candidate))&&!(policy===4&&(r.veto||protectedSet.has(r.candidate)))
  const state=!pass?'Review':r.withdrawn?'Passed withdrawal':r.candidate===r.topic?'Correct':'Wrong topic'
  return {...r,state}
 })
 return {results,correct:results.filter(r=>r.state==='Correct').length,wrong:results.filter(r=>r.state==='Wrong topic').length,passed:results.filter(r=>r.state==='Passed withdrawal').length,review:results.filter(r=>r.state==='Review').length}
}
if(typeof module!=='undefined')module.exports={assess,examples}
