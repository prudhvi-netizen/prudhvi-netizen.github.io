'use strict'
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
const controls=['unknown','capacity','limit','weight']
const notes=['Accept a suggestion when the gap between the two highest scores is at least 0.68.','Use 0.68, then defer suggestions containing a detected qualifier or negation.','Require a gap of at least 0.75, without the wording filter.','Use 0.68 and defer every proposed call, text and calendar update.']
const inspect=el('inspect')
snapshot.stats.forEach(({name},i)=>inspect.add(new Option(name,i)))
function showErrors(){
 const i=Number(inspect.value)
 el('description').textContent=notes[i]
 el('errors').replaceChildren(...snapshot.stats[i].groups.map(({errors,wrong,n},j)=>{
  const box=document.createElement('div')
  const title=document.createElement('strong');title.textContent=(j?'Unsupported':'Supported')+' · '+wrong+' wrong across '+fmt(n);box.append(title)
  for(const [name,count] of errors){
   const p=document.createElement('p'),b=document.createElement('b')
   p.textContent=name;b.textContent=count;p.append(b);box.append(p)
  }
  return box
 }))
}
function draw(){
 const values=controls.map(id=>Number(el(id).value))
 const [unknown,cap,lim,weight]=values
 const {policies,pick,needed}=project(snapshot.stats,...values)
 ;['u','c','l','w'].forEach((id,i)=>el(id).value=fmt(values[i])+(i===3?'×':''))
 el('mode').textContent=unknown===1000?'OBSERVED COUNTS · MODELED COST':'PROJECTED MIX · MODELED COST'
 el('verdict').textContent=pick?'Pilot '+pick.name.toLowerCase():'Hold the pilot'
 el('why').textContent=pick?fmt(pick.reviews)+' reviews and '+fmt(pick.wrong)+' wrong suggestions, including '+fmt(pick.action)+' action errors. '+(cap-Math.ceil(pick.reviews-1e-8))+' whole slots remain. Test on new data before rollout.':'The smallest expected queue within the action limit needs '+fmt(needed)+' whole slots. That leaves a gap of '+fmt(needed-cap)+'. Reduce volume before relaxing the limit.'
 const lines=policies.map(p=>[p.name,fmt(p.reviews),fmt(p.wrong),fmt(p.action),fmt(p.cost),p===pick?'Pilot':p.reasons.join(' + ')||'Fits'])
 el('rows').replaceChildren(...lines.map((cells,i)=>{
  const tr=document.createElement('tr')
  if(policies[i]===pick)tr.className='win'
  for(const x of cells)tr.insertCell().textContent=x
  return tr
 }))
 el('save').onclick=()=>{
  const content=['# AI routing decision · Prudhvi Kolla',el('mode').textContent,el('verdict').textContent,el('why').textContent,'Volume 5,500 · Unsupported '+unknown+' · Review capacity '+cap+' · Action error allowance '+lim,'Review cost 1 · Ordinary error 10 · Action error '+weight,['Policy | Reviews | Wrong | Action errors | Cost | Decision','---|---|---|---|---|---',...lines.map(r=>r.join(' | '))].join('\n'),'Action errors count wrong suggestions of make_call, text or calendar_update. These topics were selected after inspecting errors. Within-group rates are assumed stable. Counts are expected values outside the benchmark mix. No production results measured.','Shadow only. Keep human confirmation, pause on any unconfirmed write or staffing breach, validate on fresh requests.','Model SHA-256 '+snapshot.model,'Dataset SHA-256 '+snapshot.dataset,'https://prudhvi-netizen.github.io/case-studies/launch/review.html'].join('\n\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/markdown'}));a.download='routing-decision.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
for(const id of controls)el(id).oninput=draw
for(const [id,vals] of Object.entries({base:[1000,2500,10,35],shock:[2000,2500,10,35],cheap:[1000,2500,20,2]})){
 el(id).onclick=()=>{controls.forEach((c,i)=>el(c).value=vals[i]);draw()}
}
inspect.onchange=showErrors
draw();showErrors()
