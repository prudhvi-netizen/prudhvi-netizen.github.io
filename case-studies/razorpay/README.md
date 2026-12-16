# Reconciling Partial Refunds With Merchant Return Approvals: A Razorpay Case Study

Prudhvi Kolla · Independent case study

[Paper](Razorpay-Refund-Desk.pdf) · [Working prototype](https://prudhvi-netizen.github.io/case-studies/razorpay/) · [IEEEtran source](Razorpay-Refund-Desk.tex)

A processed refund establishes the state of one transaction but may leave part of a merchant-approved return unexplained. We present a read-only reconciliation method that compares the approved amount with verified processed and pending records. A deterministic test suite passed 12,500 executions across ten synthetic patterns. Under illustrative staffing assumptions, the first-year break-even point is 63.6 seconds saved per covered initial reply. The software checks establish rule consistency within the test set. Customer outcomes require a merchant pilot.

## Reproduction

Open index.html locally to test the scenarios and edit the business assumptions. Compile Razorpay-Refund-Desk.tex twice with pdfLaTeX and the IEEEtran conference class. The supplied PDF is separately typeset in a two-column layout. Pagination may differ.

Run `node test-refunds.cjs --csv` for the synthetic checks.
