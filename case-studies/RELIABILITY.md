# AI product experiments · Reliability and evidence

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Portfolio](https://prudhvi-netizen.github.io/#featured) · [All ten experiments](https://prudhvi-netizen.github.io/case-studies/) · [Test runner](verify.cjs)

## What would change a launch decision?

| Product | Decision today | Evidence needed to expand |
| --- | --- | --- |
| Release Atlas | Suggest tests to run first. Keep the full suite. | Replay historical failures. Compare time to first failure and count critical failures missed by the shortlist. |
| Meaning | Suggest a topic and ask before taking action. | Evaluate unseen wording pairs with independent labels. Count reversed instructions and extra reviews separately. |
| Launch Simulator | Start with a read-only pilot. At 1,600 reviews, hold the full rollout. | Measure rework and available review capacity across peak shifts. Reprice mistakes by severity before choosing a threshold. |

## Run all ten suites

From a checkout of this repository, run `node case-studies/verify.cjs` with Node 24. No installation, network access or API key is required. The command exits on the first failed suite. It checks the ten experiments locally. Run it again after any change.

| Experiment | What to reproduce | What remains uncertain |
| --- | --- | --- |
| [Release Atlas](https://prudhvi-netizen.github.io/case-studies/release-atlas/trace/) | Choose core/price.ts, then api/charge.ts. The sample moves from six dependents and three candidate tests to three and two. | This is a heuristic import scan. Run full CI to check actual coverage. A skipped package may be an alias. |
| [Meaning](https://prudhvi-netizen.github.io/case-studies/meaning/batch/) | Restore the 13 examples. At 0.68, the wording filter changes one wrong route into one deferral. Eight correct routes stay fixed. | These examples check regressions. They cannot estimate live accuracy. The optional filter misses some negations and may flag harmless requests. |
| [Launch](https://prudhvi-netizen.github.io/case-studies/launch/) | Reset, then cut staffing. The default policy has 131 spare reviews and room for 28 more errors. The smaller team falls 619 reviews short under the same error limit. | Counts describe one held-out split. Capacity, perfect reviewers and error costs are assumptions. These margins are arithmetic, not confidence intervals. |

The launch checks compare all nine rows with a frozen extract from the [evaluation report](https://github.com/prudhvi-netizen/llm-gateway/blob/9ccc29e1f00738587186daa4059baa73eea19e44/reports/meaning.json). The 0.68 row comes from the selected 128 variant's test result. The other eight come from the tradeoffs table. The batch wording filter is a separate experiment and does not alter those counts.

The browser checks the model file against its expected SHA-256 digest before inference. Serve the site on HTTPS or localhost. A failed check disables model predictions. For a new model, rerun evaluation and review the expected counts and digest together.

The remaining suites exercise retrieval policy choices, staffing, gateway replay, approval changes, stock allocation, queue ordering and farm selection. A passing suite checks specified behavior on fixtures. It cannot certify business outcomes, uptime or browser compatibility.

## Project credits

Prudhvi Kolla owns this independent portfolio. AI tools assisted with implementation, testing and analysis. The linked datasets, research and software retain their original attribution and licenses.
