# Independent product papers

| Company | Paper | Demo |
|---|---|---|
| Zerodha | [Can applicants predict both amounts?](Zerodha-Bid-Preview.pdf) | [Try it](https://prudhvi-netizen.github.io/india-product-studies/bid-preview.html) |
| PhonePe | [How often will a warning be wrong?](PhonePe-Payment-Pair.pdf) | [Try it](https://prudhvi-netizen.github.io/india-product-studies/payment-pair.html) |
| Groww | [Which account belongs on an old receipt?](Groww-Payout-Receipt.pdf) | [Try it](https://prudhvi-netizen.github.io/india-product-studies/payout-receipt.html) |
| Razorpay | [When does faster support pay for itself?](Razorpay-Refund-Desk.pdf) | [Try it](https://prudhvi-netizen.github.io/india-product-studies/refund-desk.html) |
| Zoho Books | [How many errors stay hidden after close?](Zoho-Books-Deposit-Match.pdf) | [Try it](https://prudhvi-netizen.github.io/india-product-studies/deposit-match.html) |

[Fillable practice workbook](PM-Practice-Workbook.pdf)

# Where did the money go?

**Featured case** · [The missing ₹600](Refund-Desk.pdf) · [Run the decision checks](https://prudhvi-netizen.github.io/india-product-studies/refund-desk.html#proof)

Run `node test-refunds.cjs --csv` from this directory to verify 10 synthetic refund patterns across 12,500 executions and 6 financial scenarios. The optional CSV contains simulated orders only.

Five independent product studies by Prudhvi Kolla. [Read the full portfolio](India-Product-Studies.pdf) or [open the interactive collection](https://prudhvi-netizen.github.io/india-product-studies/).

All records are fictional and all financial inputs are assumptions. No integration, payment authorisation or real customer data is required. Download any demo HTML and open it in a modern browser. Each file works offline.

## Zerodha · The second mandate

[Launch prototype](https://prudhvi-netizen.github.io/india-product-studies/bid-preview.html) · [Source](bid-preview.html)

A larger bid can look like a second bill.

### Who needs it

An applicant who already has money blocked wants to know the new total and the extra amount before leaving Kite. A generic FAQ would make them do the subtraction under time pressure.

### Minimum release

Join the earlier confirmed block and new bid by application ID. Show both amounts together before the UPI handoff. Suppress the difference if the block is stale or belongs to another application. Never infer available funds.

### Interview exercise

Give applicants two mock bids. Ask what they expect the next request to say and how much more would become unavailable. Record both answers before offering help.

### Pilot and stop rule

Assign by applicant. Compare mandate-related contacts within 24 hours per modified application. Track handoff completion and arithmetic comprehension separately. Stop on a misleading amount or a drop in correct comprehension.

### Event plan and owner

preview_seen → handoff_opened → mandate_confirmed → help_opened. Join by pseudonymous application ID. The brokerage PM owns the pilot and payments engineering verifies the block.

### Acceptance walkthrough

Run the default two-to-three lot change, then switch to stale evidence. The ₹12,000 difference disappears. A reduction must never promise an immediate release.

### When to change course

If the applicant already understands the amount and the delay occurs after handoff, invest in status updates instead.

[Zerodha · Modified bids](https://support.zerodha.com/category/trading-and-markets/ipo/delete-modify-bid/articles/modified-ipo-bid-on-console-blocked-amount-in-bank-has-not-changed)

## PhonePe · Two scans, one lunch

[Launch prototype](https://prudhvi-netizen.github.io/india-product-studies/payment-pair.html) · [Source](payment-pair.html)

A matching amount is a clue. A customer knows whether they bought lunch twice.

### Who needs it

For a customer who paid again while a scan was pending, the useful question is which transaction needs attention. A checkout warning could interrupt every person buying two identical tickets.

### Minimum release

Compare two distinct references for one payer in history. Match the same merchant, amount and a short interval. Ask about intent before offering a review. Open no dispute and move no money.

### Interview exercise

Show one canteen purchase and two cinema tickets at the same price. Ask which pair should trigger help. Record false suggestions by merchant category and elapsed time.

### Pilot and stop rule

Assign by payer. Count cases rerouted within 48 hours per eligible pair. Audit a random sample of all prompts, including dismissals. Suspend a merchant segment if most audited suggestions concern intentional repeat purchases.

### Event plan and owner

pair_seen → intent_selected → reference_reviewed → case_rerouted. Retain anonymous pair IDs only. Support operations reviews routing and the payments PM owns the matching window.

### Acceptance walkthrough

Switch from a pending attempt to two successes. Choose two purchases, then one. Set the interval above five minutes to remove the match.

### When to change course

If intentional purchases dominate, offer a manual compare tool in transaction history instead of proactive prompts.

[PhonePe · Dispute resolution, 2022](https://www.phonepe.com/press/phonepe-enables-online-dispute-resolution-odr-platform-for-upi/)

## Groww · The old salary account

[Launch prototype](https://prudhvi-netizen.github.io/india-product-studies/payout-receipt.html) · [Source](payout-receipt.html)

A profile can change after a payout. A historical receipt should stay put.

### Who needs it

A customer checks a new salary account for an old folio redemption. Showing the current profile bank on a historical receipt could direct them to the wrong statement.

### Minimum release

Bind a masked receiving bank snapshot to the payout reference. Separate a pending order from a completed transfer. When evidence is missing, offer a reference-only support note. Keep account digits out of notifications.

### Interview exercise

Let a participant choose which statement to open, change the simulated profile bank and ask them again. Repeat with the original payout record removed. Watch for guesses.

### Pilot and stop rule

Randomise by investor. Count destination enquiries within seven days per completed redemption. Separately track unresolved missing credits and wrong-account reports. Halt on any unverified bank displayed as the destination.

### Event plan and owner

receipt_viewed → trace_requested → support_resolved. Store order tokens without bank digits in analytics. Fund operations verifies the snapshot and privacy review precedes release.

### Acceptance walkthrough

Change the profile while holding the payout fixed. The receipt must still end in 4031. Remove the snapshot and check that the note contains only the order reference.

### When to change course

If payout evidence rarely exists, prioritise a trace-request workflow with fund operations before investing in receipt design.

[Groww · Receiving bank](https://groww.in/help/mutual-funds/order/i-still-did-not-receive-money-in-my-account--34) · [Groww · Completed redemptions](https://groww.in/help/payments-%26-withdrawals/payments/what-is-this-transaction-2)

## Razorpay · The missing ₹600

[Launch prototype](https://prudhvi-netizen.github.io/india-product-studies/refund-desk.html) · [Source](refund-desk.html)

A return approval and a processed refund answer two different questions.

### Who needs it

A support agent must explain a shirt and belt return without confusing the price of the retained item with an outstanding refund. Another tracking link cannot locate a refund that was never created.

### Minimum release

Compare approved returns with all refund records for one captured payment. Deduplicate by refund ID. Exclude failed attempts, flag conflicts and withhold customer copy when records disagree. Keep execution outside the desk.

### Interview exercise

Replay closed tickets with finance. Ask agents to explain a failed refund followed by a successful retry. Check whether they would ask for another payment.

### Pilot and stop rule

Randomise by order within merchant. Compare seven-day repeat contacts per assigned order. Monitor total handling time, unresolved cases and wrong replies. Stop on any duplicate payout linked to the workflow.

### Event plan and owner

desk_shown → draft_reviewed → contact_reopened. Support owns ticket outcomes. Finance audits discrepancies. Track merchant retention separately from staff capacity.

### Acceptance walkthrough

Start with ₹900 processed against ₹1,500 approved. Choose successful retry, then duplicate notification. Two successes beyond approval must suppress the reply.

### When to change course

If bank delays explain most repeat contacts, invest in tracking. A capacity benefit still needs a paid pilot to establish merchant demand.

[Razorpay · Refund lifecycle](https://razorpay.com/docs/payments/refunds/) · [Razorpay · Refund API](https://razorpay.com/docs/api/refunds/) · [Razorpay · Webhook delivery](https://razorpay.com/docs/webhooks/validate-test/)

## Zoho Books · Two ways to make ₹9,800

[Launch prototype](https://prudhvi-netizen.github.io/india-product-studies/deposit-match.html) · [Source](deposit-match.html)

A balanced entry can still close the wrong invoice.

### Who needs it

A bookkeeper sees a direct payment and a batch settlement with the same net value. The cost of choosing the wrong record appears later when someone has to reopen the books.

### Minimum release

Compare a direct payment with one imported settlement for the same currency and period. Check the reference as well as the total. Require a documented fee. Leave posting and exceptions with the accountant.

### Interview exercise

Ask two bookkeepers to reconcile the same records independently. Reveal the settlement ID only after they choose. Discuss where they looked for the fee.

### Pilot and stop rule

Assign by organisation for one close cycle. Use independently verified corrections within 30 days per eligible deposit. Audit a random sample for silent errors. Stop on a false confident match. Measure extra review time.

### Event plan and owner

candidates_seen → reference_checked → match_reviewed → correction_logged. Accounting operations owns adjudication. Analytics should receive opaque deposit IDs only.

### Acceptance walkthrough

Start with a tie. Select S17, then remove fee evidence. Select T24 to inspect the direct transfer. A conflicting amount must hold the decision.

### When to change course

If genuine ties are rare, show the comparison only on demand. Avoid searching arbitrary receipt combinations that happen to sum to the deposit.

[Zoho Books India · Matching and adjustments](https://www.zoho.com/in/books/help/banking/matching-transactions.html)