const el=id=>document.getElementById(id)
const form=el('inputs')
el('table').innerHTML=[[80,0,6],[80,40,2],[60,170,8],[80,60,3]].map((row,i)=>
 '<tr><th>W'+(i+1)+'</th>'+row.map((v,j)=>'<td><input type="number" aria-label="Week '+(i+1)+' '+['demand','arrivals','rush price'][j]+'" min="'+(j===2?1:0)+'" max="'+[200,9999,99][j]+'" value="'+v+'" required></td>').join('')+'<td></td><td></td></tr>').join('')
const rows=[...el('table').rows]
let csv,minimum
function render(){
 const [stock,budget,target,...v]=[...form.querySelectorAll('input')].map(e=>e.valueAsNumber)
 const weeks=rows.map((_,i)=>v.slice(i*3,i*3+3))
 const valid=form.checkValidity()&&weeks.some(([d])=>d>0)
 el('error').textContent=valid?'':'Check inputs. Use whole numbers, demand 0–200 with some demand overall, prices 1–99, stock and arrivals 0–9999, budget 0–99999 and target 1–100.'
 el('export').disabled=el('fund').disabled=el('report').hidden=!valid
 rows.forEach(r=>{r.cells[4].textContent=r.cells[5].textContent='–'})
 if(!valid)return
 const p=plan({stock,budget,target,weeks})
 minimum=p.minimum
 const pct=n=>(100*n/p.demand).toFixed(1)+'%'
 el('metrics').innerHTML='<div class="row">'+[['Pooled fill',pct(Math.min(p.demand,p.supply))],['Weekly fill',pct(p.demand-p.missed)],['After rush',pct(p.demand-p.missed+p.units)],['Rush cost','$'+p.cost]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
 el('headline').textContent=p.units+' of '+p.missed+' lost sales recovered'
 el('chart').innerHTML=p.gaps.map((g,i)=>{
  let q=p.orders[i],base=Math.max(...p.gaps,1)
  rows[i].cells[4].textContent=q
  rows[i].cells[5].textContent=g-q
  return '<div class="chart">W'+(i+1)+'<div class="track"><i class="saved" style="width:'+100*q/base+'%"></i><i class="lost" style="width:'+100*(g-q)/base+'%"></i></div><span>'+q+' of '+g+' saved</span></div>'
 }).join('')
 el('result').textContent=(minimum>budget?'Short by $'+(minimum-budget)+'. ':'Target met. ')+'Minimum cost for '+target+'% fill is $'+minimum+'. Ending stock is '+p.stock+' units.'
 csv=['week,demand,arrivals,rush_price,rush_units,unmet,rush_cost,opening_stock_w1,budget,target_pct',...weeks.map((w,i)=>[i+1,...w,p.orders[i],p.gaps[i]-p.orders[i],p.orders[i]?40+w[2]*p.orders[i]:0,stock,budget,target].join(','))].join('\r\n')
}
form.oninput=render
form.onreset=()=>setTimeout(render,0)
form.onsubmit=e=>e.preventDefault()
el('fund').onclick=()=>{form.querySelectorAll('input')[1].value=minimum;render()}
el('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
 a.download='supply-plan.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
render()
