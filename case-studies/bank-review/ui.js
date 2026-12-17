'use strict'
const el=id=>document.getElementById(id),pct=x=>x===null?'—':(x*100).toFixed(1)+'%'
function add(parent,tag,text,cls=''){
 const item=document.createElement(tag);item.textContent=text;item.className=cls;parent.append(item);return item
}
function table(id,rows,active=-1){
 const box=el(id);box.replaceChildren()
 rows.forEach((cells,i)=>{const tr=add(box,'tr','',active===i?'selected':'');for(const v of cells)tr.insertCell().textContent=v})
}
const names=Array.from(el('policy').options,x=>x.text)
function draw(){
 const selected=el('policy').selectedIndex,clean=el('clean').checked
 const all=names.map((_,i)=>summary(auditData,i,clean)),s=all[selected]
 el('status').textContent=(s.pass?'Eligible for shadow review':'Hold')+' · '+s.n.toLocaleString('en-US')+' requests · '+s.issued+' suggestions · '+s.gates.filter(Boolean).length+' of 3 criteria met'
 el('gates').replaceChildren()
 const tests=[['Eligible requests routed correctly',pct(s.recall),s.ok+' of '+s.eligible+' · need ≥50%'],['Suggestion precision',pct(s.precision),s.ok+' of '+s.issued+' · need ≥95%'],['Transfer exceptions suggested',s.exceptions,'Must be zero']]
 tests.forEach(([label,value,desc],i)=>{
  const tile=add(el('gates'),'article','',s.gates[i]?'pass':'hold')
  add(tile,'small',s.gates[i]?'PASS':'HOLD');add(tile,'strong',value);add(tile,'b',label);add(tile,'div',desc)
 })
 table('scores',all.map((r,i)=>[names[i],r.ok,r.wrong,r.leak,r.review,pct(r.precision)]),selected)
 const filter=el('group').selectedIndex
 let rows=s.rows.filter(r=>[r.leak>0,r.exception,r.eligible,true][filter]).sort((a,b)=>b.leak-a.leak||a.label.localeCompare(b.label))
 if(!filter)rows=rows.slice(0,6)
 table('categories',rows.length?rows.map(r=>[r.label.replaceAll('_',' '),r.n,r.ok,r.wrong,r.leak,r.review]):[['No outside-scope suggestions','—','—','—','—','—']])
 const seconds=+el('saved').value,minutes=+el('lost').value
 el('benefit').value=seconds+' s';el('loss').value=minutes+' min'
 const model=economics(s,seconds,minutes)
 el('net').textContent=model.hours===0?'No net time change':Math.abs(model.hours).toFixed(2)+' hours '+(model.hours>0?'saved':'lost')
 el('margin').textContent=names[selected]+' · '+s.n+' requests. '+(model.breakEven===null?'No correction costs in this replay.':'Break-even correction time is '+model.breakEven.toFixed(1)+' seconds per wrong suggestion.')
 el('memo').onclick=()=>{
  const body=['# Banking triage · Prudhvi Kolla',el('status').textContent,names[selected]+' · '+(clean?'Normalized matches removed':'Full test split'),...tests.map(([label,v,d],i)=>label+' · '+v+' · '+d+' · '+(s.gates[i]?'Pass':'Hold')),'Wrong eligible suggestions '+s.wrong+' · Outside scope '+s.leak+' · Deferred '+s.review,'Illustrative scenario · '+seconds+' seconds saved for a correct suggestion, '+minutes+' minutes lost for a wrong one. '+el('net').textContent+'. '+el('margin').textContent,'Retain human triage. Validate the distinction between blocked access and PIN changes on fresh data. No automated actions. No measured savings.','BANKING77 · Casanueva et al. (2020) · https://aclanthology.org/2020.nlp4convai-1.5/','https://prudhvi-netizen.github.io/case-studies/bank-review/'].join('\n\n')
  const a=document.createElement('a');a.download='banking-triage.md';a.href=URL.createObjectURL(new Blob([body],{type:'text/markdown'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
 }
}
for(const id of ['policy','clean','group','saved','lost'])el(id).oninput=draw
draw()
verifiedModel('../meaning/meaning.bin').then(bytes=>{
 const predict=loadIndex(bytes)
 function explain(text){
  const p=predict(text)
  if(!p.candidate)return 'Review · No supported prediction'
  const pass=p.margin>=.68&&Object.values(auditData.destinations).includes(p.candidate)
  return (pass?'Suggest ':'Review · top topic ')+p.candidate+' · gap '+p.margin.toFixed(3)
 }
 for(const [label,text] of [['ROUTINE CHANGE','how can I change my pin'],['BLOCKED ACCESS','my pin is blocked']]){
  const card=add(el('samples'),'article','')
  add(card,'small',label);add(card,'h3','“'+text+'”');add(card,'b',explain(text))
 }
 el('query').oninput=()=>el('answer').textContent=el('query').value.trim()?explain(el('query').value):''
 el('play').hidden=false;el('load').textContent='Verified model · Local inference'
}).catch(()=>el('load').textContent='Model unavailable. Reload to retry. The offline benchmark remains below.')
