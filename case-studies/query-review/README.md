# Query review queue

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/query-review/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

The [synthetic source](https://github.com/prudhvi-netizen/clinical-trial-operations-dashboard/blob/main/data/Queries.csv) is filtered to the 730 open records. Each row in data.js contains the numeric portion of QueryID, a form index and days since opening at the generator's reference date of September 30, 2026. No clinical priority is inferred. Effort estimates are hypothetical.

Run `node test.cjs` to compare three policies under 284 shift and age combinations. Every item remains accounted for. Sorting by review time within the old group maximizes the count of old items handled under the model. It can leave the very oldest waiting. Track maximum age as a separate check.
