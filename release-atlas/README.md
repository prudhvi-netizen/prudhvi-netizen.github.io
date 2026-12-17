# Release Atlas
**Product owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**

[Open workspace](https://prudhvi-netizen.github.io/release-atlas/) · [Review pilot results](https://prudhvi-netizen.github.io/release-atlas/results.html) · [Scanner and limitations](../case-studies/release-atlas/trace/)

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
