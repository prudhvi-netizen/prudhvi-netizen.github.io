# Search decision lab

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/retrieval/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

[Interactive benchmark](https://prudhvi-netizen.github.io/case-studies/retrieval/)

Open index.html offline. Change the goal from browsing to early relevance. Lower the latency budget below 133.5 ms. Inspect the newly missed question q49 against BM25, then export the JSON record.

Data comes from [deep-research-agent](https://github.com/prudhvi-netizen/deep-research-agent/tree/7fea14bb0ce52d681099b74b77114c3bd281f47b). data.js embeds reports/retrieval_ablation.json, the count of evals/questions.jsonl and the question text for each recorded miss. Browser controls replay the recorded scores. They do not rerun search.

Run `node test.cjs` for 4,665 budget, metric and comparator combinations. The decision maximizes the recorded rounded metric within the mean latency constraint and chooses the faster option in ties. Paired tests use only discordant top-five outcomes. With headings versus BM25 there are four recoveries and one regression. The exact two-sided binomial p-value is 0.375. This is exploratory and cannot establish superiority or equivalence. The question set has no independent validation split, and mean retrieval latency excludes downstream answer generation.
