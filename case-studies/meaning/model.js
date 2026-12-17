// Byte-compatible inference for llmgw/meaning.py. No remote inference or persistence.
function loadIndex(bytes){
  const data=new DataView(bytes), start=4+data.getUint32(0,true)
  const meta=JSON.parse(new TextDecoder().decode(bytes.slice(4,start)))
  if(start+6*meta.count!==data.byteLength)throw Error('Incomplete model')
  function classify(q){
    if(!q.trim()||q.length>512||/[^\x00-\x7f]/.test(q.replaceAll('’',"'")))return {reason:'Out of scope'}
    const words=q.toLowerCase().match(/[a-z0-9]+/g)||[],features=new Map()
    const add=(k,v)=>features.set(k,(features.get(k)||0)+v)
    words.forEach((word,i)=>{
      add('w'+word,1)
      if(i)add('b'+words[i-1]+' '+word,1)
      let w='^'+word+'$'
      for(let j=0;j<w.length-2;j++)add('c'+w.slice(j,j+3),.35)
    })
    const norm=Math.sqrt([...features.values()].reduce((a,b)=>a+b*b,0))||1
    const values=meta.bias.slice()
    for(let [key,weight] of features){
      let h=2166136261
      for(let c of key)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0
      let lo=0, hi=meta.count
      while(lo<hi){
        const mid=(lo+hi)>>>1
        if(data.getUint32(start+6*mid,true)<h)lo=mid+1
        else hi=mid
      }
      for(let n=lo;n<meta.count;n++){
        const offset=start+6*n
        if(data.getUint32(offset,true)!==h)break
        const i=data.getUint8(offset+4)
        values[i]+=weight/norm*data.getInt8(offset+5)*meta.scale[i]
      }
    }
    const [i,j]=values.map((_,i)=>i).sort((a,b)=>values[b]-values[a])
    const margin=values[i]-values[j]
    const veto=/\b(?:not|never|no|without|unless|if|instead|except|but|or)\b|n['’]t\b/i.test(q)
    return {candidate:meta.labels[i],runner:meta.labels[j],margin,veto,accepted:margin>=meta.threshold}
  }
  return classify
}
if(typeof module!=='undefined')module.exports=loadIndex
