const $=id=>document.getElementById(id),label=i=>topics[i]?.title||'Human review',money=x=>'₹'+x.toLocaleString('en-IN'),fmt=x=>x.toFixed(2);
let filter=0,t=.4,current,hard,choice,matches,selected,logs=[],memo='',best;
const samples=[challenge[3].text,'I paid twice at the same shop after a UPI payment was pending','Only the shirt was refunded after I returned both items','Refund for an IPO mandate after I paid twice'];
function update(){
 t=+$('threshold').value/100;$('score').textContent=fmt(t);
 const u=$('review').valueAsNumber,w=$('wrong').valueAsNumber;
 if(![$('review'),$('wrong')].every(e=>e.value&&e.validity.valid)){
 $('policy').textContent='Enter valid positive costs.';['save','best','csv'].forEach(x=>$(x).disabled=true);return}
 ['save','best','csv'].forEach(x=>$(x).disabled=false);
 current=evaluate(t,u,w);hard=stress(t);
 const baseline=evaluate(0,u,w,true),manual=u*35;
 best=Array.from({length:101},(_,k)=>({k,...evaluate(k/100,u,w)})).sort((a,b)=>a.cost-b.cost||a.bad-b.bad||b.k-a.k)[0];
 const mistakes=hard.filter(bad),covered=hard.filter(x=>x.p!==5).length;
 $('metrics').innerHTML=[[current.sent+'/35','Auto-routed'],[current.held,'Needs review'],[current.bad,'Wrong queue']].map(([n,l])=>'<div><b>'+n+'</b><small>'+l+'</small></div>').join('');
 const max=Math.max(manual,baseline.cost,current.cost);
 $('bars').innerHTML=[['All manual',manual],['Always route',baseline.cost],['Your policy',current.cost]].map(([l,n],i)=>'<div class="bar '+(i===2?'active':'')+'"><span>'+l+'</span><i style="width:'+100*n/max+'%"></i><b>'+money(n)+'</b></div>').join('');
 $('policy').innerHTML='<p>Lowest modeled cost <b>'+money(best.cost)+'</b> at '+fmt(best.k/100)+' similarity.</p>';
 const verdict=mistakes.length?'Hold automation':covered<6?'Too little coverage':current.cost>=manual?'No cost advantage':'Consider a supervised pilot';
 $('gate').innerHTML='<p class="big">'+mistakes.length+' wrong out of '+covered+' routed</p><p>'+(12-covered)+' deferred to review. '+(mistakes.length?'Open a counterexample to see why the policy failed.':'A small sample cannot establish safety.')+'</p>';
 $('failure').textContent=mistakes.length?'Inspect a failure ↓':'Inspect a challenge ↓';
 $('decision').innerHTML='<b>'+verdict+'</b><br>Demo rule: no challenge errors, at least 6 of 12 routed and lower development cost than manual review.';
 memo=verdict+'. At '+fmt(t)+' similarity, '+current.sent+' of 35 development tickets route automatically, including '+current.bad+' mistakes. The policy costs '+money(current.cost)+' versus '+money(manual)+' for manual triage. On the separate challenge set, '+mistakes.length+' of '+covered+' automatic decisions are wrong. '+(mistakes.length?'Collect intent labels for ambiguous messages before widening coverage.':'Check coverage and costs on fresh, independently labeled traffic.');
 $('memo').textContent=memo;table();trace(false)
}
function bad(x){return x.p!==5&&x.p!==x.label}
function table(){
 const all=[...hard,...current.rows],rows=[hard,current.rows,all.filter(bad),all.filter(x=>x.p===5)][filter];
 [...$('filters').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===filter));
 $('list').replaceChildren();
 for(const x of rows){const row=$('list').insertRow(),b=document.createElement('button');if(bad(x))row.className='error';b.textContent=x.text;b.onclick=()=>loadTicket(x.text);row.insertCell().append(b);for(const v of [label(x.label),label(x.p),fmt(x.m[0].score)])row.insertCell().textContent=v}
 if(!rows.length)$('list').insertRow().insertCell().textContent='No examples in this view.'
}
function loadTicket(text){$('query').value=text;trace();$('inspect').scrollIntoView()}
function trace(reset=true){
 matches=classify($('query').value);choice=route(matches,t);if(reset||selected===undefined)selected=matches[0].i;
 $('route').textContent='Proposed: '+label(choice)+' · Best match '+fmt(matches[0].score)+' · Margin '+fmt(matches[0].score-matches[1].score);
 if(reset)$('override').value=choice;
 $('record').disabled=!$('query').value.trim();graph()
}
function graph(){
 let lines='',nodes='';
 matches.forEach((m,j)=>{
 const y=30+j*63,color=m.i===selected?'#d6f6a9':'#244e46';
 lines+='<path d="M88 156 C122 156 105 '+y+' 149 '+y+'" stroke="'+(m.i===selected?'#c8eda2':'#76a89c')+'" fill="none" stroke-width="'+(1+m.score*7)+'" '+(!m.score?'stroke-dasharray="3 6"':'')+'/>';
 if(!j)lines+='<path d="M353 '+y+' C390 '+y+' 365 156 409 156" stroke="#ffd58a" fill="none" stroke-width="3"/>';
 nodes+='<g class="node" role="button" tabindex="0" aria-label="Inspect '+label(m.i)+'" data-idx="'+m.i+'"><rect x="149" y="'+(y-24)+'" width="204" height="48" rx="9" fill="'+color+'"/><text x="251" y="'+(y-3)+'" text-anchor="middle" fill="'+(m.i===selected?'#102f2b':'white')+'">'+label(m.i)+'<tspan x="251" dy="18">'+fmt(m.score)+'</tspan></text></g>'
 });
 $('graph').innerHTML=lines+'<circle cx="47" cy="156" r="41" fill="#326057"/><text x="47" y="161" fill="white" text-anchor="middle">Ticket</text><rect x="406" y="126" width="103" height="60" rx="10" fill="#ffd58a"/><text x="457" y="151" text-anchor="middle">'+(choice===5?'Human':'Suggest')+'<tspan x="457" dy="19">'+(choice===5?'review':'queue')+'</tspan></text>'+nodes;
 $('graph').querySelectorAll('g').forEach(g=>{g.onclick=()=>{selected=+g.dataset.idx;graph()};g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick();$('graph').querySelector('[data-idx="'+selected+'"]').focus()}}});
 let x=topics[selected],m=matches.find(x=>x.i===selected);
 $('evidence').innerHTML='<div class="eyebrow">Inspecting · '+x.firm+' study</div><h3>'+x.title+'</h3><small>Nearest fictional example</small><p>“'+m.text+'”</p><div id="chosen">Shared terms · '+(m.common.join(', ')||'None')+'</div><p><b>Risk</b> · '+x.risk+'</p><p>'+x.action+'</p><details><summary>How to test it</summary>'+x.test+'<p>Measure: '+x.metric+'</p></details><a href="../'+x.slug+'/">Prototype ↗</a> · <a href="../'+x.slug+'/'+x.paper+'.pdf">Paper ↗</a>';
}
function save(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('override').innerHTML=[0,1,2,3,4,5].map(i=>'<option value="'+i+'">'+label(i)+'</option>').join('');
$('record').onclick=()=>{logs.push([$('query').value,label(choice),label(+$('override').value)]);$('history').textContent=logs.length+(logs.length===1?' review':' reviews')+' recorded for this session. Last decision: '+logs.at(-1)[2]+'. Included in the downloaded memo.'};
$('query').oninput=()=>trace();$('analyze').onclick=()=>trace();
$('failure').onclick=()=>loadTicket((hard.find(bad)||hard[0]).text);
['event','double','partial','mix'].forEach((id,i)=>$(id).onclick=()=>loadTicket(samples[i]));
[...$('filters').children].forEach((b,i)=>b.onclick=()=>{filter=i;table()});
['threshold','review','wrong'].forEach(id=>$(id).oninput=update);
$('best').onclick=()=>{$('threshold').value=best.k;update()};
$('reset').onclick=()=>{$('threshold').value=40;$('review').value=50;$('wrong').value=400;update()};
$('save').onclick=()=>save('signal-decision.txt','text/plain',['SIGNAL / RELEASE DECISION','Synthetic exercise · Prudhvi Kolla',memo,'Assumed review cost: ₹'+$('review').value+' / Wrong queue: ₹'+$('wrong').value,'Reviewer rationale', $('note').value,'Challenge errors',...hard.filter(bad).map(x=>x.text+' | expected '+label(x.label)+' | proposed '+label(x.p)),'Session reviews: message | model | reviewer',...logs.map(l=>l.join(' | ')),'Shadow test: obtain fresh independent labels and check handling time, accuracy and unresolved cases before enabling suggestions.'].join('\n\n'));
$('csv').onclick=()=>save('signal-evaluation.csv','text/csv',['set,message,expected,proposed,similarity,threshold',...[current.rows,hard].flatMap((group,k)=>group.map(x=>[k?'challenge':'development',x.text,label(x.label),label(x.p),x.m[0].score,t].map(s=>JSON.stringify(s)).join(',')))].join('\n'));
$('query').value=samples[0];update();trace()

function compareStudy(){
 const cost=$('expense'),routine=$('owner').selectedIndex===1;
 const out=$('contrast');out.replaceChildren();
 if(!cost.value||!cost.validity.valid){$('takeaway').textContent='Use a whole number between 1 and 100,000.';return}
 const options=researchRows.map(([name,t,sent,errors,routedRefund])=>{
 const wrong=errors-Number(routine&&routedRefund);
 return [name,fmt(t),sent,wrong,(12-sent)*50+wrong*cost.valueAsNumber]
 });
 options.push(['Review all','—',0,0,600]);
 const min=Math.min(...options.map(o=>o[4]));
 for(const row of options){const tr=out.insertRow();if(row[4]===min)tr.style.background='#e6f3dc';row.forEach((v,i)=>tr.insertCell().textContent=i===4?money(v):v)}
 $('takeaway').textContent='Lowest cost: '+options.filter(o=>o[4]===min).map(o=>o[0]).join(' and ')+' at '+money(min)+'. '+(routine?'Only the label changed. Confirm ownership with operations before changing the benchmark.':'The original labels require escalation. A lower cost alone cannot authorize automatic routing.')
}
$('expense').oninput=compareStudy;$('owner').onchange=compareStudy;compareStudy()

$('denial').onclick=()=>loadTicket('I never approved a new IPO mandate');
$('neutral').onclick=()=>loadTicket('I recently approved a new IPO mandate');
