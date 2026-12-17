# Signal | Pilot protocol

Prepared by Prudhvi Kolla. Proposed study, no pilot observations collected.

## Discovery

Ask a frontline lead to reconstruct the last transfer from the original message through final resolution. Ask who knew the correct owner first, which handoff added time, and how an exception reached a specialist. Review ten consecutive transfers alongside correctly routed controls. Obtain an agreed definition of a serious miss before building labels. Ask finance which staffing bill would actually change. If waiting after assignment dominates, test a process change first.

| Option | Evidence required | Reason to reject |
|---|---|---|
| Update the intake form | Customers can identify intent reliably | Drop-off or inaccessible labels |
| Change shifts | Peaks repeat and staff hours can move | Overtime or a new backlog in a different queue |
| Rules only | Stable phrases and low exception risk | Serious misses on implicit wording |
| Rules with a classifier | Better safety without exceeding capacity | Extra reviews outweigh avoided misses |
| Multilingual retrieval or hosted LLM | Independent gains on difficult languages and intent | Data constraints, latency or marginal cost |

## Evaluation agreement

1. Pin the policy, model, taxonomy, dates, unit of assignment and rollback owner. Use one tenant and keep related conversations together. Obtain approval for data use. Do not commit private data.
2. Ask two reviewers to label independently. Adjudicate disagreements before revealing predictions. Keep unresolved records visible. Report individual language results and missing-label rates.
3. Split by time and conversation. Freeze the candidate before opening the final sample. Keep a random production sample alongside an enriched sample of severe cases. Never pool them to estimate prevalence.
4. Compare against the existing workflow. For a real pilot, use a power calculation based on baseline resolution rates and the smallest worthwhile improvement. Do not infer readiness from synthetic repetitions.
5. For illustration, if the tolerated miss rate is 1%, 299 independent, representative escalation cases with zero misses would put the exact one-sided 95% binomial upper bound below 1%. The bound is 1 − 0.05^(1/n). Repeated templates and correlated cases violate the independence assumption. This check alone cannot authorize a release.

## Metrics to sign off

- Escalation miss rate = serious cases sent to routine handling / adjudicated serious cases.
- Routine referral rate = routine cases unnecessarily escalated / adjudicated routine cases.
- Correct resolution = independently confirmed correct resolutions without a related reopen in seven days / all assigned eligible cases with a full observation window. Unresolved cases stay in the denominator.
- Cost per correct resolution = total handling, escalation, follow-up and model spend / verified correct resolutions. Leave undefined when there are none.
- Operational load = open cases at close, oldest waiting case and p95 time to the first correct desk. Hourly expected backlog cannot establish a waiting-time percentile.

## Decision record

The operations lead must confirm that the busiest observed schedule is feasible. The engineering owner must demonstrate manual fallback and version rollback. The product owner must present conservative modeled value, actual incremental operating cost, data quality and evidence of willingness to pay. A serious miss triggers a pause and incident review. Expand one cohort at a time only after safety, capacity and value have separate sign-offs.
