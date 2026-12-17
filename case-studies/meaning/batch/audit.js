function parse(text,labels){
 text=text.replace(/^\uFEFF/,'')
 const rows=[]
 let field='',record=[],quote=false,closed=false
 function fail(){throw Error('Malformed CSV at record '+(rows.length+1))}
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(quote){
   if(c!=='"')field+=c
   else if(text[i+1]==='"'){field+='"';i++}
   else {closed=true;quote=false}
  }else if(c===','||c==='\n'||c==='\r'){
   if(record.length>=2||(rows.length>2000&&(record.length||field.trim())))fail()
   record.push(field.trim());field='';closed=false
   if(c!==','){
    if(record.length>1||record[0])rows.push(record)
    record=[]
   }
  }else if(closed)fail()
  else if(c==='"'){if(field)fail();quote=true}
  else field+=c
 }
 if(quote)fail()
 const header=rows.shift()
 if(header?.length!==2||header[0]!=='text'||header[1]!=='intent'||!rows.length||rows.length>2000)
  throw Error('Use the two columns text,intent and 1–2,000 labeled records.')
 return rows.map(([text,intent,...rest],i)=>{
  if(!text||rest.length||!labels.includes(intent))throw Error('Check message or label in record '+(i+2))
  return {text,intent}
 })
}
function evaluate(data,gate,veto){
 let correct=0,wrong=0,unknown=0
 const groups=new Map()
 const rows=data.map(r=>{
  const pass=Number.isFinite(r.margin)&&r.margin>=gate&&!(veto&&r.veto)
  const outcome=!pass?'Deferred':r.candidate===r.intent?'Correct':'Wrong'
  const g=groups.get(r.intent)||{name:r.intent,Correct:0,Wrong:0,Deferred:0}
  g[outcome]++;groups.set(r.intent,g)
  if(pass){
   if(r.candidate===r.intent)correct++
   else wrong++
   if(r.intent==='oos')unknown++
  }
  return {...r,outcome}
 })
 return {rows,correct,wrong,unknown,deferred:data.length-correct-wrong,groups:[...groups.values()].sort((a,b)=>b.Wrong-a.Wrong||b.Deferred-a.Deferred)}
}
function csv(a,t,v){
 return ['record,expected,candidate,runner_up,margin,gate,check_qualifiers,outcome',...a.rows.map((r,i)=>[i+1,r.intent,r.candidate,r.runner,r.margin,t,v,r.outcome].join(','))].join('\r\n')
}
if(typeof module!=='undefined')module.exports={parse,evaluate,csv}
