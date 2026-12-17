'use strict'
const get=id=>document.getElementById(id)
const log=[]
let deck=0,first=null,model
function make(parent,tag,text){
 const e=document.createElement(tag)
 e.textContent=text
 parent.append(e)
 return e
}
function draw(focus=true){
 const item=hands[deck][log.length]
 const {pick,margin}=suggest(model,bankScore,item)
 const blind=first===null
 get('step').textContent='SET '+(deck+1)+'  /  TICKET '+(log.length+1)+' OF 8'
 get('stage').textContent=blind?'First call':'Final call'
 get('ticket').textContent='“'+item[1]+'”'
 get('progress').replaceChildren()
 hands[deck].forEach((_,i)=>make(get('progress'),'i','').className=i===log.length?'current':i<log.length?'done':'')
 get('opinion').className=blind?'':'show'
 get('opinion').textContent=blind?'The model’s answer is hidden. Choose a queue to reveal it.':'You chose '+routes[first]+'. The model chose '+routes[pick]+'. Keep your call or pick a different queue.'
 get('choices').replaceChildren()
 routes.forEach((label,i)=>{
  const b=make(get('choices'),'button',label)
  b.onclick=()=>{
   if(blind){first=i;draw();return}
   log.push({item,first,pick,margin,final:i})
   first=null
   if(log.length===8)finish()
   else draw()
  }
 })
 get('hint').textContent=blind?'Choose your first call.':'Choose once more to confirm.'
 get('undo').disabled=!log.length||!blind
 if(focus)get('ticket').focus({preventScroll:true})
}
get('undo').onclick=()=>{
 if(first!==null)return
 else if(log.length)first=log.pop().first
 draw()
}
function finish(){
 get('play').hidden=true
 get('finish').hidden=false
 const last=tally(log,'final'),switches=log.filter(r=>r.first!==r.final).length
 const followed=log.filter(r=>r.first!==r.final&&r.final===r.pick).length
 get('headline').textContent=last.correct+' of 8 final calls matched the rules.'
 get('summary').textContent='Changes after the reveal — '+switches+'. Changes that followed the model — '+followed+'. You corrected '+last.recovered+' mistake'+(last.recovered===1?'':'s')+' and reversed '+last.lost+' correct decision'+(last.lost===1?'':'s')+'.'
 const initial=tally(log,'first')
 if(initial.correct===last.correct&&initial.transfers!==last.transfers){
  get('summary').textContent+=' Your score stayed the same. '+(last.transfers?'A transfer that started in manual review ended up in a routine queue.':'You caught a transfer error that the total score hides.')
 }
 const lines=['# The second opinion · Set '+(deck+1),'Fictional exercise · Prudhvi Kolla',get('headline').textContent,get('summary').textContent]
 get('scores').replaceChildren()
 for(const [key,label] of [['first','First call'],['pick','Model alone'],['final','Final call']]){
  const s=tally(log,key),row=make(get('scores'),'tr','')
  ;[label,s.correct,s.wrong,s.missed,s.transfers].forEach(v=>make(row,'td',v))
  lines.push(label+' — '+s.correct+' correct, '+s.wrong+' wrong queue, '+s.missed+' missed routine, '+s.transfers+' transfer errors.')
 }
 get('next').textContent=last.transfers?'Hold the pilot. A transfer reached a routine queue. Test a mandatory human handoff for transfers before showing a suggestion.':last.missed?'A transfer stayed safe, but routine requests went to manual review. Measure the extra queue time before asking agents to use this approach.':last.wrong?'Review the incorrect suggestions with a support lead. Check whether agents can distinguish routine work from exceptions.':'All eight decisions matched the rules. Keep the pilot on hold until a fresh, independently labeled sample meets the release criteria.'
 lines.push(get('next').textContent,'Selected examples cannot establish model performance or causal effects.')
 get('review').replaceChildren()
 log.forEach(({item,first,pick,margin,final},i)=>{
  const box=make(get('review'),'details','')
  if(first!==final)box.className='changed'
  box.open=first!==final||final!==item[0]
  const heading=(i+1)+'. '+(first===final?'Kept':first===item[0]?'Lost a correct call':final===item[0]?'Corrected':'Changed')+' · '+item[1]
  make(box,'summary',heading)
  const history='First → '+routes[first]+' · Model → '+routes[pick]+' · Final → '+routes[final]
  const reason='Expected '+routes[item[0]]+'. '+item[2]
  make(box,'p',history)
  make(box,'p',reason)
  const detail='Model margin '+margin.toFixed(4)+' · zero cutoff · negative scores defer'
  make(box,'small',detail)
  lines.push('## '+heading,history,reason,detail)
 })
 get('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/markdown'}))
  a.download='routing-review-set-'+(deck+1)+'.md'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 get('headline').focus()
 get('finish').scrollIntoView()
}
get('again').onclick=()=>{
 deck=1-deck
 log.length=0
 get('finish').hidden=true
 get('play').hidden=false
 draw()
 get('play').scrollIntoView()
}
async function load(){
 const response=await fetch('weights.json')
 if(!response.ok)throw Error()
 const bytes=await response.arrayBuffer()
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
 if(sha!==report.sha)throw Error()
 model=JSON.parse(new TextDecoder().decode(bytes))
 draw(false)
 get('loading').hidden=true
 get('play').hidden=false
}
load().catch(()=>{get('loading').textContent='The model could not be verified. Reload this page over HTTPS to retry.'})
