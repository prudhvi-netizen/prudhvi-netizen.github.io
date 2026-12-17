const el=id=>document.getElementById(id),money=x=>'₹'+Math.round(x).toLocaleString('en-IN'),fmt=x=>Number(x.toFixed(2)),cache={};
const opts=(id,arr)=>arr.forEach((v,i)=>el(id).add(new Option(v,i)));
opts('domain',topics.map(t=>t.title));opts('policy',policyNames);opts('frame',frames.map(x=>x[1]));
let memo='';
function render(){
 const split=el('split').value,t=+el('cut').value/100,idx=+el('policy').value;
 const inputs=['mix','cap','rate','harm'].map(el),valid=inputs.every(e=>e.value!==''&&e.validity.valid);
 el('export').disabled=!valid;
 if(!valid){el('verdict').textContent='Check the inputs';for(const k of ['rows','result','why','bill','load','miss','frontier','fronttext','diagnosis','example','basis'])el(k).textContent='';el('track').hidden=true;return}
 el('track').hidden=false;
 const [percent,cap,rate,harm]=inputs.map(e=>e.valueAsNumber),share=percent/100;
 if(!cache[split])cache[split]=split==='paired'?pairedAudit():audit(split);
 const raw=cache[split],rows=candidate(raw,t),n=rows.length/2;
 function calc(r,i){const a=breakdown(r,i);const w=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v*30/n]));return {...a,...project(w,share,rate,harm,cap)}}
 const values=policyNames.map((_,i)=>calc(rows,i)),p=values[idx];
 el('val').textContent=t.toFixed(2);el('verdict').textContent=p.miss?'Hold · missed cases':p.over?'Hold · insufficient capacity':'Shadow pilot only';
 el('load').textContent=fmt(p.held);el('miss').textContent=fmt(p.exposed);el('fill').style.width=p.held/10+'%';el('limit').style.left=cap/10+'%';
 el('why').textContent=(p.over?fmt(p.held-cap)+' additional review slots needed daily. ':fmt(cap-p.held)+' review slots remain. ')+(p.miss?p.miss+' of '+n+' escalation decisions were missed.':'No misses in this test. Fresh messages still need independent review.');
 el('bill').textContent=money(p.cost)+' per day before infrastructure and backlog costs.';
 el('basis').textContent=(split==='paired'?'360 evaluations of 60 messages across 36 balanced folds. ':split==='topic'?'Five topic folds reuse the same endings across training and test. ':'Twelve folds withhold all five examples of one ending at a time. ')+'The daily projection adjusts the class mix to '+percent+'% escalations.';
 el('rows').innerHTML=values.map((v,i)=>'<tr class="'+(idx===i?'pick':'')+'"><td>'+policyNames[i]+'</td><td class="'+(v.miss?'bad':'')+'">'+v.miss+' / '+n+'</td><td>'+v.ordinaryReview+' / '+n+'</td><td>'+fmt(v.held)+'</td><td>'+money(v.cost)+'</td><td class="'+(v.over?'bad':'')+'">'+(v.over?'No':'Yes')+'</td></tr>').join('');
 const both=values[3],single=values[2];
 el('result').textContent='Adding the phrase screen to the learned screen catches '+(single.miss-both.miss)+' more escalation decisions and adds '+(both.ordinaryReview-single.ordinaryReview)+' routine reviews in these folds.';
 const sweep=Array.from({length:101},(_,j)=>calc(candidate(raw,j/100),3)),zero=sweep.filter(x=>!x.miss),low=Math.min(...zero.map(v=>v.held)),feasible=zero.filter(x=>!x.over).length;
 const X=v=>44+v*.35,Y=v=>207-v*180/Math.max(1,percent*10);
 el('frontier').innerHTML='<rect x="44" y="27" width="'+cap*.35+'" height="180" fill="#e8f4ea"/><path d="M44 27V207H394" stroke="#53665e" fill="none"/><path d="M'+X(cap)+' 27V207" stroke="#527460" stroke-dasharray="3 3"/><g font-size="12" fill="#193e33"><text x="44" y="16">Missed cases per day</text><text x="38" y="34" text-anchor="end">'+fmt(Math.max(1,percent*10))+'</text><text x="29" y="210">0</text><text x="44" y="226">0</text><text x="362" y="226">1000</text><text x="137" y="246">Daily reviews</text></g>'+sweep.map(v=>'<circle cx="'+X(v.held)+'" cy="'+Y(v.exposed)+'" r="3.5" fill="'+(v.miss?'#b55333':'#11674c')+'"/>').join('')+'<circle cx="'+X(both.held)+'" cy="'+Y(both.exposed)+'" r="8" stroke="#1b58ac" stroke-width="2.5" fill="none"/>';
 el('fronttext').textContent=feasible+' of 101 combined cutoffs fit both constraints. The least demanding cutoff with no test misses needs '+fmt(low)+' reviews per day.';
 const r=rows.find(q=>q.f===+el('frame').value&&q.d===+el('domain').value);
 el('example').textContent=r.text;el('diagnosis').textContent='Expected: '+(r.y?'specialist review':'routine routing')+'. Phrase match: '+(guard(r.text)?'yes':'no')+'. Learned score: '+r.score.toFixed(3)+'. Decision: '+(r.actions[idx]===5?'review':topics[r.actions[idx]].title)+'.';
 memo=['SIGNAL / Prudhvi Kolla / Synthetic policy review',el('verdict').textContent,el('basis').textContent,'Policy: '+policyNames[idx]+' | Learned cutoff: '+t+' | Slots: '+cap+' | Review: ₹'+rate+' | Miss: ₹'+harm,el('why').textContent,el('bill').textContent,el('fronttext').textContent,'Decision: keep manual routing pending independent testing. These are constructed messages and illustrative costs.'].join('\n\n')
}
function reset(){for(const [id,v] of Object.entries({policy:3,cut:50,split:'wording',mix:2,rate:50,harm:2000,cap:300,domain:0,frame:7}))el(id).value=v;render()}
document.querySelectorAll('input,select').forEach(e=>e.oninput=render);el('reset').onclick=reset;el('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([memo],{type:'text/plain'}));a.download='Signal-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};reset();
