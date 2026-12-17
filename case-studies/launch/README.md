# When the model is cheap and review is scarce

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/launch/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

The product owner can vary the minimum score gap for a local assistant. Each deferred message consumes a review slot. A misroute consumes an assumed number of review-cost equivalents, which can include lost time or later remediation. Those later costs do not draw on the same shift's capacity. The candidate policies include nine score gaps and manual review.

The [source table](https://github.com/prudhvi-netizen/llm-gateway/blob/9ccc29e1f00738587186daa4059baa73eea19e44/reports/meaning.json) records a single held-out split of 5,500 requests. These are measured counts, not a forecast. The economic model assumes perfect reviewers, no fixed charges and negligible local compute. Delay and unequal severity are excluded. Keep the original requests intact.

A policy must fit both the error allowance and the available slots. Among feasible policies, minimize review plus weighted errors. Break ties in favor of fewer errors. If none fits, show the minimum additional capacity under the same error allowance. This is a retrospective sensitivity analysis. A policy chosen here needs a new, untouched sample before rollout.

For a pilot, start on read-only requests with no automatic writes. First label a blinded sample of supported and unfamiliar requests. Set separate error budgets by severity before observing results. Track task completion and minutes of rework per completed task. Stop if a suggestion initiates an action or exceeds the agreed severe error budget. Reassess the observed cost of a mistake with the support lead before expanding.

Run `node test.cjs` for the constraint checks. The estimator does not score individual messages. Use the adjacent batch audit to inspect examples.
