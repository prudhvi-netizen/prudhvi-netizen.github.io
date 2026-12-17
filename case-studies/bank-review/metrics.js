'use strict'
function summary(data,id,clean=false){
 const groups=(clean&&data.clean?data.clean:data.all)[id]
 const rows=Object.entries(groups).map(([label,g])=>({...g,label,eligible:!!data.destinations[label],exception:data.exceptions.includes(label)}))
 const total=(k,list=rows)=>list.reduce((s,r)=>s+r[k],0)
 const n=total('n'),eligible=total('n',rows.filter(r=>r.eligible)),ok=total('ok'),wrong=total('wrong'),leak=total('leak'),review=total('review')
 const issued=ok+wrong+leak,precision=issued?ok/issued:null,recall=ok/eligible,exceptions=total('leak',rows.filter(r=>r.exception))
 const gates=[recall>=.5,precision!==null&&precision>=.95,exceptions===0]
 return {rows,n,eligible,ok,wrong,leak,review,issued,precision,recall,exceptions,gates,pass:gates.every(Boolean)}
}
function economics(s,seconds,minutes){
 if(![seconds,minutes].every(x=>Number.isFinite(x)&&x>=0))throw Error('Invalid time')
 return {hours:(s.ok*seconds/60-(s.leak+s.wrong)*minutes)/60,breakEven:(s.leak+s.wrong)?s.ok*seconds/(s.leak+s.wrong):null}
}
if(typeof module!=='undefined')module.exports={summary,economics}
