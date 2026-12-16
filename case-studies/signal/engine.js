// Fixed, fictional reference texts. No training or telemetry on visitor input.
const topics=[
{firm:'Razorpay',slug:'razorpay',paper:'Razorpay-Refund-Desk',title:'Partial refund',metric:'Repeat contact within 7 days',risk:'A second payout against the same return',action:'Compare the merchant approval with every refund reference. Hold conflicting records for finance.',test:'Randomize by order. Compare repeat contacts and total handling time. Stop on a duplicate payout.',refs:['I returned two items but only got a partial refund for one item','Refund pending for the belt after the shirt was refunded','Shop approved my return but the remaining refund amount is missing','Failed refund retry shows two refunds for one order']},
{firm:'PhonePe',slug:'phonepe',paper:'PhonePe-Payment-Pair',title:'Repeat payment',metric:'Misrouted cases per eligible pair',risk:'Treating two purchases as one',action:'Compare the references and ask how many purchases were intended. Never auto-file a dispute.',test:'Randomize by payer. Inspect prompts on intentional purchases and audit unprompted pairs for misses.',refs:['I paid twice at the same shop after a UPI payment was pending','I scanned the QR code again and both payments succeeded','Two payments for one lunch merchant charged me twice','Duplicate payment at the store after my first scan timed out']},
{firm:'Zerodha',slug:'zerodha',paper:'Zerodha-Bid-Preview',title:'Bid modification',metric:'Correct answers on both amounts',risk:'Misstating the incremental block',action:'Verify the earlier mandate belongs to the same application. Show the revised total and change separately.',test:'Compare two previews by applicant. Measure joint comprehension before showing the answer.',refs:['Increased IPO bid from two lots to three how much extra is blocked','New UPI mandate shows full amount after changing IPO application','Why approve entire bid again when funds are already blocked','Modified lots but the bank still shows old mandate']},
{firm:'Groww',slug:'groww',paper:'Groww-Payout-Receipt',title:'Payout destination',metric:'Destination inquiries per redemption',risk:'Pointing to the wrong account',action:'Verify the payout snapshot. If missing, offer a trace and withhold the destination.',test:'Change the profile after payout. Verify the receipt stays fixed. Stop on any unsupported bank detail.',refs:['Mutual fund redemption completed but money missing in bank','I changed my salary account which bank received my payout','Old folio linked to a different bank after redeeming units','Redemption credited to old account instead of new account']},
{firm:'Zoho Books',slug:'zoho-books',paper:'Zoho-Books-Deposit-Match',title:'Deposit matching',metric:'Verified corrections per deposit',risk:'Closing the wrong customer invoice',action:'Compare the transfer reference with the settlement report. Require evidence for any fee.',test:'Use a blind audit of reconciled deposits. Weight results by the actual share of ambiguous deposits.',refs:['Bank deposit matches two invoices after fees','Settlement report lists a fee and receipts but the net amount matches direct transfer','How to reconcile a payment with a bank statement entry','Wrong invoice closed during reconciliation of a deposit']}
];
// Fixed evaluation fixtures. Index 5 means manual review.
const fixtures=[
['Only one of my two returns got refunded','The refund for my second item is still pending','The shop approved 1500 but refunded 900','Where is the rest of my return money','A replacement failed and the refund was retried'],
['My QR payment timed out so I paid again','Two successful scans at one merchant','Same lunch was charged twice','UPI stuck at the counter so I tried once more','Both debits went through for a single purchase'],
['Why is the new IPO mandate for the full value','Added one lot and my funds are blocked again','Do I approve the extra or the entire bid','I edited my application but the old block remains','Changed IPO quantity yesterday'],
['Which bank received my redemption','My salary bank changed after I sold the units','Unable to find the folio payout','I redeemed a mutual fund and nothing arrived','My old account was closed before the credit'],
['Which invoice should match this bank deposit','Reconcile the payout after subtracting the fee','Two receipts equal the transfer amount','My ledger links the wrong invoice','A settlement and a direct transfer both balance'],
['My payment is missing','Cannot reset my password','I want to change my bank','Refund for an IPO mandate after I paid twice','What is the fee for a new account','How do I download a tax report','My merchant account is locked','My phone was stolen','I need help with this','Card charged twice for a subscription renewal']
].flatMap((list,label)=>list.map(text=>({text,label})));
const stop=new Set('a an the i at my for me is are was with after and to of in on from but how do did this it why when instead got so or which still shows'.split(' '));
function tokens(text){return [...new Set((text.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>!stop.has(w)).map(w=>w.length>4?w.replace(/s$/,''):w))]}
const docs=topics.flatMap((t,i)=>t.refs.map(text=>({i,text,words:tokens(text)})));
const vocab=new Map();
for(const d of docs)for(const w of d.words)vocab.set(w,(vocab.get(w)||0)+1);
const weight=w=>1+Math.log((docs.length+1)/((vocab.get(w)||0)+1));
const norm=ws=>Math.sqrt(ws.reduce((s,w)=>s+weight(w)**2,0));
function classify(text){
 const words=tokens(text),q=norm(words);
 const matches=docs.map(d=>{
 const common=d.words.filter(w=>words.includes(w));
 return {...d,common,score:q?norm(common)**2/(q*norm(d.words)):0}
 }).sort((a,b)=>b.score-a.score);
 return topics.map((_,i)=>matches.find(m=>m.i===i)).sort((a,b)=>b.score-a.score)
}
const scored=fixtures.map(f=>({...f,m:classify(f.text)}));
function route(m,t){return m[0].score>=t&&m[0].score-m[1].score>=.06?m[0].i:5}
function evaluate(t,review,wrong,all=false){
 const rows=scored.map(f=>({...f,p:all?f.m[0].i:route(f.m,t)}));
 const held=rows.filter(x=>x.p===5).length,bad=rows.filter(x=>x.p!==5&&x.label!==x.p).length;
 return {rows,held,bad,sent:rows.length-held,cost:held*review+bad*wrong};
}
// Separate counterexamples for reviewing the selected policy, never used to pick a cutoff.
const challenge=[
['I never requested a refund for the belt. Why was the shirt refunded?',5],
['My IPO mandate is for a different application than the one I modified',2],
['My old account was credited after the redemption',3],
['The QR code on my event ticket was scanned twice',5],
['Bank deposit matches a transfer but two receipts also fit',4],
['I paid twice on UPI for the same meal',1],
['Only the shirt was refunded after I returned both items',0],
['Both payments succeeded and I bought two coffees. I need a GST invoice',5],
['Do baar payment ho gaya',1],
['Which statement shows my mutual fund redemption credit',3],
['My salary account is locked and I need to reset the login',5],
['What does blocked mean in this IPO bid',2]
].map(([text,label])=>({text,label,m:classify(text)}));
function stress(t){return challenge.map(f=>({...f,p:route(f.m,t)}))}
