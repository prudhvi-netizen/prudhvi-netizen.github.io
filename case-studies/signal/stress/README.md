# Capacity stress test

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/signal/stress/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

Use the parent Signal planning.js. Run node test.cjs from this folder or pass the relative path to planning.js. For every scenario, the solver searches for the least integer staffing level at or above three yielding a closing backlog of at most 0.000001. The same two-seat midday shift is feasible across this search. More staff therefore never reduce hourly capacity. Sort staffing requirements and take the nearest-rank percentile for the requested coverage. Each row is a modeled stress point. No probabilities or real demand frequencies are inferred.
