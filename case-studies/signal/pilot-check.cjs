const assert=require('node:assert/strict'),fs=require('node:fs'),{replay}=require('./planning.js');
const {candidate,pairedAudit,breakdown}=new Function(['engine.js','policy.js'].map(p=>fs.readFileSync(__dirname+'/'+p,'utf8')).join('\n')+';return {candidate,pairedAudit,breakdown}')();
const raw=pairedAudit(),rates=[50,52,60].map(t=>{const a=breakdown(candidate(raw,t/100),3);return {f:a.ordinaryReview/180,r:a.protected/180}});
assert.deepEqual(rates,[{f:75/180,r:1},{f:74/180,r:1},{f:52/180,r:160/180}]);
const params={volume:1000,share:.02,staff:6,minutes:6,pattern:'peak',shift:false,unit:28,price:.12,fixed:4000,days:60,manual:1.5,agent:1};
let count=0;
for(const rate of rates)for(const pattern of ['steady','peak','late'])for(const staff of [1,4,6,9,20])for(const shift of [false,true])for(const share of [0,.02,.3,1]){
 const p={...params,staff,share,pattern,shift},r=replay(p,rate);
 assert(Math.abs(r.demand-r.slots+r.idle-r.q)<1e-7);
 assert.equal(r.rows.reduce((sum,h)=>sum+h.seats,0),staff*8);
 assert(r.rows.every(x=>x.q>=0&&x.seats>0));
 assert(Math.abs(replay({...p,price:r.ceiling},rate).value)<1e-6);count++;
}
console.log(count,'capacity, conservation and price checks passed');
for(const pattern of ['steady','peak','late'])for(const shift of [false,true]){
 const {demand,q,peak,value,ceiling}=replay({...params,pattern,shift},rates[1]);console.log(pattern,shift,demand,q,peak,value,ceiling)
}
for(const [pattern,shift,close] of [['steady',false,0],['peak',false,38.3111111111],['peak',true,0],['late',true,116.8177777778]]){
 const p=replay({...params,pattern,shift},rates[1]);assert(Math.abs(p.q-close)<1e-6);
 assert(Math.abs(p.value-18959.111111111)<1e-6)
}
