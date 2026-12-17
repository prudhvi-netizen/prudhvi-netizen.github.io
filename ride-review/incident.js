'use strict'
const el=id=>document.getElementById(id)
const names=['Approve','Edit details','Withdraw','Submit','Submit + lose response','Retry','Check status']
const presets={stale:['approve','change','submit'],lost:['approve','timeout','retry','check'],stop:['approve','withdraw','submit']}
let pair,historyRows
function add(parent,tag,text,cls=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node
}
function draw(){
 const market=el('market').value
 el('cards').replaceChildren()
 pair.forEach((s,i)=>{
  const invalid=s.sent!==null&&s.sent!==s.approved
  const card=add(el('cards'),'article','',invalid?'mismatch':'')
  add(card,'small',i?'B / REVISION CHECK':'A / REUSABLE APPROVAL')
  add(card,'h3',(market==='dubai'?'DXB · Terminal '+(s.rev%2?3:1):'Passenger · '+(s.rev%2?'Lea':'Leo')))
  add(card,'div','Draft v'+s.rev+' · Approved '+(s.approved?'v'+s.approved:'—')+' · Sent '+(s.sent?'v'+s.sent:'—'))
  add(card,'p',s.reason)
  add(card,'strong',invalid?'Unapproved revision sent':({draft:'Needs approval',ready:'Ready to send',pending:'Outcome unknown',done:'Booking recorded'})[s.state])
 })
 el('prompt').textContent=pair[1].state==='done'?'The booking is recorded. Retry to test duplicate handling.':pair[1].state==='pending'?'Check provider status before retrying.':pair[0].sent!==null&&pair[0].sent!==pair[0].approved?'Try Approve, then Submit. Design B can recover after the customer reviews the new details. Design A already sent the changed ride.':pair[1].state==='pending'?'Try Retry, then Check status. A missing response does not prove a failed booking.':pair[1].state==='done'?'The booking is recorded. Retry to test duplicate handling.':'Approve the draft, edit the details and submit to test stale approval.'
 el('log').replaceChildren()
 historyRows.forEach(({event,states},i)=>{
  const tr=add(el('log'),'tr','')
  for(const value of [i+1,names[events.indexOf(event)],...states.map(s=>s.reason)])tr.insertCell().textContent=value
 })
 el('save').disabled=!historyRows.length
}
function action(event){
 pair=pair.map((s,i)=>step(s,event,Boolean(i)));historyRows.push({event,states:pair});draw()
}
function reset(){pair=[initial(),initial()];historyRows=[];draw()}
for(const [key,seq] of Object.entries(presets))el(key).onclick=()=>{reset();seq.forEach(action)}
events.forEach((event,i)=>add(el('controls'),'button',names[i],'alt').onclick=()=>action(event))
el('market').onchange=el('stale').onclick
el('reset').onclick=reset
el('save').onclick=()=>{
 const data={simulation:true,market:el('market').value,policies:['reusable','revision'],historyRows}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='approval-replay.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
el('stale').click()
