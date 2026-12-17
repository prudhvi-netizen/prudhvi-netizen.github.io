'use strict'
// Executable toy checkout. No uploaded code is evaluated.
function faultRuns(extra=false){
 const chargeFile='tests/charge.test.ts',retryFile='tests/retry.test.ts',quoteFile='tests/quote.spec.ts'
 const faults=['No fault','Fractional cents truncated','Quantity ignored','Zero price replaced','Charge fee doubled','Retry billed twice','Bulk discount omitted']
 return faults.map((name,f)=>{
  const price=(cents,n)=>Math.round((f===3&&!cents?100:(f===1?Math.floor(cents):cents))*(f===2?1:n)*(n>=10&&f!==6 ? 0.9 : 1))
  const quote=(c,n)=>price(c,n)
  const charge=(c,n)=>price(c,n)+(f===4?20:10)
  const retry=(c,n)=>charge(c,n)*(f===5?2:1)
  const checks=[[chargeFile,charge(0,1),10],[chargeFile,charge(100,2),210],[retryFile,retry(100,1),110],[quoteFile,quote(50.5,3),152]]
  if(extra)checks.push([quoteFile,quote(100,10),900])
  return {name,checks,failures:[...new Set(checks.filter(([,v,w])=>v!==w).map(([file])=>file))]}
 })
}
function measured(runs,files){
 const faults=runs.slice(1)
 const caught=faults.filter(r=>r.failures.some(x=>files.includes(x))).length
 return {caught,total:faults.length}
}
function readCases(rows,known){
 if(!rows.length||rows.length>10000)throw Error('Expected 1–10,000 test cases.')
 const map=new Map(),missing=[]
 for(const {file,failed,skipped} of rows){
  const path=(file||'').replaceAll('\\','/').replace(/^\.\//,'')
  if(!known.includes(path)){missing.push({failed});continue}
  const item=map.get(path)||{failed:false,run:0,skipped:0}
  if(failed)item.failed=true
  if(skipped&&!failed)item.skipped++;else item.run++
  map.set(path,item)
 }
 const untested=known.filter(k=>!map.get(k)?.run)
 const failures=known.filter(k=>map.get(k)?.failed)
 const skipped=[...map.values()].reduce((sum,x)=>sum+x.skipped,0)
 return {untested,failures,skipped,unmatched:missing.length,unknownFailures:missing.filter(x=>x.failed).length}
}
function parseJUnit(xml,known){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('DTD and entity declarations are unsupported.')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror')||!['testsuites','testsuite'].includes(doc.documentElement.localName))throw Error('Choose a valid JUnit XML test suite.')
 const rows=Array.from(doc.getElementsByTagNameNS('*','testcase'),el=>{
  const tags=Array.from(el.children,c=>c.localName)
  return {file:el.getAttribute('file'),failed:tags.some(t=>t==='error'||t==='failure'),skipped:tags.includes('skipped')}
 })
 return readCases(rows,known)
}
if(typeof module!=='undefined')module.exports={faultRuns,measured,readCases}
