# Release Atlas
**Product owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**

[Open workspace](https://prudhvi-netizen.github.io/release-atlas/) · [Review pilot results](https://prudhvi-netizen.github.io/release-atlas/results.html) · [Scanner and limitations](../case-studies/release-atlas/trace/)

## [Take the two-test challenge](https://prudhvi-netizen.github.io/release-atlas/decision.html)

A product team can start two tests immediately. The rest wait for full CI. Choose before seeing the failures. Then change the business assumptions without changing the code.

**The result that changed the product decision** · Every pair catches four of the same six seeded faults in total, but the identity of the missed faults differs. A product that ranks only by fault count would treat the pairs as interchangeable.

| First tests | Missed faults | Price guarantee | Payments outage |
| --- | --- | ---: | ---: |
| Charge + Retry | Rounding, discount | $3,100 | $600 |
| Charge + Quote | Duplicate retry, discount | $800 | $3,500 |
| Retry + Quote | Free item, discount | $1,400 | $1,400 |

These are illustrative rework costs across six separate exercises. Each fault occurs once. Early detection has zero incremental rework cost by assumption. The discount is a shared blind spot worth $500 in both examples. In the price guarantee scenario, switching from Charge + Retry to Charge + Quote reduces modeled late rework by $2,300. The same switch increases it by $2,900 in the outage scenario. A third immediate slot can recover only the costs of faults detected by the full suite.

**Product decision** · Keep the graph planner advisory. Let the reviewer see why the tool values redundant paths and flag customer-critical behavior that the graph does not represent. The lowest-cost pair is a retrospective comparison with knowledge of the six bugs. It cannot predict future failures. The exercise uses a fixed checkout graph and a deterministic optimizer, with no model calls.

**Pilot before rollout** · Randomize review order across matched historical changes. Compare the existing graph view against a view that asks reviewers to identify a customer-critical action before picking two tests. Hide CI outcomes until the choices are locked. Measure the share of known severe failures detected early, median selection time, and extra CI minutes. Report counts and uncertainty. Hold expansion if a previously caught critical failure moves to the late queue. Estimate actual remediation cost separately with incident owners. No production savings or adoption are claimed.

The browser runs the same checkout checks as the fault replay. The test suite compares 729 combinations of three possible costs over six faults with the extra assertion both on and off. [Decision logic](strategy.js) · [Checks](test.cjs)

## Decision under test

A reviewer gets a pricing change from a coding agent. The patch looks small. Which downstream tests should get attention while the full build runs? Release Atlas follows relative imports in reverse and shows one shortest chain to each candidate. Reviewers can check the chain against their own code. A deterministic scan keeps source local and makes the suggestion inspectable. No model evaluates the code.

The first audience is reviewers of JS or TS projects with at most 500 eligible files and 8 MiB. The product cannot infer runtime behavior, confirm assertions, run tests or approve a release. Folders with aliases or generated code need extra care.

## Pilot protocol

**Status** · Proposed study. The synthetic dashboard illustrates the arithmetic. No participants or business outcomes are claimed.

1. Recruit eight volunteer reviewers with permission to use their code locally. Ask each to describe the last change that surprised them. Record what they checked, how long it took and which failure they feared. Do not collect code or paths.
2. Prepare two previously resolved changes of comparable scope per reviewer with known CI results hidden. Alternate the order of normal review and Atlas-assisted review across reviewers. Use a different change in each condition. Freeze a three-test shortlist before revealing CI. Keep the full pipeline running.
3. Time the selection task. Record whether the shortlist contains a known failing test and whether the reviewer can explain the dependency. Track cases with no useful links separately. Ask “What evidence would have made you choose a different test?”
4. Let reviewers use the workspace on real changes for a week. Saving an answer is optional. On day eight or later request one final pilot JSON per consenting browser, including those that never returned. Never request the private graph. Import reports together on the results page.
5. Compare paired selection times and raw failure counts. As a proposed decision rule, continue to a larger trial only if at least six of eight reviewers are faster, no critical failure found by normal review is lost and at least half of eligible reporting profiles return. If fewer than eight complete the paired study, report the result as incomplete. Investigate every reported missing test. Even a successful pilot does not authorize skipping CI.

### Economics to validate

Estimate monthly hours released as reviews per month × median paired minutes saved ÷ 60. Deduct investigation time for misleading suggestions and recurring support effort. Use observed reviewer cost per hour before proposing a price. Distinguish active reviewer time from build waiting time. A faster shortlist alone does not prove a faster release.

### Data contract

The optional report contains version 1, a random 128-bit profile ID and up to 90 pairs of UTC day number and outcome. One answer per day. No background reporting or signup. Storage is local to the site origin. The sample graph cannot save an answer. Participants can preview, export and erase their own history. Reports are pseudonymous and editable. Keep shared reports private and agree on deletion before collection.

The dashboard rejects invalid inputs and inconsistent histories. It takes the longest matching snapshot per ID. Day 0 is the first saved review. Only profiles past day 7 count toward return rate. A second review on days 1–7 counts once. Missing reports, profile resets and multiple devices can bias results. The dashboard cannot infer visit-to-activation conversion.

### Reproduce

Run `node case-studies/verify.cjs` from the repository root with Node 24. Serve the repository root to try the browser UI. The shared scanner uses relative imports and the pilot does not load external dependencies. AI tools assisted with implementation, analysis and testing.

## Why remove a test?

[Jest](https://jestjs.io/docs/30.0/cli#--findrelatedtests-spaceseparatedlistofsourcefiles) can run tests related to selected files. [Nx](https://nx.dev/docs/kb/cipe-affected-project-graph) provides an affected project graph. The question explored here is what structural evidence survives when one selected test becomes unavailable. This is a design comparison, not a claim of market exclusivity.

Try the pricing and charging sample with a two-test budget. One test links both changes. Losing it leaves zero. Two tests can preserve both links after either test disappears. Add ui/quote.ts and inspect what happens to the guarantee. Both charge tests share code, so a common failure could invalidate both.

For each subset of up to four test files, count how many selected changes have a downstream test. Remove each test in turn and keep the smallest surviving count. Maximize that count, then initial reach, then the number of changes with two or more linked tests. Prefer shorter lists and break remaining ties by sorted path order. The comparison policy maximizes initial reach and then minimizes test count. The search includes the empty plan and stops before optimization if more than 24 candidates are found.

The solver is exact for the detected graph under these assumptions. Tests have equal cost and changes equal weight. Path reachability cannot establish assertion quality or failure independence. The regression suite independently enumerates 512 three-change relationship matrices at three budgets. The plan export contains filenames and must stay separate from pilot feedback.

## Replay before expanding the pilot

[Open failure replay](https://prudhvi-netizen.github.io/release-atlas/#evidence). The default two-file change set optimizes resilience to losing a test. It does not optimize fault detection. This makes it useful to ask a second question before trusting the shortlist.

| Default selection | Files | Seeded faults detected | After adding a ten-item assertion |
| --- | ---: | ---: | ---: |
| Minimum reach-maximizing list | 1 | 3/6 | 3/6 |
| Resilient list | 2 | 4/6 | 4/6 |
| Full toy suite | 3 | 5/6 | 6/6 |

The browser runs a separate checkout implementation in [evidence.js](evidence.js). It applies one fault at a time to the same example inputs. The clean control has to pass. The six hand-built faults cover fractional cents, quantity, zero pricing, a fee, duplicate retries and a bulk discount. Each fault counts once if at least one selected check detects it. For the discount, add an assertion that ten items at 100 cents should cost 900 cents. The import graph does not change. These fixtures intentionally reveal failure modes. They are too small and deliberately chosen to support any estimate of general performance.

### Local CI comparison

1. Open a source folder. Select the files changed in one revision and a budget before inspecting failures.
2. Run the full suite separately for that revision. Supply a UTF-8 JUnit XML report with a testsuite or testsuites root. Example case below.
3. Review unmatched cases, skipped cases and tests without results. Download the private comparison before changing the plan. Never send this private report as pilot feedback.

```xml
<testsuite name="checkout"><testcase file="tests/quote.spec.ts" name="round"><failure/></testcase></testsuite>
```

Only testcase file paths matching detected test files are attributed. A leading ./ and Windows path separators are normalized. No suffix guessing. A failure or error in any case marks that file failed, including a failed retry followed by a pass. The comparison counts failing files, not failed assertions. A clean run contains no evidence of sensitivity. The importer cannot verify the revision, completeness, flaky status or truth of a report. Reruns and custom reporter status attributes need review. All processing is local.

For external validation, use multiple historical revisions with held-back outcomes. Include a baseline selected by reviewers at the same budget. Record first-failure time and which severe failures would have been delayed. Preserve full CI regardless of graph reach.
