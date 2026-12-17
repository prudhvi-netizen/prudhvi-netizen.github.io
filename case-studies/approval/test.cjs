const {start,act,replay,events,people}=require('./engine'), assert=require('node:assert/strict')
let checks=0
for(let i=0;i<3;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){
 const s=start(),go=(a,p)=>act(s,events[a],people[p])
 go(0,i);go(1,0);go(2,j);go(3,k);go(4,1)
 assert.equal(s.used,j>0&&j<3&&j!==i&&k===1)
 go(4,1);assert.equal(s.history.at(-1).decision,'Blocked')
 assert.deepEqual(s,replay(s.history));checks++
}
for(let x of [6,7]){
 const s=start()
 for(let [a,p] of [[0,0],[1,0],[2,2],[3,1],[x,x===6?1:2],[4,1]])act(s,events[a],people[p])
 assert(!s.used&&!s.approval)
 assert.deepEqual(s,replay(s.history));checks++
}
console.log(checks,'paths checked')
