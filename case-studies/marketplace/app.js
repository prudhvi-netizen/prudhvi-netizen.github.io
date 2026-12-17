const el=id=>document.getElementById(id),original=[['Mango Lane',35,18,7,70],['East Field',55,21,18,90],['Hill Road',95,24,27,80],['River Bend',75,17,38,180]]
let current
function reset(){
 el('qty').value=80;el('km').value=30
 el('offers').innerHTML=original.map(([name,stock,price,km,fee],i)=>'<tr><td>'+name+' · '+km+' km</td>'+[stock,price,fee].map((v,j)=>'<td><input required type="number" aria-label="'+name+' '+['stock','price','fee'][j]+'" min="0" max="9999" id="v'+i+j+'" value="'+v+'"></td>').join('')+'<td id="r'+i+'"></td></tr>').join('')
 update()
}
function update(){
 const q=+el('qty').value,k=+el('km').value
 el('qtyOut').value=q;el('kmOut').value=k
 const invalid=[...document.querySelectorAll('input[type=number]')].some(n=>!n.validity.valid)
 el('export').disabled=invalid
 if(invalid){el('decision').textContent='Enter whole numbers from 0 to 9,999.';el('compare').textContent='';original.forEach((_,i)=>el('r'+i).textContent='—');return}
 const offers=original.map(([n,,,d],i)=>[n,+el('v'+i+0).value,+el('v'+i+1).value,d,+el('v'+i+2).value])
 const r=sourceOrder(offers,q,k);current=r
 offers.forEach(([name,,,d],i)=>el('r'+i).textContent=d>k?'Outside radius':(r.orders.find(x=>x.name===name)?.kg||0)+' kg')
 el('decision').textContent=r.available+' of '+q+' kg · ₹'+r.cost.toLocaleString('en-IN')+' including pickup'
 el('compare').textContent=r.short?'Short by '+r.short+' kg. Confirm a partial order or widen the radius.':r.single===null?'No single farm can fill the order.':r.single>r.cost?'This saves ₹'+(r.single-r.cost)+' against the best single farm.':'One pickup already gives the lowest cost.'
 el('export').disabled=!r.available
}
el('export').onclick=()=>{let a=document.createElement('a');a.download='efarm-proposal.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
el('reset').onclick=reset;document.oninput=update;reset()
