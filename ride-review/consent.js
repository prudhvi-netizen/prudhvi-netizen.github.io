'use strict'
const events=['approve','change','withdraw','submit','timeout','retry','check']
function initial(){
 return {rev:1,approved:null,state:'draft',sent:null,attempted:false,reason:'Review the proposal before submitting.'}
}
function step(previous,event,guarded=true){
 if(!events.includes(event))throw Error('Unknown event')
 const s={...previous},say=reason=>({...s,reason})
 if(s.state==='done')return say('Already booked. A second booking is blocked.')
 if(s.state==='pending'){
  if(event!=='check')return say('Outcome unknown. Reconcile before retrying or editing.')
  s.state='done';return say('Provider found the original booking. No second request sent.')
 }
 if(event==='check')return say('No response is outstanding.')
 if(event==='change'){
  s.rev++
  if(guarded){s.approved=null;s.state='draft';return say('Details changed. Previous approval cleared.')}
  return say('Comparison policy keeps the old approval after an edit.')
 }
 if(event==='withdraw'){s.approved=null;s.state='draft';return say('Approval withdrawn. Nothing was sent.')}
 if(event==='approve'){s.approved=s.rev;s.state='ready';return say('Approved revision '+s.rev+'. No submission yet.')}
 if(event==='retry')return say('No retry needed. Start with a reviewed submission.')
 if(s.approved===null||guarded&&s.approved!==s.rev)return say('Blocked. Approve the current revision first.')
 s.sent=s.rev;s.attempted=true;s.state=event==='timeout'?'pending':'done'
 return say(s.sent!==s.approved?'Mismatch. The submitted revision was never approved.':event==='timeout'?'Simulated response lost. Check status before retrying.':'Submitted exactly the approved revision.')
}
if(typeof module!=='undefined')module.exports={initial,step,events}
