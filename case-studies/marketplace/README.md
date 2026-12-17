# Split order planner

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/marketplace/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

For each fictional farm, consider buying zero or an integer quantity up to stock and demand. For each total quantity retain the cheapest partial plan. Add a pickup fee once per farm. Break equal-cost ties using the fewest participating farms. A partial plan is labeled explicitly. No checkout or payment occurs.

Run `node test.cjs` to compare against complete enumeration of three-seller scenarios across 1,080 combinations. Verify delivery windows, quality and substitutions with actual buyers before applying any automatic allocation.
