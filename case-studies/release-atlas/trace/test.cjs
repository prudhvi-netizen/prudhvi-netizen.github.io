const assert=require('node:assert/strict')
const {graph,scan,impact,testPath}=require('./trace')
const m=new Map(Object.entries({
 'lib/index.ts':"import '../a'",
 'a.ts':"export {v} from './lib'; require('./missing')",
 'b.js':"const v=require('./a.js')",
 'b.test.js':"import('./b')",
 'tests/c.ts':"import type {x} from '../lib'",
 'unused.js':"// require('./b')\n/* import './a' */ const s=\"import './b'\";import(x)"
}))
const g=graph(m),r=impact(g,'lib/index.ts')
assert.equal(r.files.length,5)
assert.equal(r.files.filter(x=>x.test).length,2)
assert.equal(r.edges.length,5)
assert.equal(r.files.find(x=>x.path==='b.test.js').hops,3)
assert.equal(r.gaps.length,2)
assert.equal(impact(g,'unused.js').files.length,1)
assert.equal(scan("import 'react'").refs.size,0)
assert.equal(testPath('ui.spec.tsx'),true)
m.set('a.jsx','')
assert(graph(m).gaps.some(x=>x.reason==='ambiguous'))
for(const [a,b] of [['js','tsx'],['jsx','tsx'],['mjs','mts'],['cjs','cts'],['js','ts']]){
 const files=new Map([['app.ts',"import './folder.js/view."+a+"'"],['folder.js/view.'+b,'']])
 assert.equal(impact(graph(files),'folder.js/view.'+b).files.length,2)
 files.set('folder.js/view.'+a,'')
 assert.equal(graph(files).gaps[0].reason,'ambiguous')
}
assert.match(graph(new Map([['app.js',"import '@/db'"]])).gaps[0].reason,/alias/)
const fixture=require('node:fs').readFileSync(__dirname+'/app.js','utf8').split('Object.entries({')[1].split('}))')[0]
const demo=graph(new Map(fixture.trim().split('\n').map(l=>{const [,path,code]=l.match(/^\s*'([^']+)':["'](.+)["'],?$/);return [path,code]})))
for(const [path,n,t] of [['core/price.ts',6,3],['api/charge.ts',3,2]]){
 const rows=impact(demo,path).files
 assert.deepEqual([rows.length-1,rows.filter(x=>x.test).length],[n,t])
}
console.log('Verified cycles, ambiguous references, extension mappings and checkout')
