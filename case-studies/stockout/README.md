# When a month of stock arrives too late

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/stockout/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

[Try the simulator](https://prudhvi-netizen.github.io/case-studies/stockout/)

The sample starts with 300 available units over four weeks and 300 units of demand. Ninety sales disappear before inventory arrives. The planner has $300 to buy emergency units. A 95% target requires $370. Try funding the target, then move 50 inbound units from week three to week one. This lets an operator compare paying for extra supply with renegotiating delivery dates.

The solver first carries regular inventory forward. It then finds the cheapest schedule for every feasible recovery count by dynamic programming, charging a fixed order fee once per active week. Time is quadratic in total shortage and input is capped at 800 demanded units. With fixed weeks, state storage is linear. Run `node test.cjs` to compare with exhaustive enumeration on 1,000 small deterministic problems. No dependencies or API keys required.

These are illustrative assumptions. A pilot would measure late arrivals, override frequency and actual recovered margin under supplier capacity limits. The tool provides recommendations only.
