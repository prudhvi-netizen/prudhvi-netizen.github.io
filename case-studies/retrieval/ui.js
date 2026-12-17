const $=id=>document.getElementById(id)
const names=['BM25','BM25 + headings','Dense + headings','Hybrid + headings','Hybrid + reranking']
const rows=benchmark.rows
$('base').innerHTML=names.map(n=>'<option>'+n+'</option>').join('')
function draw(){
 const budget=+$('ms').value,metric=$('goal').value,base=$('base').selectedIndex
 const decision=compare(benchmark,budget,metric,base)
 const {pick,recovered,lost,shared,p}=decision
 $('limit').textContent=budget+' ms'
 $('result').textContent=pick===null?'No measured option meets this budget.':names[pick]+' · '+metric+' of '+rows[pick][metric].toFixed(4)
 $('scores').innerHTML=rows.map((r,i)=>'<tr class="'+(i===pick?'pick':'')+'"><td class="'+(r.ms_per_query>budget?'dim':'')+'">'+names[i]+(i===pick?' ✓':'')+'</td><td>'+(57-r.misses.length)+'</td><td>'+r['mrr@10'].toFixed(4)+'</td><td>'+r['ndcg@10'].toFixed(4)+'</td><td><i style="width:'+r.ms_per_query*.5+'px"></i>'+r.ms_per_query+'</td></tr>').join('')
 $('changes').textContent=$('questions').textContent=$('stats').textContent=''
 const memo={budget,metric,baseline:names[base],recommendation:names[pick]||null,decision,benchmark}
 $('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(memo,null,2)],{type:'application/json'}))
  a.download='search-decision.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 if(pick===null)return
 $('changes').textContent=recovered.length+' recovered · '+lost.length+' newly missed · '+shared.length+' missed by both. Expand a question to see the evidence.'
 for(const [title,list] of [['New miss',lost],['Recovered',recovered],['Shared miss',shared]])for(const id of list){
  const el=document.createElement('details'),summary=document.createElement('summary'),b=document.createElement('b')
  if(list===lost)el.className='loss'
  b.textContent=title+' / '+id
  summary.append(b,benchmark.qs[id]);el.append(summary)
  for(const i of new Set([base,pick])){
   const m=rows[i].misses.find(x=>x.id===id),line=document.createElement('p')
   line.textContent=names[i]+' · '+(m?'Expected PEP '+m.gold.join(' or ')+'. Top three returned '+m.top3.join(', ')+'.':'Hit in top five.')
   el.append(line)
  }
  $('questions').append(el)
 }
 $('stats').textContent=recovered.length+lost.length?'Exact paired test on top-five hits, two-sided p = '+p.toFixed(3)+'. Exploratory comparison on a small reused set. No adjustment for selecting among pipelines.':'The top-five hit sets coincide. Ranking quality may still differ.'
}
for(const id of ['goal','ms','base'])$(id).oninput=draw
draw()
