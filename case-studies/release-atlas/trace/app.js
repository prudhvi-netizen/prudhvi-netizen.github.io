'use strict'
const $=id=>document.getElementById(id)
let g,report,version=0,localFolder=false
function render(start){
 $('file').value=start
 report=impact(g,start)
 const {files,edges,gaps}=report
 const tests=files.filter(x=>x.test&&x.hops>0)
 $('summary').textContent=(files.length-1)+' dependents · '+tests.length+' test candidates · '+gaps.length+' folder gaps'
 $('warn').textContent=gaps.length?'Check unresolved imports and skipped packages or aliases below. The impact map may be incomplete.':''
 $('gaps').textContent=gaps.map(x=>[x.file,x.ref,x.reason].join(' ')).join('\n')||'No gaps detected in scanned imports. Confirm coverage in CI.'
 const coords=new Map(),heights=[],nodes=files.slice(0,36)
 for(const {path,hops} of nodes){
  const row=heights[hops]||0
  coords.set(path,[16+234*hops,54+row*65])
  heights[hops]=row+1
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 function element(tag,fields,parent=svg,txt=''){
  const el=document.createElementNS(svg.namespaceURI,tag)
  for(const [k,v] of Object.entries(fields))el.setAttribute(k,v)
  el.textContent=txt
  parent.append(el)
  return el
 }
 svg.setAttribute('width',heights.length*234)
 svg.setAttribute('height',45+Math.max(...heights)*65)
 for(let i=0;i<heights.length;i++)element('text',{x:16+234*i,y:20,'font-size':12,fill:'#3e6269'},svg,['CHANGED','DIRECT'][i]||'HOP '+i)
 let visible=0
 for(const [a,b] of edges){
  if(!coords.has(b)||!coords.has(a))continue
  let [x,y]=coords.get(a),[u,v]=coords.get(b)
  if(u<=x)continue
  x+=192;visible++
  element('path',{d:'M'+x+' '+y+'C'+(x+18)+' '+y+' '+(u-18)+' '+v+' '+u+' '+v,stroke:'#79a0ad',fill:'none','stroke-width':1.6})
 }
 for(const {path,hops,test} of nodes){
  const [x,y]=coords.get(path)
  const box=element('g',{transform:'translate('+x+','+y+')',tabindex:0,role:'button','aria-label':path})
  box.onclick=()=>render(path)
  box.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();render(path);$('file').focus()}}
  element('title',{},box,path)
  element('rect',{y:-23,width:192,height:46,rx:8,fill:!hops?'#16468a':test?'#ccf5de':'white',stroke:'#bfcedb'},box)
  const pieces=path.split('/'),name=pieces.pop()
  ;[name,pieces.join('/')||'root'].forEach((s,i)=>element('text',{x:9,y:i?14:-2,'font-size':i?11:13,fill:hops?'#163947':'white'},box,s.length>21?'…'+s.slice(-20):s))
 }
 $('plot').replaceChildren(svg);$('plot').scrollLeft=0
 $('caption').textContent='Select a node to recenter. Showing '+nodes.length+' of '+files.length+' files and '+visible+' of '+edges.length+' edges. The export includes cycles and hidden paths.'
 for(const [id,list] of [['tests',tests],['all',files]]){
  $(id).replaceChildren(...list.map(({path,hops})=>{
   const b=document.createElement('button');b.textContent=hops+' · '+path;b.onclick=()=>render(path);return b
  }))
  if(!list.length)$(id).textContent='No linked tests found. Confirm coverage manually.'
 }
 if(typeof reviewPaths==="function")reviewPaths(report,localFolder)
}
function load(files,title,start){
 g=graph(files)
 localFolder=title==="Local folder"
 $('file').replaceChildren(...[...files.keys()].sort().map(p=>new Option(p,p)))
 $('status').textContent=title+' · '+files.size+' source files'
 render(start||[...g.users].sort((a,b)=>b[1].size-a[1].size)[0][0])
}
$('file').onchange=e=>render(e.target.value)
$('demo').onclick=()=>{
 version++
 load(new Map(Object.entries({
 'core/price.ts':'export const price=1',
 'ui/quote.ts':"import {price} from '../core/price'",
 'api/charge.ts':"export {price} from '../core/price'",
 'tests/quote.spec.ts':"import '../ui/quote'",
 'tests/charge.test.ts':"require('../api/charge')",
 'worker/retry.ts':"import '../api/charge'",
 'tests/retry.test.ts':"import '../worker/retry'",
 'auth/session.ts':'export const session=true'
 })),'Example · Checkout','core/price.ts')
}
$('folder').onchange=async e=>{
 const id=++version,items=[...e.target.files].map(f=>[f.webkitRelativePath.split('/').slice(1).join('/'),f])
 .filter(([p])=>extensions.some(ext=>p.endsWith(ext))&&!/(^|\/)(\.|(?:dist|build|node_modules|coverage)\/)/.test(p))
 e.target.value=''
 if(!items.length||items.length>500||items.reduce((s,[,f])=>s+f.size,0)>8388608){
  $('status').textContent='Folder rejected. Choose 1–500 source files up to 8 MiB. Previous graph retained.'
  return
 }
 $('status').textContent='Reading files locally…'
 try{
  const files=new Map()
  for(const [p,f] of items){
   files.set(p,await f.text())
   if(id!==version)return
  }
  load(files,'Local folder')
 }catch{if(id===version)$('status').textContent='Could not read the selected files. Previous graph retained.'}
}
$('save').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='impact.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
$('demo').click()
