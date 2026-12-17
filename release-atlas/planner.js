'use strict'
let cachedGraph,selected=[]
function setupPlanner(start,local){
 if(cachedGraph===g)return
 cachedGraph=g
 const paths=[...g.users.keys()].filter(p=>!testPath(p)).sort()
 selected=local?(paths.includes(start)?[start]:paths.slice(0,1)):['core/price.ts','api/charge.ts']
 $('add').replaceChildren(new Option('Add another changed file…',''),...paths.map(p=>new Option(p,p)))
 $('add').onchange=()=>{const p=$('add').value;if(p&&!selected.includes(p)&&selected.length<6)selected.push(p);$('add').value='';plan()}
 $('budget').onchange=plan
 $('planExport').disabled=true
 plan()
}
function plan(){
 resetReplay()
 const out=$('comparison')
 out.replaceChildren();$('drill').hidden=true;$('planExport').disabled=true
 $('chips').replaceChildren(...selected.map(p=>{
  const b=document.createElement('button');b.textContent=p+' ×';b.setAttribute('aria-label','Remove '+p)
  b.onclick=()=>{selected=selected.filter(x=>x!==p);plan()};return b
 }))
 $('add').disabled=selected.length>=6
 for(const opt of $('add').options)opt.disabled=selected.includes(opt.value)
 if(!selected.length){out.textContent='Add a changed source file to compare plans.';return}
 const tests=new Map()
 selected.forEach((path,i)=>{
  for(const chain of trails(impact(g,path))){
   const test=chain.at(-1)
   if(!tests.has(test))tests.set(test,{test,paths:Array(selected.length).fill(null)})
   tests.get(test).paths[i]=chain
  }
 })
 if(tests.size>24){out.textContent=tests.size+' linked tests. Narrow the change set to 24 tests or fewer. No partial shortlist is shown.';return}
 const budget=+$('budget').value
 const {best,baseline,count}=optimize([...tests.values()],selected.length,budget)
 replay(best,baseline,budget)
 function line(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
 line(out,'p',count+' possible shortlists checked, including the empty plan. '+g.gaps.length+' folder gaps. Only detected import links count.')
 const grid=line(out,'div','');grid.className='metrics'
 for(const [name,s] of [['Fewest tests for widest reach',baseline],['Best worst-case reach',best]]){
  const box=line(grid,'div','');line(box,'strong',name)
  line(box,'b',s.reach+' → '+s.worst+' / '+selected.length)
  line(box,'span','Changes linked before → after worst loss')
  for(const r of s.rows)line(box,'code',r.test)
 }
 const none=selected.filter((_,i)=>!best.hits[i])
 line(out,'p',none.length?'No link in the resilient plan · '+none.join(', '):'Every selected change has at least one link before removal.')
 if(!best.rows.length){line(out,'strong','No test paths detected. Check integration tests manually.');return}
 $('drill').hidden=false
 $('remove').replaceChildren(...best.rows.map((r,i)=>new Option(r.test,i)))
 $('remove').selectedIndex=best.lost.findIndex(x=>x.length===best.reach-best.worst)
 function drill(){
  const idx=Number($('remove').value),lost=best.lost[idx]
  $('loss').textContent=lost.length?'Last link lost for '+lost.map(i=>selected[i]).join(', '):'No additional change loses its last test link.'
  $('remaining').replaceChildren()
  selected.forEach((p,i)=>{
   const li=line($('remaining'),'div','');line(li,'strong',p)
   const rows=best.rows.filter((r,j)=>j!==idx&&r.paths[i])
   if(!rows.length)line(li,'code',best.hits[i]?'Lost its last link':'Already unlinked')
   for(const r of rows)line(li,'code',r.paths[i].join(' → '))
  })
 }
 $('remove').onchange=drill;drill()
 $('planExport').disabled=false
 $('planExport').onclick=()=>{
  const body={changes:selected,budget,plansChecked:count,folderGaps:g.gaps.length,baseline,best,removed:best.rows[+$('remove').value].test,warning:'Structural links only. Run full CI.'}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}))
  a.download='private-test-plan.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
 }
}
