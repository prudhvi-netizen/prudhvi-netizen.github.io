# When the model is cheap and review is scarce

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/launch/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

The product owner can vary the minimum score gap for a local assistant. Each deferred message consumes a review slot. A misroute consumes an assumed number of review-cost equivalents, which can include lost time or later remediation. Those later costs do not draw on the same shift's capacity. The candidate policies include nine score gaps and manual review.

The [source table](https://github.com/prudhvi-netizen/llm-gateway/blob/9ccc29e1f00738587186daa4059baa73eea19e44/reports/meaning.json) records a single held-out split of 5,500 requests. These are measured counts, not a forecast. The economic model assumes perfect reviewers, no fixed charges and negligible local compute. Delay and unequal severity are excluded. Keep the original requests intact.

A policy must fit both the error allowance and the available slots. Among feasible policies, minimize review plus weighted errors. Break ties in favor of fewer errors. If none fits, show the minimum additional capacity under the same error allowance. This is a retrospective sensitivity analysis. A policy chosen here needs a new, untouched sample before rollout.

For a pilot, start on read-only requests with no automatic writes. First label a blinded sample of supported and unfamiliar requests. Set separate error budgets by severity before observing results. Track task completion and minutes of rework per completed task. Stop if a suggestion initiates an action or exceeds the agreed severe error budget. Reassess the observed cost of a mistake with the support lead before expanding.

Run `node test.cjs` for the constraint checks. The estimator does not score individual messages. Use the adjacent batch audit to inspect examples.

## [When a customer changes their mind](https://prudhvi-netizen.github.io/case-studies/launch/reversal.html)

**Updated decision** · Keep classification separate from permission to act. The targeted rule was chosen after inspecting test errors, and the original training pipeline used validation to select the threshold. This is a sensitivity check on two different splits. Neither is an untouched external evaluation.

At a 0.68 gap the targeted policy removed 16 wrong suggestions and added 86 reviews on the test split. It removed zero wrong suggestions and added 46 reviews on validation. Validation has a different traffic mix and fewer unsupported messages. The difference cannot establish its cause.

The separate stress test pairs 32 original requests with four withdrawal patterns each. It uses eight topics and fixed templates. Expected behavior is to defer all withdrawals. The default policy allowed 60 of 128 through, versus 16 with both checks. In exchange, correct suggestions on the original requests fell from 20 to 12. Topic suggestions are not executions. These correlated, deliberately constructed probes do not estimate real-world incidence. One base phrase matches a normalized CLINC150 example.

Use the dataset command below, then run from the repository root

```sh
node case-studies/launch/replay-check.cjs clinc.json > /tmp/atlas-splits.js
cmp /tmp/atlas-splits.js case-studies/launch/split-results.js
```

The interactive page runs the verified browser model on the template probes and optional text locally. Its export excludes custom input. The split table is precomputed with the same classifier.

## [Should we ship the filter?](https://prudhvi-netizen.github.io/case-studies/launch/review.html)

The comparison uses the current JavaScript model and rule set on both test partitions of CLINC150. A wrong suggestion means a proposed topic other than the target. Any proposal on an unsupported request is wrong. A deferral consumes a review and does not count as a correct suggestion. No action runs.

| Policy | Human reviews | Wrong suggestions | Wrong suggestions in three action categories |
| --- | ---: | ---: | ---: |
| Default gap 0.68 | 2,219 | 90 | 16 |
| Current wording filter at 0.68 | 2,425 | 89 | 16 |
| Gap 0.75 | 2,369 | 72 | 14 |
| Action review at 0.68 | 2,305 | 74 | 0 |

The current browser wording rule includes additional spellings. The older Python audit reports 203 extra reviews. Replaying the current browser implementation gives 206. The three action labels are make_call, text and calendar_update. I selected these after inspecting errors. Withholding every proposal for these labels mechanically eliminates errors in that subgroup. It does not demonstrate zero risk, and the broader threshold actually produces two fewer total errors. The comparison is exploratory.

### Replicate

From the repository root, using Node 24 and the exact dataset bytes, run

```sh
curl -fL https://raw.githubusercontent.com/clinc/oos-eval/828f8093932c8fe6ca7936c3d2e52903b1c523de/data/data_full.json -o clinc.json
node case-studies/launch/audit.cjs clinc.json > replay.js
cmp replay.js case-studies/launch/snapshot.js
node case-studies/verify.cjs
```

The script checks the dataset digest and records the model digest. Only aggregate counts and frequent label confusions are published. The projection reweights supported and unsupported rates independently. The defaults use a budget of 2,500 reviews, up to ten wrong suggestions in the three categories, and a relative error cost of 35 versus 10 for other errors. All are scenario assumptions. This is a fixed-volume sensitivity analysis with no confidence guarantee.

Source data adapted from [Larson et al. (2019)](https://aclanthology.org/D19-1131/), [CLINC150](https://github.com/clinc/oos-eval), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). AI tools assisted with implementation and analysis.
