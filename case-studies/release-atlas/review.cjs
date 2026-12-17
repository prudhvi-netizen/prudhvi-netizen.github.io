// node review.cjs map.json checks.json < paths.txt
const fs=require('node:fs'),{inspect,suggest,maps}=require('./engine')
if(process.argv[2]==='--example'){
 console.log(JSON.stringify(maps.chargebee,null,2))
 process.exit(0)
}
try{
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
 const map=read(process.argv[2]),checks=read(process.argv[3])
 const review=inspect(fs.readFileSync(0,'utf8'),map,checks)
 review.suggestions=review.unknown.map(path=>({path,candidate:suggest(path,map)}))
 console.log(JSON.stringify(review,null,2))
 process.exitCode=review.verdict==='Ready for review'?0:1
}catch(e){console.error(e.message);process.exitCode=2}
