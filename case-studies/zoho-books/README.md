# Resolving Equal-Value Deposit Matches With Settlement Evidence: A Zoho Books Case Study

Prudhvi Kolla · Independent case study

[Paper](Zoho-Books-Deposit-Match.pdf) · [Working prototype](https://prudhvi-netizen.github.io/case-studies/zoho-books/) · [IEEEtran source](Zoho-Books-Deposit-Match.tex)

An exact amount match can assign a bank deposit to the wrong receipt when a settlement nets to the same amount as a direct transfer. We propose a reference-based review rule for competing matches and examine a constructed audit with disproportionate sampling. The raw error estimate is 5.5%, whereas weighting by ledger volume yields 1.45%. A separate cost analysis shows that additional review work can eliminate the expected operating benefit.

## Reproduction

Open index.html locally to test the scenarios and edit the business assumptions. Compile Zoho-Books-Deposit-Match.tex twice with pdfLaTeX and the IEEEtran conference class. The supplied PDF is separately typeset in a two-column layout. Pagination may differ.
