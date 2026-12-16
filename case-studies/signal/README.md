# Signal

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
