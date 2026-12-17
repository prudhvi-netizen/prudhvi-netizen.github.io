const results=[[0.0, 4051, 1449, 1000], [0.15, 3917, 563, 338], [0.3, 3770, 305, 164], [0.5, 3501, 166, 85], [0.68, 3191, 90, 51], [0.75, 3059, 72, 37], [1.0, 2487, 37, 19], [1.25, 1788, 16, 9], [1.5, 1078, 12, 7]]
const el=id=>document.getElementById(id)
const examples=[
 ['What is the weather tomorrow?','Is it going to rain?'],
 ['I want to cancel subscription','I want to cancel premimum'],
 ['I lost my phone',"I can't find my phone"],
 ['Call my mom',"Don't call my mom"],
 ['How much cash is in my account?','Read me my balance']
]
let classify
function update(){
 if(!classify)return
 const [a,b]=['a','b'].map((id,i)=>{
  let r=classify(el(id).value)
  el(i?'right':'left').textContent=r.reason||r.candidate+' · gap '+r.margin.toFixed(3)+' · second choice '+r.runner
  return r
 })
 const same=a.candidate===b.candidate
 el('verdict').textContent=a.reason||b.reason?'Defer · Try a short English request.':a.veto||b.veto?'Check meaning · A qualifier or negation can reverse the request.':!a.accepted||!b.accepted?(same?'Same leading category, insufficient evidence.':'Uncertain match.')+' Ask for clarification.':same?'Shared topic · '+a.candidate+'. Preserve both original messages.':'Different leading topics. Keep the requests separate.'
}
document.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 ;[el('a').value,el('b').value]=examples[btn.dataset.i]
 document.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===btn))
 update()
})
for(const id of ['a','b'])el(id).oninput=()=>{document.querySelectorAll('button').forEach(x=>x.removeAttribute('aria-pressed'));update()}
function replay(){
 let [gap,c,w,o]=results[+el('gate').value],k=+el('penalty').value,n=c+w,delta=n-w*k
 for(let [id,v] of Object.entries({gap,correct:c,wrong:w,pass:5500-n}))el(id).textContent=v.toLocaleString('en-US')
 el('green').style.width=c/55+'%'
 el('red').style.width=w/55+'%'
 el('explain').textContent=(100*c/n).toFixed(1)+'% of suggestions are correct. '+o+' of 1,000 unfamiliar requests still receive a known label.'
 el('economics').textContent='At '+k+' calls per error, this policy '+(delta>=0?'saves ':'costs ')+Math.abs(delta).toLocaleString('en-US')+' call equivalents versus sending everything upstream. Break-even at '+(n/w).toFixed(1)+' calls per error.'
}
el('gate').oninput=el('penalty').oninput=replay
replay()
el('matrix').innerHTML='<i class="ok"></i>'.repeat(501)+'<i class="skip"></i>'.repeat(498)+'<i class="bad"></i>'
verifiedModel('meaning.bin').then(bytes=>{classify=loadIndex(bytes);update()}).catch(()=>el('verdict').textContent='Could not verify the model. Use HTTPS or localhost and reload. No predictions available.')
