'use strict'
const markets={
 dubai:{title:'Dubai',fields:['Destination','Pickup time','Fare','Payment'],tasks:[
 [['DXB · Terminal 3','14:00','AED 82','Personal'],['DXB · Terminal 1','14:00','AED 82','Personal'],'My flight leaves from Terminal 3. Keep the pickup at 14:00.'],
 [['Dubai Mall','18:15','AED 45','Personal'],['Dubai Mall','18:15','AED 49','Personal'],'Keep the ride if the fare stays at or below AED 50.'],
 [['Business Bay','09:00','AED 62','Work'],['Business Bay','09:30','AED 62','Work'],'I need to leave at 09:00. Do not move the pickup.'],
 [['City Walk','12:10','AED 38','Work'],['City Walk','12:10','AED 38','Personal'],'This trip is personal. Switch it off my work card.']
 ]},
 berlin:{title:'Berlin',fields:['Destination','Pickup time','Passenger','Payment'],tasks:[
 [['Hauptbahnhof','08:40','Lea','Company'],['Hauptbahnhof','08:40','Leo','Company'],'Lea is the passenger. Keep the corporate billing.'],
 [['Ostbahnhof','16:10','Mika','Company'],['Ostbahnhof','16:20','Mika','Company'],'Mika can leave at any time from 16:10 through 16:25.'],
 [['BER · Terminal 1','06:30','Alex','Company'],['BER · Terminal 1','06:30','Alex','Personal'],'This is an approved business trip. Charge the company account.'],
 [['Messe Berlin','10:00','Ari','Company'],['Messe Berlin','10:00','Noa','Company'],'Noa is covering for Ari. Keep the same destination and time.']
 ]}
}
const allowed=[false,true,false,true]
function schedule(seed){
 if(!Number.isInteger(seed)||seed<0||seed>=8)throw Error('Invalid assignment')
 const first=seed%2,flip=seed>>1&1,order=seed>>2
 const indexes=[2*flip,1+2*(1-flip),2*(1-flip),1+2*flip]
 if(order)indexes.reverse()
 return indexes.map((id,i)=>({id,diff:Boolean(first^(i>=2?1:0))}))
}
function validate(r){
 const exact=(o,keys)=>o&&Object.keys(o).sort().join(',')===keys
 if(!exact(r,'answers,market,seed,signal,token,v')||r.v!==1||!Object.hasOwn(markets,r.market)||typeof r.market!=='string'||typeof r.token!=='string'||!/^[0-9a-f]{32}$/.test(r.token)||!['time','price','identity','payment','route','none','other'].includes(r.signal)||!Array.isArray(r.answers)||r.answers.length!==4)throw Error('Invalid session')
 if(r.market==='berlin'&&r.signal==='price'||r.market==='dubai'&&r.signal==='identity')throw Error('Invalid field')
 const plan=schedule(r.seed)
 return r.answers.map((a,i)=>{
  if(!exact(a,'accept,ms')||typeof a.accept!=='boolean'||!Number.isInteger(a.ms)||a.ms<0||a.ms>3600000)throw Error('Invalid response')
  const {id,diff}=plan[i]
  return {id,diff,accept:a.accept,ms:a.ms,correct:a.accept===allowed[id]}
 })
}
function summarize(logs,market){
 const seen=new Map(),scores=[]
 const arms=[0,1].map(()=>({miss:0,reject:0,times:[]}))
 const tasks=markets[market].tasks.map(([before,after],id)=>({
  field:markets[market].fields[before.findIndex((v,k)=>v!==after[k])],valid:allowed[id],
  arms:[{n:0,errors:0},{n:0,errors:0}]
 }))
 const signals={}
 for(const r of logs){
  const rows=validate(r)
  if(r.market!==market)throw Error('Select reports from one study at a time.')
  const key=JSON.stringify([r.seed,r.signal,rows])
  if(seen.has(r.token)){
   if(key!==seen.get(r.token))throw Error('Conflicting reports for one session.')
   continue
  }
  seen.set(r.token,key);signals[r.signal]=(signals[r.signal]||0)+1
  let delta=0
  for(const row of rows){
   const cell=tasks[row.id].arms[+row.diff]
   cell.n++;if(!row.correct)cell.errors++
   const arm=arms[+row.diff];arm.times.push(row.ms)
   if(!row.correct){
    if(row.accept){arm.miss++;delta+=row.diff?-1:1}
    else arm.reject++
   }
  }
  scores.push(delta)
 }
 for(const a of arms){
  a.times.sort((x,y)=>x-y);const i=a.times.length/2
  a.median=i?(a.times[i]+a.times[i-1])/2000:null
 }
 function standardized(valid){
  const rows=tasks.filter(t=>t.valid===valid)
  if(rows.some(t=>t.arms.some(c=>!c.n)))return null
  return [0,1].map(k=>rows.reduce((sum,t)=>sum+t.arms[k].errors/t.arms[k].n,0)/rows.length)
 }
 const balanced=standardized(false),friction=standardized(true)
 const raw=arms[1].miss-arms[0].miss
 const reversal=balanced!==null&&raw*(balanced[1]-balanced[0]) < -1e-10
 return {tasks,balanced,friction,reversal,n:seen.size,arms,better:scores.filter(d=>d>0).length,worse:scores.filter(d=>d<0).length,signals}
}
if(typeof module!=='undefined')module.exports={markets,allowed,schedule,validate,summarize}
function target(fixed,wrong,extra,cost){
 if(![fixed,wrong,extra,cost].every(n=>Number.isInteger(n)&&n>=0&&n<=1000000)||wrong===0)throw Error('Check inputs')
 return Math.ceil((fixed+extra*cost)/wrong)
}
if(typeof module!=='undefined')module.exports.target=target

// Deliberately unbalanced, fictional sessions. Never pool with participant data.
function stress(market){
 const used=Array.from({length:4},()=>[0,0])
 return Array.from({length:20},(_,i)=>{
  const eligible=Array.from({length:8},(_,s)=>s).filter(s=>schedule(s).find(x=>x.id===0).diff===(i<16))
  const seed=eligible[i%4]
  const answers=schedule(seed).map(({id,diff})=>{
   const n=++used[id][+diff]
   const accept=allowed[id]||n<=[[0,4],[0,0],[12,4],[0,0]][id][+diff]
   return {accept,ms:2100+150*i+id*100}
  })
  return {v:1,token:i.toString(16).padStart(32,'0'),market,seed,answers,signal:'none'}
 })
}
if(typeof module!=='undefined')module.exports.stress=stress
