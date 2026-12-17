'use strict'
const extensions=['.ts','.tsx','.js','.jsx','.mts','.cts','.mjs','.cjs']
const testPath=p=>/(^|\/)(__tests__|tests?|spec)\/|[.-](spec|test)\.[cm]?[jt]sx?$/i.test(p)

// Tokenize comments and strings as complete spans. This deliberately avoids running source.
function scan(code){
 const tokens=(code.match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\x60(?:\\[\s\S]|[^\x60\\])*\x60|[\w$]+|[^\s]/g)||[]).filter(s=>!/^\/[/*]/.test(s))
 const refs=new Set()
 let computed=0, external=0
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i]
  if(tokens[i-1]==='.')continue
  const call=(t==='require'||t==='import')&&tokens[i+1]==='('
  if(!call&&t!=='from'&&t!=='import')continue
  const value=tokens[i+(call?2:1)]||''
  if(!/^['"]/.test(value)||call&&![')',','].includes(tokens[i+3])){
   if(call)computed++
   continue
  }
  if(/^\.{1,2}\//.test(value.slice(1)))refs.add(value.slice(1,-1))
  else external++
 }
 return {refs,computed,external}
}
function graph(files){
 const users=new Map([...files.keys()].map(p=>[p,new Set()]))
 const gaps=[]
 for(const [file,code] of files){
  const {refs,computed,external}=scan(code)
  if(external)gaps.push({file,reason:external+' package or alias reference(s) outside the relative scan'})
  if(computed)gaps.push({file,reason:computed+' nonliteral import(s)'})
  for(const ref of refs){
   const parts=file.split('/').slice(0,-1)
   for(const s of ref.split('/')){
    if(s==='..'){if(!parts.length){parts.push('..');break}parts.pop()}
    else if(s&&s!=='.')parts.push(s)
   }
   const base=parts.join('/')
   const candidates=[base,...extensions.flatMap(ext=>[base+ext,base+'/index'+ext])]
   const suffix=base.match(/\.(jsx?|[mc]js)$/)?.[1]
   const substitutes={js:['ts','tsx'],jsx:['tsx'],mjs:['mts'],cjs:['cts']}
   if(suffix)for(const ext of substitutes[suffix])candidates.push(base.slice(0,-suffix.length)+ext)
   const hits=[...new Set(candidates)].filter(x=>users.has(x))
   if(hits.length!==1)gaps.push({file,ref,reason:hits.length?'ambiguous':'unresolved'})
   else users.get(hits[0]).add(file)
  }
 }
 return {users,gaps}
}
function impact(g,start){
 const depths=new Map([[start,0]]),edges=[]
 for(const [file,d] of depths){
  for(const user of g.users.get(file)){
   edges.push([file,user])
   if(!depths.has(user))depths.set(user,d+1)
  }
 }
 return {start,total:g.users.size,files:[...depths].map(([path,hops])=>({path,hops,test:testPath(path)})),edges,gaps:g.gaps}
}
if(typeof module!=='undefined')module.exports={graph,impact,scan,testPath}
