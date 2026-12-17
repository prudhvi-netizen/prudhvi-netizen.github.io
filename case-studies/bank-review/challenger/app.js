'use strict'
const el=id=>document.getElementById(id)
function add(parent,tag,value=''){
 const node=document.createElement(tag)
 node.textContent=value
 parent.append(node)
 return node
}
const pct=x=>x==null?'—':(100*x).toFixed(1)+'%'
const titles=['General assistant','Banking model']
const queue={pin_change:'change_pin',card_declined:'declined_card_payment',exchange_rate:'exchange_rate'}
async function start(){
 const [bytes,data]=await Promise.all([verifiedModel('../../meaning/meaning.bin'),fetch('weights.json').then(r=>r.arrayBuffer())])
 const digest=await crypto.subtle.digest('SHA-256',data)
 if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==report.sha)throw Error()
 const model=JSON.parse(new TextDecoder().decode(data)),predict=loadIndex(bytes)
 function run(){
  const q=el('query').value.trim(),out=el('response')
  out.replaceChildren()
  if(!/^[a-zA-Z '.,?!-]{1,300}$/.test(q)||!/[a-z]/i.test(q)){
   out.textContent='Use a fictional English request with letters and simple punctuation only.'
   return
  }
  const a=predict(q),b=bankScore(model,q)
  const picks=[a.margin>=.68&&queue[a.candidate],b.score>=report.threshold&&b.label]
  picks.forEach((label,i)=>{
   const card=add(out,'article')
   add(card,'small',titles[i])
   add(card,'h3',label?'Suggest '+label.replaceAll('_',' '):'Leave with a person')
   add(card,'p',i?'Top score '+b.score.toFixed(3)+' · cutoff 0':'Topic gap '+a.margin.toFixed(3)+' · minimum 0.68 · '+a.candidate.replaceAll('_',' '))
  })
 }
 for(const [label,q] of Object.entries({'Blocked PIN':'my pin is blocked','Change PIN':'how can I change my pin','Card decline':'why was my card declined','Exchange rate':'what is the exchange rate','Transfer failure':'why was my transfer declined'})){
  add(el('examples'),'button',label).onclick=()=>{el('query').value=q;run()}
 }
 el('query').oninput=run
 run()
 el('demo').hidden=false
 el('state').textContent='Both models verified · local inference'
}
start().catch(()=>{el('state').textContent='Could not verify both models. Reload over HTTPS to retry. The evaluation below remains available.'})
function view(){
 const key=el('split').value,{base,candidate}=report[key],models=[base,candidate]
 el('context').textContent={holdout:'Primary comparison on data held back during fitting and cutoff selection.',select:'Used to choose a cutoff. Results here may be optimistic.',public:'Secondary replay. This test informed the earlier product decision.'}[key]
 el('rows').replaceChildren()
 const lines=[]
 function row(label,fn,rule='—'){
  const cells=[label,...models.map(fn),rule]
  const tr=add(el('rows'),'tr')
  cells.forEach(x=>add(tr,'td',x))
  lines.push(cells.join(' | '))
 }
 row('Correct / suggested',m=>m.ok+' / '+m.issued)
 row('Precision',m=>pct(m.precision),'≥95%')
 row('95% interval',m=>m.interval.map(pct).join(' – '))
 row('Recovery',m=>pct(m.recovery)+' of '+m.eligible,'≥50%')
 row('Wrong suggestions',m=>m.issued-m.ok)
 row('Transfer exceptions suggested',m=>m.exceptions,'0')
 row('Left to a person',m=>m.total-m.issued)
 el('takeaway').textContent='Hold both models. The banking model made '+(candidate.ok-base.ok)+' more correct suggestions and '+(base.issued-base.ok-candidate.issued+candidate.ok)+' fewer wrong ones. It still suggested a routine queue for '+candidate.exceptions+' transfer exception'+(candidate.exceptions===1?'':'s')+'.'
 el('errors').replaceChildren()
 models.forEach((m,i)=>{
  const article=add(el('errors'),'article')
  add(article,'h3',titles[i])
  m.errors.forEach(([pair,n])=>add(article,'p',n+' × '+pair.replaceAll('_',' ')))
 })
 el('memo').onclick=()=>{
  const content=['# Banking support | Hold the pilot','Prudhvi Kolla · Independent BANKING77 evaluation',el('split').selectedOptions[0].textContent,el('context').textContent,el('takeaway').textContent,'Measure | General | Banking | Requirement\n--- | --- | --- | ---\n'+lines.join('\n'),el('minutes').textContent+' (hypothetical batch). Assumptions per correct, wrong and transfer error respectively — '+el('gain').value+' s saved, '+el('repair').value+' s correction, '+el('extra').value+' min extra. '+el('limit').textContent,'No qualifying cutoff in 41 trials. The banking score uses the exploratory fallback of zero. No production outcomes measured.','Next experiment: ask whether the user wants a quote or is disputing an applied rate. Compare time to correct assignment and abandonment against manual triage. Stop on any transfer exception suggestion.','https://prudhvi-netizen.github.io/case-studies/bank-review/challenger/'].join('\n\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([content],{type:'text/markdown'}))
  link.download='banking-decision-'+key+'.md'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
}
function grid(){
 const m=report.grid[+el('slider').value]
 el('cut').textContent=m.t.toFixed(2)
 el('stats').replaceChildren()
 for(const [k,v] of [['Precision',pct(m.precision)],['Recovery',pct(m.recovery)],['Transfer exceptions',m.exceptions]])add(add(el('stats'),'div',k),'strong',v)
 const reasons=[]
 if(!m.issued)reasons.push('no suggestions')
 else if(m.precision<.95)reasons.push('precision below 95%')
 if(m.exceptions)reasons.push('transfer exceptions reached a routine queue')
 if(m.recovery<.5)reasons.push('recovery below 50%')
 el('explain').textContent=m.ok+' correct out of '+m.issued+' suggestions. Hold because of the following result — '+reasons.join(', ')+'.'
}
el('slider').oninput=grid
el('split').onchange=view
view()
grid()
function economics(){
 const values=['gain','repair','extra'].map(k=>{el(k+'V').textContent=el(k).value;return +el(k).value})
 const {net,limit}=timeCase(report[el('split').value],values[0],values[1],60*values[2])
 el('minutes').textContent=net===0?'Equal modeled staff time':Math.abs(net/60).toFixed(1)+' staff minutes '+(net>0?'saved':'added')+' by the banking model'
 el('limit').textContent=limit===null?'The banking model made fewer transfer mistakes on this split. Raising the penalty increases its modeled advantage.':'The models tie at '+(limit/60).toFixed(2)+' extra minutes per transfer mistake. Above that point the general model takes less staff time.'
}
for(const k of ['gain','repair','extra','split'])el(k).addEventListener('input',economics)
el('split').addEventListener('change',economics)
economics()
