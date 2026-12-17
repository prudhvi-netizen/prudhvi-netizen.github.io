// Each row maps a path prefix to a service, workflow, named check, owner and metric.
const maps={
chargebee:[
['src/meter/','Usage meter','Quote a long job','price-preview','Billing PM','Quote accuracy'],
['src/meter/','Usage meter','Retry a job','single-debit','Payments','Duplicate debits'],
['src/wallet/','Credit wallet','Retry a job','single-debit','Payments','Duplicate debits'],
['src/wallet/','Credit wallet','Warn before cap','balance-warning','Growth','Blocked jobs']],
nanonets:[
['src/ocr/','Field extraction','Review invoices','field-score','ML team','Escaped errors'],
['src/ocr/','Field extraction','Match totals','line-sum','Finance ops','Mismatch rate'],
['src/rules/','Routing rules','Match totals','line-sum','Finance ops','Mismatch rate'],
['src/rules/','Routing rules','Queue exceptions','queue-limit','Operations','Review minutes']],
postman:[
['src/retry/','Retry worker','Recover a probe','retry-limit','Platform','Extra probes'],
['src/retry/','Retry worker','Page on login','login-alert','SRE','Missed incidents'],
['src/risk/','Risk model','Page on login','login-alert','SRE','Missed incidents'],
['src/risk/','Risk model','Group alerts','dedupe','On-call','Pages per night']],
browserstack:[
['src/vision/','Region tagger','Hide banner noise','banner-noise','Vision','Review time'],
['src/vision/','Region tagger','Check totals','critical-diff','Checkout','Missed defects'],
['src/dom/','Selector index','Check totals','critical-diff','Checkout','Missed defects'],
['src/dom/','Selector index','Locate pay button','selector-found','QA','Coverage gaps']],
sarvam:[
['src/speech/','Transcription','Book seats','seat-count','Voice','Quantity errors'],
['src/speech/','Transcription','Confirm dates','day-match','Travel','Wrong dates'],
['src/dialog/','Dialog policy','Confirm dates','day-match','Travel','Wrong dates'],
['src/dialog/','Dialog policy','Ask for readback','readback','Voice UX','Abandonment']]
}
function paths(text){
 const lines=text.split(/\r?\n/),diff=lines.some(l=>/^(diff --git |--- |\+\+\+ )/.test(l))
 const out=[]
 for(let l of lines){
 if(diff){
 if(!/^(--- |\+\+\+ )/.test(l))continue
 l=l.slice(4).split('\t')[0].replace(/^[ab]\//,'')
 }
 l=l.trim().replace(/^\.\//,'')
 if(l&&l!='/dev/null')out.push(l)
 }
 return [...new Set(out)]
}
function inspect(input,map,proof){
 if(!Array.isArray(map)||!map.length||map.length>200||map.some(r=>!Array.isArray(r)||r.length!==6||r.some(x=>typeof x!=='string'||!x.trim()||x.length>160)||!r[0].endsWith('/')))throw Error('Each map row needs six short text fields. End each directory with /.')
 if(!proof||typeof proof!=='object'||Array.isArray(proof)||Object.values(proof).some(v=>!['pass','fail','missing'].includes(v)))throw Error('Use a JSON object with pass, fail or missing for each check.')
 const files=paths(input)
 if(!files.length||files.length>500)throw Error('Add 1–500 file paths or a unified diff with file headers.')
 const edges=[],unknown=[]
 for(const file of files){
 const hit=map.filter(r=>file.startsWith(r[0])&&!file.split('/').includes('..'))
 if(!hit.length)unknown.push(file)
 for(const [prefix,service,flow,test,owner,metric] of hit)
 edges.push({file,prefix,service,flow,test,owner,metric,state:Object.hasOwn(proof,test)?proof[test]:'missing'})
 }
 const checks=new Set(edges.map(e=>e.test)),gaps=new Set(edges.filter(e=>e.state!=='pass').map(e=>e.test))
 const verdict=edges.some(e=>e.state==='fail')?'Hold release':unknown.length||gaps.size?'Needs evidence':'Ready for review'
 return {files,edges,unknown,checks:[...checks],gaps:[...gaps],verdict}
}
if(typeof module!=='undefined')module.exports={maps,paths,inspect}
// Rank possible mappings by character trigram TF-IDF. Never create an edge.
function suggest(path,map){
 const grams=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>=3).flatMap(x=>Array.from({length:x.length-2},(_,i)=>x.slice(i,i+3)))
 const docs=[...map.map(r=>r.join(' ')),path].map(x=>new Set(grams(x)))
 const q=docs.pop(),df=new Map()
 for(const d of docs)for(const g of d)df.set(g,(df.get(g)||0)+1)
 const w=g=>(1+Math.log((1+docs.length)/(1+(df.get(g)||0))))**2
 const norm=d=>Math.sqrt([...d].reduce((a,g)=>a+w(g),0))
 const scores=docs.map((d,i)=>({row:map[i],similarity:[...d].reduce((a,g)=>a+(q.has(g)?w(g):0),0)/(norm(q)*norm(d)||1)})).sort((a,b)=>b.similarity-a.similarity)
 return scores[0]?.similarity>=.12?scores[0]:null
}
if(typeof module!=='undefined')module.exports.suggest=suggest
