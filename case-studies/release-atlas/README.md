# Release Atlas

[Open the interactive demo](https://prudhvi-netizen.github.io/case-studies/release-atlas/) · [Read the pilot plan](PILOT.md)

A billing change passes its price preview test. A retry still charges twice. Who owns the decision to hold the release?

Release Atlas connects a change list to a team-maintained map of services, customer actions, checks, owners and metrics. Every suggested link stays outside the release decision until a human maps it. All browser calculations run locally. The example companies, workflows and failures are independent teaching scenarios. The source links in the papers document existing product features only.

## Try it in 90 seconds

1. Open Chargebee. Two components touch the same retry path. One failed check blocks the release even though quote preview passes.
2. Mark single-debit as pass. The balance warning still needs evidence. Simulate all passing. The result requests human review.
3. Expand the editor and append new/credit_warning.ts on its own line. The text matcher suggests Growth. Prior results clear. An unmapped file still prevents clearance.
4. Restore the example. Set the long-job count to 21 and then 22. Flat pricing crosses zero. Compare the weighted plan with the cap. Export the memo and CSV.

## Run on a project

Open index.html locally or use the dependency-free Node 20+ CLI from this directory. Replace the example paths and checks with your team's own mapping. Use slash-separated directory prefixes. Each row holds directory, service, customer action, check ID, owner and metric in order.

```sh
node review.cjs --example > map.json
echo '{"price-preview":"pass","single-debit":"fail"}' > checks.json
printf 'src/meter/model.py\n' | node review.cjs map.json checks.json
node verify.cjs
```

For a real commit use `git diff --no-renames --name-only HEAD~1 HEAD | node review.cjs map.json checks.json` from the project root with the correct script and input paths. The CLI reads stdin and returns JSON. Exit 0 means ready for human review, 1 means unresolved, 2 means invalid input. Results are user-supplied. There is no authentication, automatic test execution or revision binding. Use a complete path list for binary files, renames and mode changes. The optional unified diff reader only extracts standard file headers. Review path coverage before relying on the graph. Use distinct names and stable test IDs. Shared IDs count once.

## Evidence

The deterministic engine applies every matching prefix. Any failed test takes precedence over missing evidence. For unknown paths the browser ranks mapping rows by cosine similarity over binary character trigram vectors weighted by smoothed inverse document frequency. The cutoff of 0.12 is illustrative. A similarity value is not a probability.

Run `node verify.cjs` to reproduce 2,055 policy configurations, release checks and ten hand-authored retrieval probes. Five of seven suggestions matched their intended workflow. Five of eight known workflows were recovered. The classifier confused invoice sums with invoice review and a selector with a checkout total. Generic replay wording produced no suggestion. Two unrelated paths received no suggestion. These small examples share vocabulary with the maps. They cannot establish general accuracy.

## Five product decisions

| Working paper | Decision | Demo |
|---|---|---|
| [Chargebee](chargebee.pdf) | Price by consumption or cap work | [Unit economics](https://prudhvi-netizen.github.io/case-studies/release-atlas/#chargebee) |
| [Nanonets](nanonets.pdf) | Allocate invoice review time | [Exception queue](https://prudhvi-netizen.github.io/case-studies/release-atlas/#nanonets) |
| [Postman](postman.pdf) | Preserve alerts after recovery | [Retry policy](https://prudhvi-netizen.github.io/case-studies/release-atlas/#postman) |
| [BrowserStack](browserstack.pdf) | Protect checkout during visual filtering | [Visual QA](https://prudhvi-netizen.github.io/case-studies/release-atlas/#browserstack) |
| [Sarvam AI](sarvam.pdf) | Evaluate booking errors alongside word error | [Voice UX](https://prudhvi-netizen.github.io/case-studies/release-atlas/#sarvam) |

AI assisted with the prototype, writing and analysis. No customer results, vendor evaluations or publication claims. The graph and business experiments are independent. A passing test cannot establish commercial impact.
