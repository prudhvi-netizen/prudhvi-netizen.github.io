'use strict'
const byId=id=>document.getElementById(id)
const scenarios=[
 ['“The rate on my last withdrawal looks wrong.”','Are you looking up a rate or checking a past transaction?','Look up a rate','Check a transaction','rate quote'],
 ['“Can I cancel the transfer I just made?”','Are you trying to change a PIN you already know?','Yes, change my PIN','No, something else','PIN change'],
 ['“The bank declined my transfer.”','Was a card purchase declined?','Yes, a card purchase','No, another payment','card decline']
]
function scenario(){
 const [text,question,yes,no,label]=scenarios[byId('topic').selectedIndex]
 byId('quote').textContent=text
 byId('question').textContent=question
 const result=byId('result'),box=byId('options')
 result.textContent='Choose an answer to see how this ticket would be handled.'
 box.replaceChildren()
 ;[yes,no,'Talk to a person'].forEach((answer,i)=>{
  const button=document.createElement('button')
  button.textContent=answer
  button.onclick=()=>{
   result.textContent=i===0?'Wrong suggestion confirmed. The proposed '+label+' queue conflicts with this example. A confirmation alone cannot protect the customer.':'Manual review. The agent gets the original request and the answer. No routine queue is suggested.'
  }
  box.append(button)
 })
}
const actions=['Human','Direct','Ask']
const percent=value=>value===null?'—':(value*100).toFixed(1)+'%'
function render(){
 const key=byId('sample').value,retain=+byId('retain').value,stop=+byId('catchRate').value
 byId('kept').textContent=retain+'%'
 byId('stopped').textContent=stop+'%'
 const rows=policies(audit[key],report[key].candidate.eligible,retain,stop)
 const best=rows[0],count=rows.filter(r=>r.meets).length
 const box=byId('decision')
 box.className=count?'':'none'
 box.replaceChildren()
 const heading=document.createElement('h3')
 heading.textContent=count?best.asks+' questions in the lowest-effort qualifying scenario':'No policy meets all three targets'
 box.append(heading)
 box.append(count?['Rates','PIN','Card'].map((name,i)=>name+' → '+actions[best.choices[i]]).join(' · ')+' · '+count+' of 27 policies qualify under these assumptions.':'Keep manual triage. Changing the assumed reply rates changes the simulation only.')
 const body=byId('policies')
 body.replaceChildren()
 const csv=['sample,retain_pct,stop_pct,rate,pin,card,asked,correct_expected,wrong_expected,precision,recovery,transfer_expected,meets']
 for(const r of rows){
  const names=r.choices.map(x=>actions[x])
  const tr=document.createElement('tr')
  if(r.meets)tr.className='selected'
  for(const v of [...names,r.asks,percent(r.precision),percent(r.recovery),r.transfers,r.meets?'Met':'Missed']){
   const td=document.createElement('td')
   td.textContent=v
   tr.append(td)
  }
  body.append(tr)
  csv.push([key,retain,stop,...names,r.asks,r.right,r.wrong,r.precision,r.recovery,r.transfers,r.meets].join(','))
 }
 byId('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([csv.join('\r\n')],{type:'text/csv'}))
  a.download='policies-'+key+'-'+retain+'-'+stop+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
byId('topic').onchange=scenario
byId('sample').onchange=render
for(const id of ['retain','catchRate'])byId(id).oninput=render
function preset(retain,stop){
 byId('retain').value=retain
 byId('catchRate').value=stop
 render()
}
byId('perfect').onclick=()=>preset(100,100)
byId('stress').onclick=()=>preset(85,95)
scenario()
render()
