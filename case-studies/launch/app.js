const el=id=>document.getElementById(id),fmt=x=>x.toLocaleString('en-US'),ids=['slots','limit','penalty']
function draw(){
 const params=Object.fromEntries(ids.map(k=>[k,+el(k).value]))
 const {best,options,extra,safestFit}=decide(params),r=best||safestFit
 el('cap').value=fmt(params.slots);el('err').value=fmt(params.limit);el('loss').value=params.penalty+'×'
 el('mode').textContent=best?'LOWEST MODELED COST':'HOLD / NO FEASIBLE POLICY'
 el('decision').textContent=best?(r.gap==='manual'?'Keep manual review':'Test a score gap of '+r.gap):'Short by '+fmt(extra)+' review slots'
 const groups=[['Correct',r.correct,'#c6efa4'],['Wrong',r.wrong,'#ffb499'],['Review',r.review,'#a5d5f9']]
 el('graph').innerHTML='<svg viewBox="0 0 482 178" role="img" aria-label="Routing split for '+r.gap+'"><g fill="white" font-family="system-ui"><text x="4" y="83" font-size="25">5,500</text><text x="4" y="106" font-size="15">requests</text>'+groups.map(([k,v,c],i)=>{
 const y=28+i*60
 return '<path d="M92 89 C180 89 174 '+y+' 267 '+y+'" fill="none" stroke="'+c+'" opacity=".8" stroke-width="'+(v?2+33*v/5500:0)+'"/><text x="282" y="'+(y+6)+'" font-size="18">'+k+'</text><text x="474" text-anchor="end" y="'+(y+6)+'" font-size="23" fill="'+c+'">'+fmt(v)+'</text>'
 }).join('')+'</g></svg>'
 const diff=5500-r.cost
 el('reason').textContent=best?'This mix costs '+fmt(r.cost)+' units, '+fmt(Math.abs(diff))+(diff>=0?' below':' above')+' the full manual estimate.'+(params.slots<5500?' The team lacks capacity for full manual review.':''):'The smallest queue within the error limit still needs '+fmt(r.review)+' reviews. The diagram shows that scenario. Reduce pilot volume before relaxing the error limit.'
 el('buffer').textContent=best?'At this setting, '+fmt(r.reviewSlack)+' review slots remain. '+(r.correct>r.errorSlack?'With review volume fixed, '+fmt(r.errorSlack+1)+' additional wrong routes would exceed the limit.':r.accepted?'The error limit covers every local suggestion.':'All requests go to people.'):'Even the smallest eligible queue exceeds capacity by '+fmt(extra)+' slots. Other thresholds may need more.'
 const cells=options.map(x=>[x.gap,x.correct,x.wrong,x.review,x.cost,x.reasons.join(' + ')||(x===best?'Lowest cost':'Fits')])
 el('rows').innerHTML=cells.map((a,i)=>'<tr class="'+(options[i]===best?'best':'')+'"><td>'+a.map(v=>typeof v==='number'?fmt(v):v).join('</td><td>')+'</td></tr>').join('')
 el('export').onclick=()=>{
 const msg=['# Launch review',el('decision').textContent,el('reason').textContent,el('buffer').textContent,'Available reviews / '+params.slots+' · Error limit / '+params.limit+' · Error cost / '+params.penalty,'Gap | Correct | Wrong | Review | Cost | Status','---|---|---|---|---|---',...cells.map(a=>a.join(' | ')),'Read-only pilot only. Validate on a fresh sample. No production savings measured.','https://prudhvi-netizen.github.io/case-studies/launch/']
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([msg.join('\n')],{type:'text/plain'}));a.download='launch-review.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
for(const id of ids)el(id).oninput=draw
el('reset').onclick=()=>{ids.forEach((n,i)=>el(n).value=[2500,100,20][i]);draw()}
el('tight').onclick=()=>{el('slots').value=1600;draw()}
el('risk').onclick=()=>{el('penalty').value=100;draw()}
draw()
