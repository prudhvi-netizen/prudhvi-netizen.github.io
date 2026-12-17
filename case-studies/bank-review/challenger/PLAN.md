# Banking triage · follow-up protocol

**Prudhvi Kolla · Independent product experiment**

The existing general model missed all three product gates on the [original study](../PLAN.md). Can narrow domain training improve routing enough to justify shadow evaluation? This is a follow-up after seeing that benchmark. The original public test set is a secondary regression check only.

## Freeze before training

- Use [BANKING77](https://github.com/PolyAI-LDN/task-specific-datasets/tree/9d081458ff52e53cf7e848f414e6e9344e4e6696/banking_data) train.csv. Exclude normalized text matches to the public test split and any CLINC150 partition. Group remaining rows by lowercase ASCII letters and digits only. Assign groups by SHA-256 of that normalized string modulo 10. Use buckets 0–5 for training, 6–7 for threshold selection and 8–9 for the internal holdout. No label-based assignment. Report split sizes.
- Keep the three target categories, six transfer exceptions and product criteria from the original study. Compare against the original three-queue rule at gap 0.68 on the same rows.
- Train three one-versus-rest linear SVMs with word unigrams and bigrams plus within-word character trigrams. Use binary features with at least two training occurrences in distinct documents, IDF weighting and L2 normalization. Use C=1, balanced class weights and fixed seed 42. Round the deployed parameters to six decimal places before scoring.
- Use the highest of the three decision scores. Below threshold, defer. Search thresholds from −1 to 1 in increments of 0.05 on the selection split. Among candidates with at least 95% precision and no transfer exceptions suggested, maximize correct suggestions, then minimize errors, then favor the higher threshold. If none qualifies, report that fact and use 0 as an exploratory fallback. No second tuning pass.
- Evaluate once on the internal holdout and report the public test replay separately. Show the same three gates of 50% eligible recovery, 95% precision and zero exception suggestions. Require all three on both evaluation sets and a qualifying selection threshold to propose shadow mode. Otherwise retain manual triage. No result permits autonomous action.
- Show Wilson 95% intervals for precision as a descriptive uncertainty check. A point estimate cannot demonstrate safety. Test routing locally in the browser with no account access. Do not infer business savings or count model predictions as customer outcomes.

Data by [Casanueva et al. (2020)](https://aclanthology.org/2020.nlp4convai-1.5/). Evaluation design is informed by earlier results. This is a versioned plan, not formal preregistration.
