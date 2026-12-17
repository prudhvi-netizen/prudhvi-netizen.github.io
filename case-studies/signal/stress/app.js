const byId=id=>document.getElementById(id)
const controls=[
 ['volume','Daily messages',100,3000,50,1000],
 ['spread','Volume swing ±%',5,80,5,30],
 ['staff','Reviewers on duty',3,40,1,6],
 ['minutes','Minutes per review',1,20,.5,6],
 ['share','True escalation share %',1,30,1,2],
 ['f','False-positive rate %',1,80,.01,41.67],
 ['coverage','Coverage target %',50,100,1,90],
 ['wage','Hourly cost in USD',10,150,1,28]]
byId('controls').innerHTML=controls.map(([id,title,min,max,step,value])=>'<label>'+title+' <output id="v'+id+'"></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')
let rows,key
function draw(){
 const p={}
 for(let [id] of controls)byId('v'+id).textContent=p[id]=+byId(id).value
 let next=controls.slice(0,6).map(([id])=>p[id]).join()
 if(key!==next){rows=stress(p);key=next}
 const schedules=['Flat','Midday']
 const [flat,peak]=schedules.map(s=>rows.filter(r=>r.schedule===s))
 const results=[flat,peak].map(r=>score(r,p.coverage))
 const best=Math.min(...results.map(r=>r.minimum))
 const pref=results[0].minimum<=results[1].minimum?'Flat':'Midday'
 const extra=Math.max(0,best-p.staff)
 byId('decision').textContent=best+' reviewers for '+p.coverage+'% coverage'
 byId('impact').textContent=pref+' staffing needs the fewest seats'+(results[0].minimum===results[1].minimum?' (tie, prefer the simpler roster)':'')+'. '+(extra?'Adding '+extra+' seats would cost $'+(extra*p.wage*8).toLocaleString('en-US')+' per shift at the assumed wage.':'Current staffing meets the modeled target with that schedule.')
 byId('cards').innerHTML=results.map((r,i)=>'<div>'+schedules[i]+' · '+p.staff+' reviewers<b>'+r.failed+' / '+r.n+'</b>shifts with backlog<br>'+r.minimum+' seats for target</div>').join('')
 let html='<span>Arrivals</span><span>Flat</span><span>Midday</span>'
 for(let pattern of ['steady','peak','late']){
  html+='<span>'+pattern+'</span>'
  for(let group of [flat,peak]){
   const s=score(group.filter(r=>r.pattern===pattern),p.coverage)
   html+='<div style="background:rgba(216,93,32,'+s.rate*.005+')"><b>'+s.rate.toFixed(1)+'%</b>Max '+Math.ceil(s.worst<1e-6?0:s.worst)+' cases</div>'
  }
 }
 byId('grid').innerHTML=html
 let cleared=0,lost=0
 peak.forEach((r,i)=>{const a=flat[i].end_queue>1e-6,b=r.end_queue>1e-6;cleared+=Number(a&&!b);lost+=Number(!a&&b)})
 byId('contrast').textContent='At current staffing, moving coverage to midday clears '+cleared+' additional shifts and loses clearance on '+lost+' previously clear shifts.'
}
byId('controls').oninput=draw
byId('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([exportGrid(rows)],{type:'text/csv'}))
 a.download='signal-capacity.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
draw()
