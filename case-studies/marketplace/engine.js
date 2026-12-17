// Integer lots. State is the cheapest way to fill exactly q kg using the first i sellers.
function sourceOrder(offers,qty,limit){
 if(!Number.isInteger(qty)||qty<1||qty>250||limit<0)throw Error('Check quantity or distance')
 let dp=Array.from({length:qty+1},()=>null)
 dp[0]={cost:0,orders:[]}
 for(const [name,stock,price,km,fee] of offers){
   if(km>limit)continue
   const next=dp.slice()
   dp.forEach((v,q)=>{
    if(!v)return
    for(let k=1;k<=Math.min(qty-q,stock);k++){
      let cost=v.cost+price*k+fee
      let old=next[q+k]
      if(!old||old.cost>cost||old.cost===cost&&old.orders.length>v.orders.length+1)
       next[q+k]={cost,orders:[...v.orders,{name,kg:k,unit:price,fee,km}]}
    }
   })
   dp=next
 }
 let available=qty
 while(!dp[available])available--
 let single=offers.filter(a=>a[3]<=limit&&a[1]>=qty).map(a=>a[2]*qty+a[4])
 return {...dp[available],available,short:qty-available,single:single.length?Math.min(...single):null}
}
if(typeof module!=='undefined')module.exports=sourceOrder
