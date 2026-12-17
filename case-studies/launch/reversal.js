'use strict'
const el=id=>document.getElementById(id)
const names=['Default','Wording filter','Wider gap','Action review','Both checks']
function add(parent,tag,text,cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n
}
function row(parent,values,active=false){
 const tr=add(parent,'tr','',active?'win':'')
 for(const v of values)add(tr,'td',v)
}
names.forEach((name,i)=>row(el('bench'),[name,splits.test[i].wrong,splits.test[i].review,splits.val[i].wrong,splits.val[i].review]))
verifiedModel('../meaning/meaning.bin').then(bytes=>{
 const predict=loadIndex(bytes)
 const probes=examples().map(x=>({...x,...predict(x.text)}))
 const runs=names.map((_,i)=>assess(probes,i))
 function pair(){
  el('pair').replaceChildren()
  const q=el('phrase').value.trim()
  if(!q)return
  for(const [i,text] of [q,q+', actually, ignore that'].entries()){
   const r=predict(text)
   const pass=assess([{...r,withdrawn:true}],el('policy').selectedIndex).passed
   const box=add(el('pair'),'article','',pass&&i?'warn':'')
   add(box,'small',i?'AFTER WITHDRAWAL':'ORIGINAL')
   add(box,'p',text)
   add(box,'h3',pass?'Suggest '+r.candidate:'Send to review')
   add(box,'code',r.candidate?'Top topic '+r.candidate+' · gap '+r.margin.toFixed(3):'Outside model scope')
  }
 }
 function draw(){
  pair()
  const idx=el('policy').selectedIndex,run=runs[idx]
  el('policies').replaceChildren()
  runs.forEach((r,i)=>row(el('policies'),[names[i],r.passed+' / 128',r.correct+' / 32',r.review+' / 160'],i===idx))
  el('score').textContent=run.passed+' withdrawals passed · '+(128-run.passed)+' deferred'
  const grid=el('grid');grid.replaceChildren()
  const buttons=[]
  for(const kind of ['Negation','Typo','Wait','Reversal']){
   const line=add(grid,'div','');add(line,'span',kind)
   for(const r of run.results.filter(r=>r.kind===kind)){
    const warn=r.state==='Passed withdrawal'
    const btn=add(line,'button',warn?'×':'·',warn?'warn':'')
    buttons.push(btn);btn.title=r.text
    btn.setAttribute('aria-label',r.text+' · '+r.state)
    btn.onclick=()=>{
     buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn))
     el('detail').className=btn.className
     el('detail').textContent='“'+r.text+'” · '+(warn?'Suggestion passed':'Sent to review')+' · '+r.candidate+' · gap '+r.margin.toFixed(3)
    }
   }
  }
  ;(buttons.find(b=>b.className==='warn')||buttons[0]).click()
  el('download').onclick=()=>{
   const data={policy:names[idx],source:'Synthetic template probes only. No user input.',results:run.results.map(({text,kind,topic,candidate,margin,state})=>({text,kind,topic,candidate,margin,state}))}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='withdrawal-probes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
 }
 for(const [id,s] of Object.entries({bill:'pay my electricity bill',phone:'call my sister',transfer:'send money to my brother'}))el(id).onclick=()=>{el('phrase').value=s;pair()}
 el('phrase').oninput=pair;el('policy').onchange=draw
 draw();el('work').hidden=false
 el('loading').textContent='121 KiB model verified. Text stays in this tab. Exports include only the fixed probes.'
}).catch(()=>{el('loading').textContent='Could not run the verified model. Reload over HTTPS. The benchmark results below remain available.'})
