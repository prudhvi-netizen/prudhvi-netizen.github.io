// A deterministic fluid queue. Each step is one hour. All price inputs are assumptions.
const shapes={steady:[.125,.125,.125,.125,.125,.125,.125,.125],peak:[.04,.06,.10,.22,.27,.16,.10,.05],late:[.05,.05,.06,.07,.09,.12,.21,.35]};
function replay({volume,share,staff,minutes,pattern,shift,unit,price,fixed,days,manual,agent},rates){
 const demand=volume*((1-share)*rates.f+share*rates.r);
 const missed=volume*share*(1-rates.r);
 const move=shift?Math.min(2,staff-1):0;
 let q=0,idle=0;
 const rows=shapes[pattern].map((fraction,i)=>{
  const seats=staff+(i<2?-move:(i===3||i===4)?move:0);
  const incoming=fraction*demand,slots=seats*60/minutes,worked=Math.min(slots,q+incoming);
  idle+=slots-worked;q=Math.max(0,q+incoming-worked);
  return {seats,incoming,slots,q};
 });
 const daily=volume*manual*unit/60-(volume*price+demand*agent*unit/60);
 const value=days*daily-fixed;
 const ceiling=unit*(manual-agent*demand/volume)/60-fixed/(days*volume);
 return {rows,demand,missed,idle,value,ceiling,q,peak:Math.max(...rows.map(r=>r.q)),slots:staff*480/minutes};
}
if(typeof module!=='undefined')module.exports={replay};
