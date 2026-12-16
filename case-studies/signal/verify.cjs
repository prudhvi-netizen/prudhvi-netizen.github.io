const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=fs.readFileSync(__dirname+'/engine.js','utf8');
const {evaluate,stress,route,classify,fixtures}=new Function(engine+';return {evaluate,stress,route,classify,fixtures}')();
const trials=[];
assert.equal(fixtures.length,35);
assert.equal(route(classify(''),.4),5);
assert.equal(route(classify('nonsense xyz'),0),5);
for(let k=0;k<=100;k++){
 const t=k/100,d=evaluate(t,50,400),c=stress(t);
 const sent=c.filter(x=>x.p!==5),errors=sent.filter(x=>x.p!==x.label);
 assert.equal(d.held+d.sent,35);assert.equal(c.length,12);
 assert.equal(d.cost,d.held*50+d.bad*400);
 if(k)assert(d.sent<=trials.at(-1).sent);
 trials.push({t,sent:d.sent,cost:d.cost,bad:d.bad,covered:sent.length,errors:errors.length});
}
assert.deepEqual(trials[40],{t:.4,sent:12,cost:1150,bad:0,covered:7,errors:2});
assert.equal(trials.filter(x=>x.errors===0&&x.covered>=6).length,0);
assert.equal(Math.min(...trials.map(x=>x.cost)),1150);
assert.equal(evaluate(0,50,400,true).bad,11);
console.log('Verified 101 thresholds. Default operating point:',trials[40]);
