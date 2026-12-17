'use strict'
const by=id=>document.getElementById(id)
const money=n=>'$'+n.toLocaleString('en-US')
const picks=[...document.querySelectorAll('.pick')]
const chosen=new Set()
let locked=false,scenario=1,initial
function child(parent,tag,txt,cls=''){
 const el=document.createElement(tag)
 el.textContent=txt;el.className=cls;parent.append(el);return el
}
function choices(){
 picks.forEach((btn,i)=>{
  const on=chosen.has(i)
  btn.disabled=locked||(!on&&chosen.size===2)
  btn.setAttribute('aria-pressed',on)
  btn.querySelector('i').textContent=on?'✓ Selected':'＋ Select'
 })
 by('state').textContent=locked?'Decision locked for this round':chosen.size===2?'Ready. Deselect a test to swap it.':chosen.size===1?'Pick one more':'Choose two tests'
 by('run').disabled=locked||chosen.size!==2
}
picks.forEach((btn,i)=>btn.onclick=()=>{
 if(chosen.has(i))chosen.delete(i);else chosen.add(i)
 choices()
})
const fields=faultRuns().slice(1).map(r=>{
 const label=child(by('inputs'),'label',r.name+' ($)')
 const input=child(label,'input','')
 Object.assign(input,{type:'number',min:0,max:100000,step:1,required:true})
 input.oninput=()=>{scenario=-1;draw()}
 return input
})
function preset(i){
 scenario=i
 fields.forEach((el,j)=>el.value=cases[i].cost[j])
 draw()
}
const presets=cases.map((c,i)=>{
 const btn=child(by('presets'),'button',c.name)
 btn.onclick=()=>preset(i)
 return btn
})
const descriptions=['Reversing a duplicate payment is now the most expensive intervention.','The store must honor its displayed price. Rounding discrepancies are expensive.','A migration raises the cost of incorrect quotes and duplicate retries.','Custom costs in USD. Each value applies to one late discovery.']
function draw(){
 presets.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===scenario))
 by('scenario').textContent=descriptions[scenario<0?3:scenario]
 const valid=fields.every(el=>el.validity.valid)
 by('export').disabled=!valid
 by('bars').replaceChildren();by('misses').replaceChildren()
 if(!valid){
  by('headline').textContent='Check the cost inputs.'
  for(const id of ['readout','threshold','impact'])by(id).textContent=''
  by('impact').textContent='Use whole dollar amounts between 0 and 100,000 for every fault.'
  return
 }
 const weights=fields.map(el=>el.valueAsNumber)
 const extra=by('extra').checked
 const s=strategy(faultRuns,optimize,weights,extra)
 const mine=s.plans.find(p=>p.ids.every(i=>chosen.has(i)))
 const title=scenario<0?'Custom':cases[scenario].name
 const snapshot={scenario:title,weights,extra,choice:mine.name,lateCost:mine.cost,caught:mine.count}
 if(!initial)initial=snapshot
 by('headline').textContent='You caught '+mine.count+' of 6. '+money(mine.cost)+' in late fixes.'
 const diff=mine.cost-s.planner.cost
 by('readout').textContent='The graph planner selected '+s.planner.name+'. '+(mine===s.planner?'You picked the same pair.':diff===0?'Both choices carry the same modeled cost.':'Your pair costs '+money(Math.abs(diff))+(diff<0?' less':' more')+' in this scenario.')
 const max=Math.max(1,...s.plans.map(p=>p.cost))
 for(const p of [...s.plans].sort((a,b)=>a.cost-b.cost)){
  const row=child(by('bars'),'div','','score')
  child(row,'strong',p.name+(p===mine?' · You':'')+(p===s.planner?' · Planner':''))
  child(row,'span',p.count+'/6 caught · '+money(p.cost))
  const track=child(by('bars'),'div','','track')
  const bar=child(track,'div','',p===mine?'fill mine':'fill')
  bar.style.width=100*p.cost/max+'%'
 }
 for(const m of mine.misses)child(by('misses'),'div',m.name+' · '+money(m.cost))
 by('impact').textContent=(s.winners.length>1?'Tied at ':'Lowest modeled cost at ')+money(s.min)+' — '+s.winners.map(p=>p.name).join(' or ')+'. '+(mine.cost===s.min?'Your pair is cost-minimizing for these assumptions.':money(mine.cost-s.min)+' less than your original pair under the current assumptions.')
 const value=mine.cost-s.full.cost
 by('threshold').textContent='Running all three now would leave '+money(s.full.cost)+' in late fixes. '+(value?'Compared with your pair, the extra slot breaks even at '+money(value)+' across these six exercises.':'There is no modeled cost benefit from the extra slot.')+' This excludes infrastructure and queue delays.'
 by('export').onclick=()=>{
  const report=['# Release Atlas | Checkout decision','Synthetic exercise · Prudhvi Kolla','', 'Original pick · '+initial.choice+' · '+initial.scenario+' · '+money(initial.lateCost),'Current assumptions · '+title+' · Discount check '+(extra?'on':'off'),'',...s.runs.map((r,i)=>r.name+' · '+money(weights[i])),'',...s.plans.map(p=>p.name+' · '+p.count+'/6 · '+money(p.cost)+' · Missed '+p.misses.map(m=>m.name).join(', ')),'',by('readout').textContent,by('impact').textContent,by('threshold').textContent,'Keep full CI. Validate on unseen revisions before expanding. Each fault is injected once. These are illustrative costs, not measured savings.','https://prudhvi-netizen.github.io/release-atlas/decision.html'].join('\n\n')
  const a=document.createElement('a');a.download='release-atlas-decision.md';a.href=URL.createObjectURL(new Blob([report],{type:'text/markdown'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
by('extra').onchange=draw
by('run').onclick=()=>{
 locked=true;choices();by('results').hidden=false;by('extra').checked=false;preset(1);by('headline').focus();by('headline').scrollIntoView()
}
by('again').onclick=()=>{
 locked=false;initial=null;chosen.clear();choices();by('results').hidden=true;picks[0].focus();by('choice').scrollIntoView()
}
choices()
