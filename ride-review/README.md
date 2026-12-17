# When should a booking assistant highlight a change?

**Product owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**

[Dubai rider study](https://prudhvi-netizen.github.io/ride-review/dubai.html) · [Berlin coordinator study](https://prudhvi-netizen.github.io/ride-review/berlin.html) · [Local analysis](https://prudhvi-netizen.github.io/ride-review/analysis.html)

**Status** · Research-ready prototypes. No participant findings, partnerships or revenue impact are claimed. The assistant drafts are scripted to isolate confirmation design from the variability of a language model. No booking or payment takes place.

## Product decision

A relevant topic prediction cannot authorize a transaction. Even a correctly recognized ride request can carry the wrong terminal or cost center. The smallest change worth testing is to show the previous value and the proposed value side by side when a material detail changes. Keep confirmation mandatory in both versions. Defer automatic dispatch and model retraining while testing whether presentation helps.

| Study | Public starting point | Proposed workflow | Risk to investigate |
| --- | --- | --- | --- |
| Dubai | [AskCareem launch](https://blog.careem.com/posts/from-the-everything-app-to-the-everything-agent-meet-askcareem) describes approval before booking or payment | A traveler checks a revised proposal | Terminal and time mistakes versus needless rejection of an acceptable price |
| Berlin | [Freenow Web Booker](https://support.free-now.com/hc/en-de/articles/6848378471954-How-can-I-book-a-taxi-using-the-Web-Booker) describes editable business bookings | A proposed assistant prepares a ride for a colleague | Passenger and billing mistakes versus blocked substitutions |

These sources establish product context only. They do not establish that either service has this problem. The designs and scenarios here are original and independent.

## Interview and study guide

1. Recruit separately. Start with six UAE residents who have arranged a ride to the airport recently and six Germany-based coordinators who have booked rides for colleagues. These are proposed discovery rounds, too small to prove a population effect.
2. Explain that participation is voluntary. Ask permission to collect a de-identified session file. Do not collect names, actual bookings, account details or payment information. Agree on a deletion date before accepting files.
3. Before the prototype, ask “Walk me through the last time you changed a booking. What did you check before confirming? What happened next?” Ask about the consequences and any existing workaround. Record the task, friction and evidence against the hypothesis. If no recurring problem emerges, reconsider the feature.
4. Give participants only their market link. Ask them to review the four fictional requests. Avoid pointing out the changed fields. Keep the first complete session only. Ask them to explain their decisions after the timed portion. Ask “What did you expect the button to do?” and “When did the screen make you hesitate?”
5. Ask participants to inspect the report before sharing voluntarily. Import all files for one market at once. A repeated ID counts once and conflicts invalidate the batch. The tool cannot detect one participant using several IDs. Record abandoned sessions separately. Never pool the two audiences.
6. Run native-language review and separate Arabic and German studies before generalizing from these English tasks. Check right-to-left layout, currency, times and passenger naming. This pilot cannot estimate localized comprehension.

## Measurement and launch gates

Each session sees four distinct tasks. A random byte selects one of eight balanced schedules. Each version includes a valid change and an invalid change. Each task appears under each version across four of the eight schedules. Assignment is random, so realized groups may be unbalanced. Order, task difficulty and repeated exposure can influence results.

Primary measure is incorrect approvals divided by invalid drafts for each version. Track unnecessary rejection per valid draft and median elapsed seconds alongside it. The timer includes interruptions and caps at one hour. Compare paired disagreements and inspect reasons. The synthetic example demonstrates a possible trade-off, with no external validity.

**Discovery gate** · Interview evidence of recurring friction and no unresolved critical misunderstanding are prerequisites to a larger trial. Prototype results alone cannot justify deployment. If errors fall but valid rejections increase, test selective highlighting rather than a universal warning.

**Live trial proposal** · Freeze model and policy versions, log whether the final payload matches the version the person approved, and invalidate approval on any material edit. Randomize at account level. Estimate sample size from verified baseline incident rates and a minimum effect agreed with operations before enrollment. Measure verified booking discrepancies per eligible session and monitor completion, support contacts and corrections. Suspend on any unconfirmed dispatch or mismatched approved payload. Retain the existing confirmation flow for rollback. No production integration exists here.

**Economics** · Minimum avoided errors per month equals monthly incremental cost plus extra correction costs, divided by cost per avoided incident, rounded up. Inputs are editable assumptions in AED or EUR. Validate against net recovery costs and contribution margin. Do not extrapolate deliberately seeded error rates to live traffic.

## Reproduce

Run `node ride-review/test.cjs` from the repository root. The tests exercise all 256 market, assignment and response combinations, duplicate handling, conflicting files and cost rounding. Files are processed locally and can be edited. Analytics represent voluntarily shared sessions, not verified unique users. AI tools assisted with implementation and analysis.
