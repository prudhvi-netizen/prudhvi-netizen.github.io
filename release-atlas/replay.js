'use strict'
let revision=0
function resetReplay(){
 revision++
 $('replayBody').hidden=true
 $('ciFile').value=''
 $('ciStatus').textContent=''
 $('ciResults').replaceChildren()
 $('unavailable').hidden=false
 $('memo').disabled=true
}
function replay(best,baseline,budget){
 const rev=revision,local=localFolder,known=[...g.users.keys()].filter(testPath).sort()
 const strategies=[baseline,best].map(s=>s.rows.map(r=>r.test))
 $('unavailable').hidden=true
 $('replayBody').hidden=false
 $('toy').hidden=local
 $('ciIntro').textContent=local?'Use a report from the same revision and source root.':'You are using the sample graph. Open a local source folder first to match your own CI results.'
 $('ciFile').disabled=!local
 $('exampleCI').hidden=local
 $('extra').checked=false
 function add(parent,tag,text,cls=''){
  const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e
 }
 function memo(results){
  $('memo').disabled=false
  $('memo').onclick=()=>{
   const a=document.createElement('a')
   const body={source:local?'User-supplied JUnit':'Synthetic checkout',changes:selected,budget,minimum:strategies[0],resilient:strategies[1],results,decision:'Keep full CI. Test selection is advisory.'}
   a.href=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}))
   a.download='atlas-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
 }
 function toy(){
  const runs=faultRuns($('extra').checked)
  const lists=[...strategies,known]
  const scores=lists.map(l=>measured(runs,l).caught)
  const box=$('board');box.replaceChildren()
  const table=add(box,'table',''),head=add(table,'thead',''),top=add(head,'tr','')
  add(top,'th','Injected fault')
  ;['Minimum','Resilient','Full suite'].forEach((label,i)=>add(top,'th',label+' · '+scores[i]+'/6'))
  const body=add(table,'tbody','')
  for(const r of runs.slice(1)){
   const row=add(body,'tr','');add(row,'th',r.name)
   for(const l of lists){
    const caught=r.failures.some(f=>l.includes(f))
    add(row,'td',caught?'Caught':'Missed',caught?'hit':'missed')
   }
  }
  $('finding').textContent=scores[1]+' of 6 faults caught by the resilient plan. '+(scores[2]-scores[1])+' more found by the full suite. '+(6-scores[2])+' missed by every test.'
  $('lesson').textContent=$('extra').checked?'The new check catches the missing bulk discount. Only plans that include the quote test benefit.':'No check exercises the ten-item discount. Try adding one below. The dependency graph stays identical.'
  $('inspect').replaceChildren(...runs.map((r,i)=>new Option(r.name,i)))
  $('inspect').value=$('extra').checked?'6':'1'
  function explain(){
   const details=$('assertions');details.replaceChildren()
   for(const [file,got,want] of runs[+$('inspect').value].checks){
    const p=add(details,'div','',got===want?'ok':'bad')
    add(p,'code',file)
    add(p,'span','Expected '+want+'¢ · got '+got+'¢')
   }
  }
  $('inspect').onchange=explain;explain()
  memo({extra:$('extra').checked,runs,scores})
 }
 if(!local){$('extra').onchange=toy;toy()}
 let request=0
 $('exampleCI').onclick=()=>{
  const xml='<testsuite name="checkout"><testcase file="tests/quote.spec.ts" name="round"><failure/></testcase><testcase file="tests/charge.test.ts" name="fee"/><testcase file="tests/retry.test.ts" name="retry"><skipped/></testcase></testsuite>'
  showReport(xml)
 }
 $('ciFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  const seq=++request;e.target.value=''
  $('memo').disabled=true
  $('ciResults').replaceChildren()
  $('ciStatus').textContent='Matching results…'
  try{
   if(file.size>2000000)throw Error('Maximum report size is 2 MB.')
   const text=await file.text()
   if(rev!==revision||seq!==request)return
   showReport(text)

  }catch(err){if(rev===revision&&seq===request)$('ciStatus').textContent=err.message}
 }
 function showReport(text){
   $('ciResults').replaceChildren()
   const r=parseJUnit(text,known)
   const missed=r.failures.filter(f=>!strategies[1].includes(f))
   const incomplete=r.unmatched||r.skipped||r.untested.length||!known.length
   $('ciStatus').textContent=(local?'':'Sample report · ')+(incomplete?'Partial evidence. ':'')+(missed.length?'The resilient plan omits failing files.':r.failures.length?'Every matched failing file is on the resilient list.':'No matched failures to evaluate.')+' Keep full CI.'
   const box=$('ciResults')
   add(box,'p',(known.length-r.untested.length)+' of '+known.length+' detected test files ran · '+r.unmatched+' unmatched cases ('+r.unknownFailures+' failing) · '+r.skipped+' matched skips')
   strategies.forEach((l,i)=>add(box,'p',(i?'Resilient':'Minimum')+' · '+r.failures.filter(p=>l.includes(p)).length+' of '+r.failures.length+' matched failing files selected'))
   for(const path of missed)add(box,'code','Missed · '+path)
   for(const path of r.untested)add(box,'code','No executed case · '+path)
   if(local)memo({...r,missed})
 }
}
