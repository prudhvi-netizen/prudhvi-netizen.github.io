'use strict'
const key='atlas.review.v1',today=()=>Math.floor(Date.now()/86400000)
let real=false
function historyLog(){
 const text=localStorage.getItem(key)
 return text?validLog(JSON.parse(text),today()):null
}
function refresh(){
 let log
 try{log=historyLog()}catch{
  $('notice').textContent='Storage unavailable or invalid. The graph works without it.'
  $('record').disabled=$('download').disabled=true
  $('preview').textContent='Unavailable'
  return
 }
 const done=log?.days.at(-1)[0]===today()
 $('record').disabled=!real||done||log?.days.length===90
 $('download').disabled=!log
 $('preview').textContent=log?JSON.stringify(log,null,2):'No saved reviews.'
 $('notice').textContent=(log?.days.length||0)+' saved review days on this browser.'+(done?' Today is recorded.':'')+(log?.days.length===90?' Report full. Download before clearing.':'')
}
function reviewPaths(report,local){
 setupPlanner(report.start,local)
 real=local
 $('paths').replaceChildren()
 const paths=trails(report)
 for(const chain of paths){
  const el=document.createElement('div')
  const title=document.createElement('strong')
  title.textContent=chain.at(-1)
  const p=document.createElement('code')
  p.textContent=chain.join(' → ')
  el.append(title,p);$('paths').append(el)
 }
 $('next').textContent=!paths.length?'No downstream test found. Check integration coverage manually.':report.gaps.length?'Investigate missing references before relying on this shortlist.':'Check the assertions in each candidate before prioritizing it.'
 $('vote').value='';$('vote').disabled=!local
 $('context').textContent=local?'Compare against the tests you would normally run.':'Practice only. Open a local source folder to record feedback. Sample activity is excluded.'
 $('charge').disabled=local
 refresh()
}
document.addEventListener('DOMContentLoaded',()=>{
 $('demo').addEventListener('click',()=>$('map').scrollIntoView())
 $('charge').onclick=()=>{if(!real){render('api/charge.ts');$('map').scrollIntoView()}}
 $('record').onclick=()=>{
  if(!real||!$('vote').value){$('notice').textContent='Choose a review outcome first.';return}
  try{
   const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
   const log=record(historyLog(),today(),$('vote').value,real,id)
   localStorage.setItem(key,JSON.stringify(log));refresh()
  }catch{refresh();$('notice').textContent+=' No new review saved.'}
 }
 $('clear').onclick=()=>{try{localStorage.removeItem(key);refresh()}catch{$('notice').textContent='Storage unavailable.'}}
 $('download').onclick=()=>{
  try{
   const log=historyLog()
   if(!log)return refresh()
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:'application/json'}))
   a.download='atlas-pilot.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
  }catch{refresh()}
 }
 window.addEventListener('storage',refresh)
})
