const get=id=>document.getElementById(id);
const fmt=n=>Number(n.toFixed(1)).toLocaleString('en-GB');
const inputs=[...document.querySelectorAll('input[type=number]')];
const rates=[{f:75/180,r:1},{f:74/180,r:1},{f:52/180,r:160/180}];
let exportText;
function draw(){
 const ok=inputs.every(e=>e.validity.valid&&e.value!=='');
 get('export').disabled=!ok;
 if(!ok){for(const id of ['demand','high','end','chart','hours','why','compare','value','priceLimit','caution'])get(id).replaceChildren();get('status').textContent='Correct the highlighted inputs to recalculate.';return}
 const p=Object.fromEntries(inputs.map(e=>[e.id,e.valueAsNumber]));
 p.share/=100;p.pattern=get('pattern').value;p.shift=get('shift').checked;
 const i=+get('policy').value,r=rates[i],sim=replay(p,r),other=replay({...p,shift:!p.shift},r),s=sim.rows;
 const currency=get('currency').value;
 const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency,maximumFractionDigits:2}).format(n);
 get('demand').textContent=fmt(sim.demand);get('high').textContent=fmt(sim.peak);get('end').textContent=fmt(sim.q);
 const top=Math.max(...s.flatMap(a=>[a.q,a.slots,a.incoming])),x=j=>48+65*j,y=v=>211-178*v/top;
 let graphic='';
 for(const h of [0,.5,1])graphic+='<line x1="14" x2="532" y1="'+y(top*h)+'" y2="'+y(top*h)+'" stroke="#43655f"/>';
 s.forEach((a,j)=>{graphic+='<rect x="'+(x(j)-19)+'" y="'+y(a.incoming)+'" width="38" height="'+(211-y(a.incoming))+'" fill="#c5ec9e" rx="3"><title>Hour '+(j+1)+': '+fmt(a.incoming)+' incoming</title></rect><text text-anchor="middle" x="'+x(j)+'" y="236" fill="white" font-size="14">H'+(j+1)+'</text>'});
 graphic+='<path d="'+s.map((a,j)=>(j?'L':'M')+(x(j)-31)+' '+y(a.slots)+'H'+(x(j)+31)).join('')+'" fill="none" stroke="#a8bafa" stroke-width="3"/>';
 graphic+='<polyline points="'+s.map((a,j)=>x(j)+','+y(a.q)).join(' ')+'" stroke="#ffb969" stroke-width="4" fill="none"/>';
 s.forEach((a,j)=>{graphic+='<circle cx="'+x(j)+'" cy="'+y(a.q)+'" r="5" fill="#ffbd6b" stroke="#10342f"/><text x="'+x(j)+'" y="'+(y(a.q)-11)+'" font-size="14" text-anchor="middle" stroke="#10342f" stroke-width="4" paint-order="stroke" fill="white">'+fmt(a.q)+'</text>'});
 get('chart').innerHTML=graphic;
 get('hours').innerHTML=s.map((a,j)=>'<tr>'+[j+1,a.seats,a.incoming,a.slots,a.q].map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('');
 const fail=sim.q>1e-6;
 get('status').textContent=r.r<1?'Hold · missed escalations':fail?'Hold · queue carries over':'Shadow pilot only';
 get('why').textContent=fmt(sim.slots)+' available slots. '+fmt(sim.idle)+' go unused during quiet hours. '+(r.r<1?'This setting missed 20 of 180 escalation decisions. Expected misses per shift: '+fmt(sim.missed)+'.':'Zero observed misses in 180 repeated escalation decisions. Only six distinct escalation endings were tested.');
 get('compare').textContent=(p.shift?'Without the shift change':'With the shift change')+', '+fmt(other.q)+' cases would remain at close. Both plans use '+p.staff*8+' staff hours.';
 get('value').textContent=money(sim.value);
 get('priceLimit').textContent=sim.ceiling<0?'Even a free service cannot recover setup costs at these inputs.':'Break-even fee per incoming ticket: '+currency+' '+sim.ceiling.toFixed(3)+'.';
 get('caution').textContent=(fail||r.r<1?'The proposed rollout fails the operating requirements. ':'')+'Treat this as potential capacity value. Validate actual hours and avoidable spending with finance.';
 exportText=['SIGNAL / PILOT DECISION','Prudhvi Kolla | Illustrative planning exercise',get('status').textContent,get('why').textContent,'Expected reviews: '+fmt(sim.demand)+' | Peak queue: '+fmt(sim.peak)+' | Closing queue: '+fmt(sim.q),get('compare').textContent,'Capacity after fees: '+money(sim.value),get('priceLimit').textContent,get('caution').textContent,'No realized savings. No live routing authorized.','Assumptions (share as fraction; six-minute default is specialist service, separate from triage)',JSON.stringify({...p,currency,cutoff:[.50,.52,.60][i],routineReferral:r.f,recall:r.r,arrivalShares:shapes[p.pattern]},null,2),'Hour,reviewers,incoming,slots,waiting',...s.map((a,j)=>[j+1,a.seats,a.incoming.toFixed(2),a.slots.toFixed(2),a.q.toFixed(2)].join(','))].join('\n');
}
document.querySelectorAll('input,select').forEach(e=>e.oninput=draw);
get('reset').onclick=()=>{inputs.forEach(e=>e.value=e.defaultValue);get('shift').checked=false;get('policy').value='1';get('pattern').value='peak';get('currency').value='GBP';draw()};
get('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportText],{type:'text/plain'}));a.download='Signal-pilot-decision.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};draw()
