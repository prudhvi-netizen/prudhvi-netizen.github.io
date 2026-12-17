# LLM gateway outage replay

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/gateway/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

Open index.html locally. Use Node to run `node verify.cjs`. The demand and provider outcomes are synthetic. The UI cites the original benchmark. The model uses the same prices and latency ranges with a new sequential workload, deadline, fixed payload and shared outage control.

At the defaults, failover costs $1.23309 including misses. The breaker costs $1.23567 while rescuing three extra requests. Raising the cost of a miss above $0.00586 switches the preference to the breaker. CSV contains 400 group rows. Each group covers 20 requests per policy.
