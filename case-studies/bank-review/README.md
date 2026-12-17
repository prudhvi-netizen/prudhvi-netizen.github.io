# A blocked PIN isn’t a PIN change

**Prudhvi Kolla · Independent AI product study**

[Try the model](https://prudhvi-netizen.github.io/case-studies/bank-review/) · [Plan committed before scoring](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/ae8288007600cce914126d3f15ee1b6421c79b05/case-studies/bank-review/PLAN.md)

## Decision

Hold the proposed three-queue pilot. A general assistant assigns a plausible banking topic to many requests that require a specialist. Restricting destinations cuts those mistakes, but it cannot tell a blocked PIN from a routine change. Keep manual triage and investigate a clarifying question with agents first.

| Policy | Correct | Wrong eligible | Outside scope | Review | Exceptions suggested |
| --- | ---: | ---: | ---: | ---: | ---: |
| Manual | 0 | 0 | 0 | 3,080 | 0 |
| Default | 56 | 6 | 301 | 2,717 | 42 |
| Wider gap | 55 | 5 | 233 | 2,787 | 29 |
| Three queues | 56 | 0 | 98 | 2,926 | 16 |

The restricted policy got 56 of 120 eligible tickets right (46.7%). Only 56 of 154 suggestions were correct (36.4%). Sixteen declined transfers bypassed manual review. All three gates failed. A related topic can still violate this service contract. None of these suggestions executed an action.

**Economics** · At 45 seconds saved per correct suggestion and three minutes lost per incorrect one, the restricted policy adds 252 minutes over manual triage. At those assumptions a correction would have to take 25.7 seconds or less to break even, before model and operations costs. These are sensitivity assumptions. There is no measured customer or financial impact.

## Reproduce from the repository root

Use Python 3 and Node 24. No package installation or API key is needed. Download the two pinned public datasets without changing line endings. The runner checks the input and model digests, scores each message locally and emits aggregates only.

```sh
curl -fL https://raw.githubusercontent.com/PolyAI-LDN/task-specific-datasets/9d081458ff52e53cf7e848f414e6e9344e4e6696/banking_data/test.csv -o banking77.csv
curl -fL https://raw.githubusercontent.com/clinc/oos-eval/828f8093932c8fe6ca7936c3d2e52903b1c523de/data/data_full.json -o clinc.json
cd case-studies/bank-review
python3 audit.py ../../banking77.csv ../../clinc.json > replay.js
cmp replay.js counts.js
node test.cjs
```

The assignment uses fixed score thresholds, no new training and no true labels at inference. The offline benchmark is separate from the editable live examples. Those examples were chosen after scoring to illustrate errors. Only aggregate results are distributed. Each row is a request, not a verified unique person.

**Overlap sensitivity** · Seven rows matched a normalized string in any CLINC150 split. Removing them leaves 3,073 requests. The restricted policy produces 55 correct suggestions and 98 outside-scope suggestions. The decision stands. This filter does not rule out paraphrases, related source material or label mismatch.

## Discovery and next test

Ask agents to compare recent redacted ticket handoffs. Which queues actually differ? How often do blocked-access cases need escalation? How many seconds does reassignment cost? If the same team handles both tasks, revisit the service contract before building a model.

If the distinction matters, compare manual triage with a no-credentials clarification flow on fresh, independently labeled traffic. Measure correct resolutions per staffed hour, repeat contacts and abandonment. Predefine a maximum acceptable error rate by severity. Stop on any attempted account action or sensitive-data request. Evaluate languages separately. Do not retune on this test.

## Sources

- Iñigo Casanueva et al. (2020), [Efficient Intent Detection with Dual Sentence Encoders](https://aclanthology.org/2020.nlp4convai-1.5/), [BANKING77 dataset](https://github.com/PolyAI-LDN/task-specific-datasets/tree/9d081458ff52e53cf7e848f414e6e9344e4e6696/banking_data).
- Stefan Larson et al. (2019), [An Evaluation Dataset for Intent Classification and Out-of-Scope Prediction](https://aclanthology.org/D19-1131/), [CLINC150](https://github.com/clinc/oos-eval), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- [Existing classifier and training notes](https://github.com/prudhvi-netizen/llm-gateway/blob/9ccc29e1f00738587186daa4059baa73eea19e44/MEANING.md). AI tools assisted with implementation, evaluation and writing.
