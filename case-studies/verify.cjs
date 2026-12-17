const {execFileSync}=require('node:child_process')
const {join}=require('node:path')
const assert=require('node:assert/strict')
// CLINC150 report snapshot, llm-gateway 9ccc29e1f00738587186daa4059baa73eea19e44
// tradeoffs plus variants[128].test, with the selected model's validation threshold
const expected=[[0,5500,1449],[0.15,4480,563],[0.3,4075,305],[0.5,3667,166],[0.68,3281,90],[0.75,3131,72],[1,2524,37],[1.25,1804,16],[1.5,1090,12]]
const {options}=require('./launch/model')({slots:2500,limit:100,penalty:20})
assert.deepEqual(options.filter(x=>x.gap!=='manual').map(x=>[x.gap,x.accepted,x.wrong]),expected)
const dirs=["launch","release-atlas/trace","meaning/batch","retrieval","signal/stress","gateway","approval","stockout","query-review","marketplace"]
for(const dir of dirs){
 console.log('\n'+dir)
 execFileSync(process.execPath,[dir==='gateway'?'verify.cjs':'test.cjs'],{cwd:join(__dirname,dir),stdio:'inherit'})
}
execFileSync(process.execPath,[join(__dirname,'../release-atlas/test.cjs')],{stdio:'inherit'})
execFileSync(process.execPath,[join(__dirname,'../ride-review/test.cjs')],{stdio:'inherit'})
execFileSync(process.execPath,['test.cjs'],{cwd:join(__dirname,'bank-review'),stdio:'inherit'})
execFileSync(process.execPath,['test.cjs'],{cwd:join(__dirname,'bank-review/challenger'),stdio:'inherit'})
console.log('All portfolio checks passed.')

