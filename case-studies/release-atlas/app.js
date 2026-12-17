const $=id=>document.getElementById(id)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=x=>Number(x.toFixed(2))
let key,s,report,choice,results,sim=false
const headings=['Customer problem','Product design','Baseline results','Sensitivity','Pilot design','Release decision']
function graph(edges){
 const cols=['service','flow','test','metric'],items=cols.map(c=>[...new Set(edges.map(e=>e[c]))])
 const n=Math.max(...items.map(a=>a.length),1),h=n*68+50
 const y=(i,v)=>34+(h-34)*(items[i].indexOf(v)+.5)/items[i].length
 let g='<svg role="img" aria-label="Services connected to customer workflows, checks and metrics" viewBox="0 0 880 '+h+'">'
 const seen=new Set()
 for(let e of edges)for(let i=0;i<3;i++){
 const a=e[cols[i]],b=e[cols[i+1]],id=JSON.stringify([i,a,b])
 if(seen.has(id))continue
 seen.add(id)
 let x=222*i+192,u=y(i,a),v=y(i+1,b)
 g+='<path fill="none" stroke="#81a69e" stroke-width="2" d="M'+x+' '+u+' C'+(x+18)+' '+u+' '+(x+12)+' '+v+' '+(x+30)+' '+v+'"/>'
 }
 items.forEach((list,i)=>{
 let x=i*222
 g+='<text x="'+x+'" y="22" font-size="12" fill="#496861">'+['SERVICE','CUSTOMER ACTION','CHECK','METRIC'][i]+'</text>'
 for(let v of list){
 let state=i===2?edges.find(e=>e.test===v).state:'',color=({pass:'#c8f0d7',fail:'#ffd4ca',missing:'#ffebbe'})[state]||'#e8f0ee'
 g+='<g transform="translate('+x+','+y(i,v)+')"><title>'+esc(v)+'</title><rect y="-22" width="192" height="44" rx="8" fill="'+color+'"/><text x="9" y="'+(state?-1:5)+'" fill="#173539" font-size="14">'+esc(v.length>21?v.slice(0,19)+'…':v)+'</text><text x="9" y="14" font-size="11">'+state.toUpperCase()+'</text></g>'
 }
 })
 $('graph').innerHTML=g+'</svg>'
}
function draw(){
 try{
 report=inspect($('files').value,JSON.parse($('map').value),JSON.parse($('proof').value))
 $('save').disabled=false
 $('verdict').textContent=report.verdict+(sim?' · simulated':'')
 $('count').textContent=report.files.length+' files · '+report.gaps.length+' of '+report.checks.length+' checks unresolved'
 graph(report.edges)
 $('unknown').textContent=report.unknown.map(f=>{let hit=suggest(f,JSON.parse($('map').value));return 'Unmapped · '+f+(hit?' · Possible workflow '+hit.row[2]+' ('+hit.similarity.toFixed(2)+' cosine similarity). Confirm with '+hit.row[4]+'.':' · No close text match.')}).join(' / ')
 $('actions').innerHTML=report.checks.map((t,i)=>{
 const e=report.edges.filter(e=>e.test===t),a=e[0]
 return '<div class="row"><span>'+esc([...new Set(e.map(v=>v.owner+' / '+v.test))].join(', '))+'</span><select aria-label="'+esc(t)+'">'+['missing','fail','pass'].map(v=>'<option '+(v===a.state?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'
 }).join('')
 $('actions').querySelectorAll('select').forEach((el,i)=>el.onchange=()=>{
 $('proof').value=JSON.stringify({...JSON.parse($('proof').value),[report.checks[i]]:el.value});sim=true;draw()})
 }catch(e){report=null;$('save').disabled=true;$('verdict').textContent='Check inputs';$('unknown').textContent=e.message;for(let id of ['graph','count','actions'])$(id).textContent=''}
}
function compare(){
 const x=+$('slider').value
 $('label').textContent=s.knob+' · '+x
 results=s.policies.map((p,i)=>score(s,x,i))
 const scale=Math.max(1,...results.map(r=>Math.abs(r.total)))
 $('bars').innerHTML='<b>'+s.metric+' · '+(s.higher?'higher':'lower')+' is better</b>'+results.map((r,i)=>'<div class="row"><button aria-pressed="'+(choice===i)+'">'+s.policies[i]+'</button><span><b>'+r.total+'</b> &nbsp; / &nbsp; '+r.harm+' '+s.unit+'</span></div><div class="bar"><div style="width:'+Math.abs(r.total)*100/scale+'%;background:'+(r.total<0?'#ba4c31':'#27816d')+'"></div></div>').join('')
 $('bars').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{choice=i;compare()})
 let best=(s.higher?Math.max:Math.min)(...results.map(r=>r.total))
 $('trade').textContent='Best on this measure · '+s.policies.filter((_,i)=>results[i].total===best).join(' / ')+'. Select a policy to inspect its inputs. Bars show magnitude, red indicates a loss.'
 $('rows').innerHTML='<table><caption>'+s.policies[choice]+'</caption><thead><tr>'+s.fields.map(f=>'<th>'+f+'</th>').join('')+'</tr></thead><tbody>'+results[choice].rows.map(row=>'<tr>'+row.map(v=>'<td>'+(typeof v==='number'?money(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function loadProject(){
 key=Object.hasOwn(studies,location.hash.slice(1))?location.hash.slice(1):'chargebee'
 s=studies[key];choice=1;sim=true;$('project').value=key
 $('context').textContent=s.company+' · Fictional release scenario. Trace the change from code to customer outcome. Edit the evidence below.'
 const m=maps[key]
 $('map').value=JSON.stringify(m).replaceAll('],[','],\n[')
 $('files').value=m[0][0]+'model.py\n'+m[3][0]+'policy.ts'
 $('proof').value=JSON.stringify({[m[0][3]]:'pass',[m[1][3]]:'fail'})
 $('question').textContent=s.title
 ;[$('slider').min,$('slider').max,$('slider').value]=s.range
 $('detail').textContent=s.detail+' These figures are independent of check status.'
 $('paper').innerHTML='<a href="'+key+'.pdf">Read the research note (PDF)</a> · <a href="'+s.source+'">[1] '+s.ref+'</a><p>Analysis at the original setting of '+s.range[2]+'.</p>'+briefs[key].map((t,i)=>'<h3>'+headings[i]+'</h3><p>'+t+'</p>').join('')
 draw();compare()
}
function download(name,txt){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('save').onclick=()=>{if(report)download('release-review.txt',[
 'RELEASE ATLAS / '+report.verdict,'Self-reported checks. No CI verification.'+(sim?' Simulated evidence.':''),...report.unknown.map(f=>'Assign an owner and map '+f),
 ...report.edges.map(e=>[e.file,e.service,e.flow,e.test,e.state,e.owner,e.metric].join(' → ')),
 ...report.gaps.map(t=>'Action: '+[...new Set(report.edges.filter(e=>e.test===t).map(e=>e.owner))].join(', ')+' to attach a passing run for '+t+' on the proposed revision.'),
 '',s.company+' / separate synthetic scenario',s.knob+' = '+$('slider').value,...results.map((r,i)=>s.policies[i]+' / '+s.metric+' = '+r.total+' / '+r.harm+' '+s.unit),'Human release approval required.'].join('\n'))}
$('csv').onclick=()=>download(key+'.csv',[['Policy',s.knob,...s.fields],...results.flatMap((r,i)=>r.rows.map(row=>[s.policies[i],$('slider').value,...row.map(v=>typeof v==='number'?money(v):v)]))].map(row=>row.join(',')).join('\n'))
$('project').innerHTML=Object.entries(studies).map(([k,v])=>'<option value="'+k+'">'+v.company+'</option>').join('')
$('project').onchange=()=>location.hash=$('project').value
window.onhashchange=loadProject
$('slider').oninput=compare
$('reset').onclick=loadProject
$('fix').onclick=()=>{if(report){sim=true;$('proof').value=JSON.stringify(Object.fromEntries(report.checks.map(t=>[t,'pass'])));draw()}}
for(let id of ['files','map','proof'])$(id).oninput=()=>{if(id!=='proof'){$('proof').value='{}';sim=false}draw()}
loadProject()
