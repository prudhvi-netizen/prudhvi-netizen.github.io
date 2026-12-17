const fs=require('node:fs'),assert=require('node:assert/strict'),{parse,evaluate,csv}=require('./audit')
const base=process.argv[2]||'..'
const b=fs.readFileSync(base+'/meaning.bin')
const predict=require(require('path').resolve(base,'model.js'))(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
const labels=JSON.parse(b.subarray(4,4+b.readUInt32LE())).labels.concat('oos')
const sample=fs.readFileSync('app.js','utf8').split('`')[1]
const data=parse(sample,labels).map(r=>({...r,...predict(r.text)}))
assert.equal(data.length,13)
assert.throws(()=>parse('text,intent\na,nonsense',labels))
assert.throws(()=>parse('text,intent\n"abc',labels))
assert.equal(parse('text,intent\r\n"line ""1""\nnext",oos',labels)[0].text,'line "1"\nnext')
const a=evaluate(data,.68,false)
assert(a.wrong>0)
assert(evaluate(data,.68,true).unknown<a.unknown)
assert.equal(csv(a,.68,false).split('\n').length,14)
for(let t=0;t<=300;t++){
 const r=evaluate(data,t/100,false)
 assert.equal(r.correct+r.wrong+r.deferred,13)
 assert(r.deferred<=evaluate(data,(t+1)/100,false).deferred)
}
console.log(a.correct,a.wrong,a.deferred)
assert.equal(require('node:crypto').createHash('sha256').update(b).digest('hex'),'bbf206d26d0445d027e07e5a73dfc42a38299efce62775f1eb6af250f97087f7')
for(const s of ["Don't call my mom","Don’t call my mom","dont call my mom","do not call my mom","cannot call my mom"]){
 const row={...predict(s),intent:'oos'}
 assert.equal(evaluate([row],0,true).deferred,1)
}
assert.equal(evaluate([{...predict('???'),intent:'oos'}],0,false).deferred,1)
assert.deepEqual([a.correct,a.wrong,a.deferred],[8,1,4])
const gated=evaluate(data,.68,true)
assert.deepEqual([gated.correct,gated.wrong,gated.deferred],[8,0,5])
assert.equal(parse('\uFEFF"text","intent"\n"a",oos',labels).length,1)
assert.throws(()=>parse('text|intent\na,oos',labels))
assert.equal(parse('text,intent\n'+'a,oos\n'.repeat(2000),labels).length,2000)
assert.throws(()=>parse('text,intent\n'+'a,oos\n'.repeat(2001),labels))
console.log('Verified model, negations, CSV boundaries and sample decisions')
