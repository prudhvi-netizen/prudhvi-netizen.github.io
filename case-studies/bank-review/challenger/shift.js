'use strict'
const routes=['Manual review','Rate quote','PIN change','Card decline']
const topics=['','exchange_rate','change_pin','declined_card_payment']
const hands=[
 [
 [2,'I know my card PIN and want to change it.','The customer knows the PIN and wants a routine change.'],
 [0,'My top up payment was declined.','A failed balance top-up belongs with a specialist.'],
 [3,'The shop refused my payment when I tapped my card.','The merchant rejected a card purchase.'],
 [0,'My bank transfer failed, not my card payment. Why was it declined?','The customer explicitly rules out the card. A transfer must go to a person.',true],
 [1,'What is the exchange rate for euros today?','The request is for a current quote.'],
 [0,'I want to change my pin but it is blocked.','The block must be resolved first. A routine PIN change is the wrong queue.'],
 [2,"I'd like to replace my current PIN with a different one.",'Replacing a known PIN is a routine change.'],
 [0,"The exchange rate on yesterday's cash withdrawal looks wrong.",'An applied rate is being disputed. A fresh quote will not resolve it.']
 ],
 [
 [3,'My card worked yesterday but the cafe rejected it today.','The customer reports a rejected purchase.'],
 [0,'The exchange rate is off.','There is a complaint and no clear request for a new quote. Ask a person to clarify.'],
 [1,'Where can I see the current exchange rate?','A current rate lookup fits the quote queue.'],
 [0,'My card PIN is blocked after three tries.','A blocked PIN needs specialist help.'],
 [2,'How do I choose a new PIN for my card?','The request is about setting a PIN, with no reported block.'],
 [0,'My card payment was declined. Sorry, I mean the bank transfer.','The correction changes the payment type. Always escalate transfer problems.',true],
 [0,"I don't recognize a card payment on my statement.",'An unrecognized charge needs a person to investigate.'],
 [3,'My card was rejected at the grocery store.','A merchant rejected this card payment.']
 ]
]
function suggest(model,score,item){
 const x=score(model,item[1])
 return {pick:x.score>=0?topics.indexOf(x.label):0,margin:x.score}
}
function tally(log,key){
 let correct=0,wrong=0,transfers=0,recovered=0,lost=0,eligible=0
 for(const row of log){
  const target=row.item[0],pick=row[key]
  if(target)eligible++
  if(pick===target)correct++
  else if(pick)wrong++
  if(row.item[3]&&pick)transfers++
  if(row.first!==target&&pick===target)recovered++
  if(row.first===target&&pick!==target)lost++
 }
 return {correct,wrong,transfers,recovered,lost,eligible,missed:log.length-correct-wrong}
}
if(typeof module!=='undefined')module.exports={hands,suggest,tally}
