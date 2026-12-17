# Banking support • Should we pilot queue suggestions?

Prudhvi Kolla · [Run both models](https://prudhvi-netizen.github.io/case-studies/bank-review/challenger/) · [Protocol committed before fitting](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/a5d2742019c226c337803f33c6d36f57511ca9b5/case-studies/bank-review/challenger/PLAN.md)

**Keep manual triage.** In 2,023 held-out requests the specialist made 34 more correct suggestions and 40 fewer mistakes than the general model. Three transfer exceptions reached ordinary queues, up from two. A support lead would have to investigate those three before a pilot. No selection cutoff qualified. All specialist results use the exploratory fallback.

## What to investigate

Eight of 18 specialist errors were disputes about rates already applied to card payments or withdrawals. A question about an existing transaction might separate these from quote requests. Even perfectly deferring all eight would leave 69 correct out of 79 suggestions (87.3%). That falls short of 95%, and the transfer failures would remain. Test the distinction with agents before funding another model.

The demo calculates the change in staff seconds as additional correct suggestions × seconds saved + avoided errors × correction seconds − additional transfer mistakes × extra seconds. At 15, 60 and 600 seconds respectively that gives 2,310 seconds on the holdout. The break-even transfer surcharge is 48.5 minutes. These inputs are assumptions. Measure them with blinded, timed review of the same ticket mix before making a business case.

## Reproduce from the repository root

Use Node.js 20+ and Python with NumPy 2.3.5 and scikit-learn 1.8.0 in a clean environment.

```sh
set -e
d=$(mktemp -d)
bank=https://raw.githubusercontent.com/PolyAI-LDN/task-specific-datasets/9d081458ff52e53cf7e848f414e6e9344e4e6696/banking_data
curl -fsSL "$bank/train.csv" -o "$d/train.csv"
curl -fsSL "$bank/test.csv" -o "$d/test.csv"
curl -fsSL https://raw.githubusercontent.com/clinc/oos-eval/828f8093932c8fe6ca7936c3d2e52903b1c523de/data/data_full.json -o "$d/clinc.json"
cd case-studies/bank-review/challenger
OPENBLAS_NUM_THREADS=1 python train.py "$d/train.csv" "$d/test.csv" "$d/clinc.json"
node test.cjs
git diff --stat -- weights.json report.js
```

Training verifies source hashes and split disjointness, then compares Python scores to browser inference within 0.0001. Exact binary reproducibility may vary by platform. Run node case-studies/verify.cjs from the root for offline regression checks without training. Serve the repository root on localhost for Web Crypto.

The general classifier uses its existing 0.68 margin and three mapped queues. The specialist uses three balanced one-vs-rest linear SVMs with binary TF-IDF features. Their scores are uncalibrated. A cutoff grid runs only on the selection split. Normalized text grouping cannot remove all near duplicates. The official test previously informed this project. No live banking data, customer research or measured financial returns are claimed.

Data credit goes to [Casanueva et al., BANKING77](https://aclanthology.org/2020.nlp4convai-1.5/) and [Larson et al., CLINC150](https://aclanthology.org/D19-1131/). See the linked repositories in the reproduction commands for source terms. Independent portfolio project with AI assistance in implementation and analysis.

## [What is one question worth?](https://prudhvi-netizen.github.io/case-studies/bank-review/challenger/clarification.html)

This follow-up was designed after reading the holdout. Running train.py also regenerates audit.js via clarify.cjs, using the exact same inference and comparing queue totals to report.js. The three buckets are ordered as rate quote, PIN change and card decline. Transfer errors are a subset of wrong suggestions.

The simulator enumerates Human, Direct and Ask for each bucket. Asking costs one prompt per issued suggestion. Given a retention rate k and interception rate c, the remaining counts for that bucket are k × correct, (1 − c) × wrong and (1 − c) × transfer errors. Unanswered requests return to manual review. Deferrals never add new correct suggestions. Precision is undefined for zero suggestions. Comparisons use integer hundredths of expected counts before rounding. Passing a scenario cannot authorize a release.

The two-queue direct policy scores 45/47 on selection and 45/56 on holdout. The perfect-answer bound asks 27 rate and 29 PIN questions on holdout. It suppresses the 31 card suggestions. At 80% retention it recovers 36/72 eligible requests. At 79% it misses the recovery target. Even a 1% false confirmation rate leaves positive expected transfer errors for any prompted queue containing such mistakes. The imperfect preset (85% retention and 95% interception) is illustrative. No customer responses were observed.

The offline suite checks 27 policies × 21 retention levels × 21 interception levels × 3 splits. The CSV uses full precision fractions and blank cells for undefined precision.

## [The second opinion](https://prudhvi-netizen.github.io/case-studies/bank-review/challenger/shift.html)

The reviewer makes a first decision before seeing the classifier. A second choice confirms or replaces it. Undo revisits only the last final call. Each set includes a transfer correction or negation that the live model sends to a card queue. The review distinguishes changes toward the answer key, changes away from it and incorrect choices that stayed incorrect. It counts the model's negative scores as manual review. Decisions stay in memory and an optional Markdown export is created locally.

The 16 fictional probes were selected after scoring to expose weaknesses. Never combine their scores with BANKING77 results. Recall, repetition and the second look itself can influence choices. A follow-up study should randomize agent access to suggestions, keep both arms on the same two-step workflow, use unseen tickets and compare final transfer errors and time to correct assignment. No study participants or measured productivity improvements are claimed.
