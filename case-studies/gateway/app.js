const $=id=>document.getElementById(id)
const usd=n=>'$'+n.toFixed(4)
let csv
function render(){
  const config={outage:+$('outage').value,deadline:+$('deadline').value,loss:+$('loss').value,shared:$('shared').checked}
  $('outageV').textContent=config.outage+'%'
  $('deadlineV').textContent=config.deadline+' ms'
  $('lossV').textContent=config.loss.toFixed(2)+'¢'
  const results=policies.map((_,i)=>replay(config,i))
  const winner=[...results].sort((a,b)=>a.total-b.total||a.calls-b.calls)[0]
  const direct=results[0], recovered=direct.miss-winner.miss
  $('result').innerHTML='<small>LOWEST MODELED COST</small><h2>'+winner.name+' · '+usd(winner.total)+'</h2><p><b>'+winner.good+' on time</b> out of 2,000. '+(recovered>0?'Compared with direct routing, this saves '+recovered+' requests for '+usd((winner.bill-direct.bill)/recovered)+' additional API spend per rescue.':winner===direct?'Under these assumptions, paying for retries or backup calls offers no net cost advantage.':'Check deadline misses before accepting cheaper service.')+(results.every(r=>r.good===0)?' No policy here restores acceptable service.':'')+'</p>'
  $('rows').innerHTML=results.map(r=>'<tr class="'+(r===winner?'win':'')+'">'+[r.name,r.calls,(r.good/20).toFixed(2)+'%',r.miss,usd(r.bill),usd(r.total)].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')
  $('chart').innerHTML=results.map(r=>r.name+'<div class="line">'+r.timeline.map((t,i)=>'<i title="Group '+(i+1)+' · '+t.miss+' missed" class="'+(t.down?'down':'')+'" style="'+(t.miss?'background:rgba(211,75,19,'+(.3+.7*t.miss/20)+')':'')+'"></i>').join('')+'</div>').join('')
  csv=[['policy','outage_pct','deadline_ms','loss_cents','shared','group','outage','calls','misses','api_usd','total_usd'],...results.flatMap(r=>r.timeline.map((t,i)=>[r.name,...Object.values(config),i+1,t.down,t.calls,t.miss,(t.cost/1000).toFixed(6),(t.cost/1000+t.miss*config.loss/100).toFixed(6)]))].map(r=>r.join(',')).join('\n')
}
document.querySelectorAll('input').forEach(el=>el.oninput=render)
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
  a.download='outage-replay.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
render()
