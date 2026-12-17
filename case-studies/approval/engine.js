// A local state machine for a fictional print run. No side effects.
const stages=['Draft','Proposed','Simulated','Approved','Authorized','Released','Recorded']
const people=['Mail agent','Sam','Alex','Audit']
const events=['Propose','Simulate','Approve','Authorize','Release','Record','Revise roster','Toggle hold']
function start(){
 return {step:0,revision:1,count:420,proposer:null,approval:null,hold:false,used:false,history:[]}
}
function act(s,action,actor){
 if(!events.includes(action)||!people.includes(actor))throw Error('Unknown command')
 let before=s.step,decision='Accepted',note=''
 function deny(reason){decision='Blocked';note=reason}
 if(actor==='Audit')deny('Read-only reviewer. Choose an authorized participant.')
 else if(action==='Toggle hold'){
  if(actor!=='Alex')deny('Alex owns the emergency hold.')
  else if(before>=5)deny('Batch already released.')
  else{
   s.hold=!s.hold
   if(s.hold&&before>=3){s.step=2;s.approval=null}
   note=s.hold?'Hold active. Any approval is void.':'Hold lifted. Check approval status.'
  }
 }else if(action==='Revise roster'){
  if(before>=5)deny('Batch is closed to edits.')
  else if(actor!=='Sam')deny('Only Sam can revise the roster.')
  else{
   s.count+=5;s.revision++;s.step=0;s.approval=null;s.proposer=null
   note='Added five letters. Previous checks are void. Propose again.'
  }
 }else if(s.used&&action==='Release')deny('Single-use approval already consumed. No duplicate batch.')
 else if(action==='Approve'&&actor==='Mail agent')deny('Agents cannot approve.')
 else if(action==='Approve'&&actor===s.proposer)deny('The proposer cannot approve. Choose a different human.')
 else if(before!==events.indexOf(action))deny(before===6?'Replay complete.':('Expected '+events[before]+'.'))
 else if(s.hold&&before>=2&&before<=4)deny('Emergency hold active.')
 else if(before>=3&&before<=4&&(!s.approval||s.approval.version!==s.revision||s.approval.count!==s.count))deny('Approval does not cover this revision.')
 else if(before>=3&&actor!=='Sam')deny('Sam operates the release desk.')
 else {
  if(before===0)s.proposer=actor
  if(before===2)s.approval={by:actor,version:s.revision,count:s.count}
  if(before===4)s.used=true
  note=['Roster submitted','Projected print cost $'+(s.count*.4).toFixed(2),'Bound to revision '+s.revision,'Scope checked','Dry run only. Approval consumed.','Closed for review'][before]
  s.step++
 }
 s.history.push({id:s.history.length+1,actor,action,decision,note,before:stages[before],after:stages[s.step],revision:s.revision,count:s.count,hold:s.hold,used:s.used})
 return s
}
function replay(rows){
 const s=start()
 for(const r of rows)act(s,r.action,r.actor)
 return s
}
if(typeof module!=='undefined')module.exports={start,act,replay,people,events}
