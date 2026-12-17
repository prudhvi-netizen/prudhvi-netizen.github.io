'use strict'
const el=id=>document.getElementById(id)
let revision=0
function clearView(msg){
 revision++;el('body').hidden=true;el('status').textContent=msg;el('download').onclick=el('memo').onclick=null
}
function present(logs,fake){
 const market=el('market').value
 const data=summarize(logs,market),[a,b]=data.arms
 const kind=fake?'SYNTHETIC EXAMPLE':'IMPORTED SESSIONS · UNVERIFIED'
 el('status').textContent=kind+' · '+markets[market].title+' · '+data.n+' sessions'
 el('title').textContent=b.miss===a.miss?'Same number of incorrect approvals':Math.abs(b.miss-a.miss)+(b.miss<a.miss?' fewer':' more')+' incorrect approvals'
 el('measures').replaceChildren()
 for(const [name,key,note] of [['Wrong drafts approved','miss','out of '+data.n+' invalid per design'],['Valid drafts rejected','reject','out of '+data.n+' valid per design'],['Median seconds','median','per decision']]){
  const box=document.createElement('div');box.className='metric';box.textContent=name
  const n=document.createElement('b');n.textContent=[a,b].map(x=>key==='median'?x[key].toFixed(1):x[key]).join(' → ')
  const sub=document.createElement('em');sub.textContent=note;box.append(n,sub);el('measures').append(box)
 }
 const percent=x=>Number((x*100).toFixed(1))+'%'
 const pairLabel=r=>r.map(percent).join(' → ')
 const {balanced,friction,reversal,tasks}=data
 el('balance').textContent=reversal?'The apparent winner flips':!balanced?'Missing comparisons':balanced[1]>=balanced[0]?'No advantage at equal weights':'Fewer wrong approvals at equal weights'
 const warning=reversal?'Hold. The headline changes direction when both designs face the same task mix. Rebalance assignments before drawing conclusions.':!balanced||!friction?'Hold. Collect both designs for every task before comparing them.':balanced[1]>=balanced[0]?'Hold. Equal weighting shows no improvement in wrong approvals.':friction[1]>friction[0]?'Investigate the extra rejection of valid drafts before expanding.':'Repeat with a fresh, balanced sample before a live test.'
 el('result').textContent=(fake?'Synthetic illustration. ':'Exploratory data. ')+warning
 el('bars').replaceChildren()
 for(const [title,values] of [['Observed',[a.miss/data.n,b.miss/data.n]],['Equal task weights',balanced]]){
  const box=document.createElement('div')
  box.textContent=title+' · '+(values?pairLabel(values):'Insufficient data')
  if(values)for(const [i,v] of values.entries()){
   const rail=document.createElement('div');rail.className='rail'
   const bar=document.createElement('div');bar.className=i?'highlight':'original';bar.style.width=percent(v)
   rail.append(bar);box.append(rail)
  }
  el('bars').append(box)
 }
 el('breakdown').replaceChildren()
 for(const task of tasks){
  const tr=document.createElement('tr')
  for(const t of [task.field,task.valid?'Valid rejected':'Wrong approved',...task.arms.map(c=>c.n?c.errors+' / '+c.n:'—')])tr.insertCell().textContent=t
  el('breakdown').append(tr)
 }
 el('friction').textContent='Valid drafts rejected at equal weights · '+(friction?pairLabel(friction):'Insufficient data')
 el('paired').textContent='On the two invalid drafts, '+data.better+' sessions caught only the highlighted mismatch, '+data.worse+' caught only the final-only mismatch and '+(data.n-data.better-data.worse)+' had the same outcome.'
 el('signals').textContent='Hardest field, as reported · '+Object.entries(data.signals).map(([k,v])=>(k==='none'?'No answer':k)+' '+v).join(' · ')
 el('body').hidden=false
 const ids=['fixed','wrong','extra','cost']
 function update(){
  const currency=market==='dubai'?'AED':'EUR'
  el('memo').disabled=el('download').disabled=true
  if(ids.some(id=>!Number.isInteger(el(id).valueAsNumber)||!el(id).validity.valid)){
   el('target').textContent='Check the amounts';el('math').textContent='Enter whole amounts within the allowed range.';return
  }
  const args=ids.map(id=>el(id).valueAsNumber),[fixed,wrong,extra,cost]=args
  const count=target(...args)
  el('target').textContent=count+' wrong rides avoided per month'
  el('math').textContent='Cover '+currency+' '+(fixed+extra*cost)+' monthly cost at '+currency+' '+wrong+' per avoided error. Includes '+extra+' extra corrections at '+currency+' '+cost+' each.'
  el('memo').disabled=el('download').disabled=false
  el('memo').onclick=()=>{
   const parts=['# Booking confirmation review · '+markets[market].title,kind+' · '+data.n+' sessions',el('result').textContent,
   'Wrong approvals, final only → highlighted · '+pairLabel([a.miss/data.n,b.miss/data.n]),'Equal task weights · '+(balanced?pairLabel(balanced):'Insufficient data'),el('friction').textContent,el('paired').textContent,
   'Median seconds · '+a.median.toFixed(1)+' → '+b.median.toFixed(1),el('signals').textContent,
   'Illustrative break-even · '+count+' avoided errors per month. '+el('math').textContent,
   'Next decision · Confirm the task mix with operations. Investigate missed changes before a larger trial. Retain mandatory confirmation. Halt any integration that dispatches an unapproved revision.',
   'These scripted tasks cannot establish live impact. No participant IDs included.']
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([parts.join('\n\n')],{type:'text/markdown'}));link.download=market+(fake?'-synthetic':'-imported')+'-decision.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  el('download').onclick=()=>{
   const report={kind,market,tasks,balanced,friction,reversal,sessions:data.n,finalOnly:{...a,times:undefined},highlighted:{...b,times:undefined},onlyHighlightedCaught:data.better,onlyFinalCaught:data.worse,feedback:data.signals,interpretation:el('result').textContent,assumptions:{currency,fixed,wrong,extra,cost,breakEven:count}}
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));link.download=market+(fake?'-synthetic':'-imported')+'-analysis.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
 }
 ids.forEach(id=>el(id).oninput=update);update()
}
el('market').onchange=el('clear').onclick=()=>clearView('NO REPORTS LOADED')
el('example').onclick=()=>{
 clearView('EXAMPLE')
 present(Array.from({length:8},(_,seed)=>({market:el('market').value,v:1,token:String(seed).repeat(32),seed,signal:'none',answers:schedule(seed).map(({id,diff})=>({ms:3000+seed*550+id*75,accept:allowed[id]?!(diff&&seed===4):seed<(diff?1:3)}))})),true)
}
el('files').onchange=async e=>{
 const files=[...e.target.files];e.target.value='';if(!files.length)return
 clearView('READING REPORTS');const job=revision
 try{
  if(files.length>200||files.some(f=>f.size>8192))throw Error()
  const rows=await Promise.all(files.map(async f=>JSON.parse(await f.text())))
  if(revision===job)present(rows,false)
 }catch{if(revision===job)clearView('NO RESULTS · CHECK MARKET, REPORT FORMAT, SIZE OR CONFLICTING SESSION IDS')}
}
el('stress').onclick=()=>{clearView('EXAMPLE');present(stress(el('market').value),true)}
if(location.hash==='#mix')el('stress').click()
