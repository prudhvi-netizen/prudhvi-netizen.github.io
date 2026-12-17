const el=id=>document.getElementById(id),keys=['quick','oldest','priority'],titles=['Shortest first','Oldest first','Old group first']
let list
function update(){
 const hrs=+el('hours').value,d=+el('days').value
 el('hoursOut').value=hrs;el('daysOut').value=d
 const runs=keys.map(p=>workload(openRows,hrs*60,d,p)),old=openRows.filter(x=>x[2]>=d).length
 const selected=keys.indexOf(el('pick').value)
 el('compare').innerHTML=runs.map((r,i)=>'<tr class="'+(i===selected?'selected':'')+'"><td>'+titles[i]+'</td><td>'+r.selected.length+'</td><td>'+r.overdue+'</td><td>'+(r.maxAge?r.maxAge+' days':'—')+'</td><td><div class="bar"><i style="width:'+100*(old-r.overdue)/(old||1)+'%"></i></div></td></tr>').join('')
 const [a,b,c]=runs
 el('decision').textContent='Grouping old records first leaves '+(a.overdue-c.overdue)+' fewer old records than the fastest policy. It clears '+(a.selected.length-c.selected.length)+' fewer records overall.'
 list=runs[selected].selected.map(r=>['Q'+String(r.id).padStart(5,'0'),forms[r.form],r.age,r.effort])
 el('preview').innerHTML=list.slice(0,5).map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('')
}
el('assume').textContent='Assumed minutes per form · '+forms.map((f,i)=>f+' '+[12,10,8,4,6,9][i]).join(', ')+'.'
for(const id of ['hours','days','pick'])el(id).oninput=update
el('reset').onclick=()=>{el('hours').value=8;el('days').value=90;el('pick').value='priority';update()}
el('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['id,form,age_days,assumed_minutes\n'+list.map(row=>row.join(',')).join('\n')],{type:'text/csv'}));a.download='review-'+el('pick').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
update()
