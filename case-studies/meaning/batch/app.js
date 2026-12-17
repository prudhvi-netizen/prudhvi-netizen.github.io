const $=id=>document.getElementById(id)
const sample=`text,intent
Will it rain?,weather
"Boston, tomorrow's weather",weather
Do I need an umbrella?,weather
What's my balance?,balance
How much cash is in my account?,balance
Text my mother,text
Please call Susan,make_call
Don't call my mom,oos
Where is my phone?,find_phone
Where's my mobile?,find_phone
What is on my calendar?,calendar
Cancel my gym membership,oos
Give me a bedtime story,oos`
let data,filter='',labels,classify,current
function save(name,text){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function draw(){
 const gate=+$('gate').value,v=$('veto').checked
 const a=evaluate(data,gate,v),n=a.correct+a.wrong
 $('gap').textContent=gate.toFixed(2)
 $('summary').textContent=n+' of '+data.length+' suggested · '+(n?(100*a.correct/n).toFixed(1)+'% precision':'No precision estimate')+' · '+a.wrong+' wrong, including '+a.unknown+' unknown · '+a.deferred+' deferred'
 $('chart').replaceChildren()
 for(const g of a.groups){
  const b=document.createElement('button'),total=g.Correct+g.Wrong+g.Deferred
  b.innerHTML='<span></span><span class="bar"><i style="width:'+100*g.Correct/total+'%"></i><i style="width:'+100*g.Wrong/total+'%"></i></span><span>'+g.Wrong+' wrong / '+total+'</span>'
  b.firstChild.textContent=g.name
  b.setAttribute('aria-pressed',g.name===filter)
  b.onclick=()=>{filter=filter===g.name?'':g.name;draw()}
  $('chart').append(b)
 }
 $('save').onclick=()=>save('decisions.csv',csv(a,gate,v))
 const entries=a.rows.filter(r=>(!filter||filter===r.intent)&&(!$('miss').checked||r.outcome==='Wrong'))
 $('filter').textContent=(filter||'All labels')+' · '+entries.length
 $('rows').replaceChildren()
 for(const r of entries.slice(0,100)){
  const tr=$('rows').insertRow();tr.className=r.outcome
  for(const x of [r.text,r.intent,r.candidate||'—',r.margin?.toFixed(3)??'—',r.outcome])tr.insertCell().textContent=x
 }
}
function run(text,title){
 data=parse(text,labels).map(r=>({...r,...classify(r.text)}))
 filter='';$('miss').checked=false
 $('msg').textContent=title;$('report').hidden=false;draw()
}
$('sample').onclick=()=>{current=null;$('gate').value='0.68';$('veto').checked=false;$('file').value='';run(sample,'Illustrative hand-written examples · 13 requests')}
$('file').onchange=async e=>{
 const file=current=e.target.files[0]
 if(!file)return
 try{
  if(file.size>1e6)throw Error('File exceeds 1 MB')
  $('report').hidden=true
  $('msg').textContent='Checking local file…'
  const bytes=await file.arrayBuffer()
  let text
  try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{throw Error('Save this CSV as UTF-8 and try again.')}
  if(current===file)run(text,'Local batch · '+file.name)
 }catch(err){if(current===file){$('msg').textContent=err.message;$('report').hidden=true}}
}
$('template').onclick=()=>save('sample.csv',sample)
$('gate').oninput=$('veto').onchange=$('miss').onchange=draw
$('reset').onclick=()=>{filter='';draw()}
verifiedModel('../meaning.bin').then(b=>{
 classify=loadIndex(b)
 labels=JSON.parse(new TextDecoder().decode(b.slice(4,4+new DataView(b).getUint32(0,true)))).labels.concat('oos')
 $('labels').textContent=labels.join(', ')
 $('file').disabled=$('sample').disabled=false
 $('sample').click()
}).catch(()=>{$('msg').textContent='Could not verify the model. Use HTTPS or localhost and reload. No predictions available.'})
