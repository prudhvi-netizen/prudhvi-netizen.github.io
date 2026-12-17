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
console.log('9 assertions passed')
