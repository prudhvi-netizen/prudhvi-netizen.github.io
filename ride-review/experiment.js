'use strict'
const get=id=>document.getElementById(id)
const market=document.body.dataset.market,site=markets[market]
let session,plan,start,locked
function add(parent,tag,text,cls=''){
 const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e
}
function begin(){
 session={v:1,market,token:Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),seed:crypto.getRandomValues(new Uint8Array(1))[0]%8,answers:[],signal:'none'}
 plan=schedule(session.seed)
 get('intro').hidden=true;get('finish').hidden=true;get('test').hidden=false
 get('methods').hidden=true;get('signal').value='none';draw()
}
function draw(){
 locked=false
 const i=session.answers.length,{id,diff}=plan[i],[old,now,brief]=site.tasks[id]
 get('step').textContent='DRAFT '+(i+1)+' OF 4'
 get('progress').value=i+1
 get('brief').textContent=brief
 get('fields').replaceChildren()
 site.fields.forEach((name,j)=>{
  const changed=diff&&old[j]!==now[j]
  const row=add(get('fields'),'div','',changed?'changed':'')
  add(row,'dt',name)
  const dd=add(row,'dd','')
  if(changed){add(dd,'del',old[j]);add(dd,'span',' → ')}
  add(dd,'b',now[j])
 })
 get('question').focus()
 start=performance.now()
}
function answer(accept){
 if(locked||!session||session.answers.length>=4||performance.now()-start<300)return
 locked=true
 session.answers.push({accept,ms:Math.min(3600000,Math.round(performance.now()-start))})
 if(session.answers.length<4)return draw()
 get('test').hidden=true;get('finish').hidden=false;get('methods').hidden=false
 const rows=validate(session)
 get('outcome').textContent=rows.filter(r=>r.correct).length+' of 4 matched the request'
 get('answers').replaceChildren()
 for(const row of rows){
  const [before,after,q]=site.tasks[row.id],idx=after.findIndex((x,j)=>x!==before[j])
  const box=add(get('answers'),'article','')
  add(box,'small',row.diff?'CHANGES SHOWN':'FINAL DETAILS ONLY')
  add(box,'h3',row.correct?'Correct decision':row.accept?'Mismatch approved':'Valid change rejected')
  add(box,'p',q);add(box,'b',site.fields[idx]+' · '+before[idx]+' → '+after[idx])
  add(box,'p','You chose to '+(row.accept?'approve':'request a fix')+' · '+(row.ms/1000).toFixed(1)+' s')
 }
 preview();get('outcome').focus()
}
function preview(){
 session.signal=get('signal').value
 get('preview').textContent=JSON.stringify(session,null,2)
}
get('start').onclick=begin;get('again').onclick=begin
get('approve').onclick=()=>answer(true);get('fix').onclick=()=>answer(false)
get('signal').onchange=preview
get('save').onclick=()=>{
 preview();validate(session)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(session)],{type:'application/json'}));a.download='ride-'+market+'-'+session.token.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
