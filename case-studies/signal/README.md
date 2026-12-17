# Signal

## When the Escalation Queue Outlasts the Shift

[Manuscript for author review](Signal-Author-Review.docx) · [Replication package](Signal-Replication.zip)

This draft has not been submitted to IEEE or peer reviewed. Authorship remains unconfirmed. The simulation compares 38,165 staffing schedules per service time using synthetic inputs. The ZIP preserves the original review notes and includes the scripts and expected results.

## Interactive study

[Start with the product decision](https://prudhvi-netizen.github.io/case-studies/signal/pilot.html) · [Pilot protocol](pilot-kit.md) · [Blank scorecard](scorecard.csv)

The pilot simulator replays eight hourly demand buckets against fixed staffing. Run `node pilot-check.cjs` for 360 deterministic scenarios checking conservation, staffing budgets and break-even fees. The assumptions are editable. No customer data or realized ROI is claimed.

[New study: escalation screening and reviewer capacity](https://prudhvi-netizen.github.io/case-studies/signal/lab.html)

[Open the release review](https://prudhvi-netizen.github.io/case-studies/signal/)

Should a support team let a classifier choose the queue? This is an independent product exercise built around five issue types from separate case studies. Real deployments would isolate each merchant’s data and use its own queue taxonomy.

## Decision

Keep humans in control. With a 0.40 similarity cutoff, the model routes 12 of 35 development tickets with zero errors. The separate challenge set exposes two mistakes among seven automatic routes. No cutoff on the tested grid satisfies both the illustrative challenge constraints of at least six routed and zero wrong. That gate is deliberately conservative and does not certify production readiness.

| Policy on development tickets | Reviews | Incorrect routes | Modeled cost |
| --- | ---: | ---: | ---: |
| Review every ticket | 35 | 0 assumed | ₹1,750 |
| Route every ticket | 0 | 11 | ₹4,400 |
| Threshold 0.40 with margin 0.06 | 23 | 0 | ₹1,150 |

A review costs ₹50 and a wrong route costs ₹400 by assumption. These are example inputs. The ₹600 difference omits operating costs and does not measure savings at a company.

## Reproduce the failure

1. Inspect the event ticket. A QR code scanned twice at an event resembles a repeated payment, although no purchase is described.
2. Inspect the refund denial in the challenge set. The model matches refund language and misses a concern about an unauthorized action.
3. Raise the threshold. Observe the trade-off between mistakes and coverage. Change the cost ratio and compare policies.
4. Record your preferred route and export the case-level evidence and decision memo.

## Evaluation contract

The browser computes binary TF-IDF cosine similarity against 20 fictional reference texts. It chooses the highest score per queue. A margin below 0.06 sends ambiguous cases to a human. No external APIs, account access, generative model or real support traffic are used. Scores are similarities, not calibrated probabilities.

The 35 development labels and 12 challenge labels are hand-authored. They share vocabulary and authorship with the reference set. The development set selects a cutoff, breaking ties by fewer errors and then a higher cutoff. The challenge set is visible, small and intentionally adversarial. Treat both as regression fixtures. Do not extrapolate them to production.

## Next experiment

Run a blind comparison of this baseline, multilingual retrieval and an existing triage workflow on a consented, redacted, independently labeled sample split by time and customer. Freeze candidate models before scoring. Stratify by language, intent and severity. Report selective error, coverage, cost per correctly routed ticket, latency and reviewer disagreement. Keep sensitive or unsupported requests in human review. Only consider a supervised pilot if the candidate beats current handling costs after inference and review costs, with no deterioration in severe-error risk.

## Local use

Open index.html with its two JavaScript files in the same folder. Run `node verify.cjs` to reproduce the threshold sweep. Input is processed locally. Use fictional examples because downloaded notes include session reviews.


## Research supplement · Prudhvi Kolla

[Manuscript](Signal.pdf) · [IEEEtran source](Signal.tex) · [Prediction ledger](predictions.csv) · [Sensitivity data](results.json) · [Paired probes](pairs.json) · [Neutral controls](controls.json)

Run `node verify.cjs` and `node research.cjs --check` from this directory. The second command rebuilds the comparisons in memory and checks them against the published outputs. Running without --check regenerates the files. No external packages or hosted inference are required. The paper is an independent technical manuscript. Its PDF was separately typeset. The LaTeX version requires IEEEtran.

The simulator uses the word model. The research panel compares three separately selected policies. Its price control holds the cutoffs fixed. The price arrays in results.json instead reselect the cutoff at each price. Each array records misroute cost, threshold, number routed, errors and total cost, in that order. The final panel's alternative refund owner changes only the displayed evaluation.

The prediction ledger uses one-based IDs within each split in engine.js. Queue codes are 0 partial refunds, 1 repeat payments, 2 modified bids, 3 payout destinations, 4 deposit matching and 5 human review. Each reference deletion rebuilds document frequencies and keeps the original cutoff. Each development deletion reselects the cutoff on the remaining 34 messages. Deterministic synthetic checks cannot support population estimates.

The three denial controls distinguish responding to an unfamiliar word from responding to a change in meaning. The labels express a hypothetical escalation policy. They are open to dispute. Do not use these examples as a future blind test set.

## Experiment 02 · Escalation and reviewer capacity

[Open the policy lab](https://prudhvi-netizen.github.io/case-studies/signal/lab.html) · [Technical paper](Escalation.pdf) · [LaTeX source](Escalation.tex)

Run `node audit.cjs --check` with Node 24. The script fits the same models as the browser, checks the two published prediction files and verifies the operating points. No external API or package installation is required. Run without --check to regenerate the CSVs.

The second experiment deliberately separates recognition of a topic from a decision to escalate. It uses 60 new constructed combinations of five topic descriptions and twelve endings. The first study’s reference bank is fixed. The learned gate sees the escalation label only. Its cross-validation holds out the indicated group. A 0.5 score is a cutoff, not an estimated chance of real-world harm.

| Protocol | Training rows per fold | Folds | Test decisions | What can go wrong |
|---|---:|---:|---:|---|
| Topic | 48 | 5 | 60 | Wording repeats across topics |
| Wording | 55 | 12 | 60 | Class proportions change |
| Paired | 50 | 36 | 360 | Each message is tested six times |

[Primary ledger](policy-audit.csv) contains zero-based topic and ending indices in policy.js. Expected review is binary. Predictions use original queue codes 0–4 and 5 for review. [Paired ledger](paired-audit.csv) stores the held-out pair, score and rule output for each test decision. Apply the learned threshold or the phrase screen to reproduce the combined decision. The baseline passed every constructed topic match. No aggregate across protocols is meaningful.

### Proposed service contract

1. Customer support owns the escalation taxonomy. Mandatory reviews are defined before labeling. Ambiguous ownership routes to a reviewer.
2. The intake service supplies a pseudonymous request key, tenant and language. Apply access checks, remove unnecessary identifiers and isolate reference banks by tenant.
3. Run topic retrieval and the escalation screen. Either may request review. Fail to manual intake on unsupported input, missing dependencies, stale configuration or disagreement on a mandatory case. A decision contains the model, rule and index versions, score, margin, reason and proposed destination.
4. Store a single decision per request and version. Deduplicate retries and join reviewer corrections and handling times by pseudonymous key. No transaction execution belongs in this service.
5. Operations owns staffing and queue age. Engineering owns latency, failures and rollback. Product owns resolved-case cost, auto-routing coverage and harm by language and intent. Pause a proposed pilot after any confirmed serious miss. Queue overload never authorizes bypassing review.

These are production requirements. The deployed browser experiment uses synthetic inputs, retrains in memory and has no live queue or backend. Its two-class projection ignores arrival bursts and assumes every review completes. Available daily slots are a necessary constraint, insufficient to guarantee a waiting-time target.
