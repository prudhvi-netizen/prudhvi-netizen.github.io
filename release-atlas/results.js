'use strict'
const el=id=>document.getElementById(id),day=Math.floor(Date.now()/86400000)
let run=0
function show(title,logs){
 el('state').textContent=title
 el('metrics').replaceChildren()
 el('action').textContent=''
 if(!logs)return
 const s=summarize(logs,day)
 for(const [name,value] of [['Browser profiles',s.profiles],['Returned / eligible',s.eligible?s.returned+' / '+s.eligible:'Pending'],['Plan changed',s.changed],['Missing test',s.misses]]){
  const box=document.createElement('div'),n=document.createElement('b')
  n.textContent=value;box.append(n,name);el('metrics').append(box)
 }
 el('action').textContent=s.misses?'Investigate missing tests with reviewers before expanding. Keep full CI enabled.':'Keep full CI enabled. Check reported outcomes against actual failures before expanding.'
}
el('reset').onclick=()=>{run++;show('No reports loaded')}
el('sample').onclick=()=>{
 run++
 const row=(id,days)=>({v:1,id:id.repeat(32),days:days.map(([ago,v])=>[day-ago,v])})
 const a=row('a',[[12,'changed']])
 show('Synthetic example · 4 files, including a repeat',[a,row('a',[[12,'changed'],[8,'confirmed']]),row('b',[[10,'missed']]),row('c',[[2,'unclear']])])
}
el('files').onchange=async e=>{
 const id=++run,files=[...e.target.files];e.target.value=''
 if(!files.length)return
 show('Checking reports…')
 try{
  if(files.length>200||files.some(f=>f.size>8192))throw Error()
  const logs=await Promise.all(files.map(async f=>JSON.parse(await f.text())))
  if(id===run)show('Imported reports · '+files.length+' files',logs)
 }catch{if(id===run)show('No results. Check file sizes, format, future dates and conflicting snapshots. Use pilot reports only.')}
}
