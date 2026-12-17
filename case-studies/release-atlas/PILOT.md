# Release Atlas | Pilot decision

**Recommendation** Run an advisory replay with billing teams before building a hosted integration. Keep deployment authority with the release owner.

## Buyer and pain

The engineering manager pays for interruptions. The release lead spends time finding which customer promises a pull request could affect. A QA owner knows the critical tests, but a code owner may have no visibility into a duplicate debit. The question for discovery is how often the team loses time reconstructing these connections.

Ask five release leads to reconstruct their last delayed release using the actual checklist. Record where they sought evidence, who was interrupted, how long they waited and which link was missing. Ask for a recent release where the checklist worked perfectly. Stop if maintaining a separate map requires more weekly effort than the observed search time.

## Smallest credible test

Recruit two willing teams. Use an approved local copy of historical change lists. Start with 30 completed changes per team, including uneventful releases. Freeze the map before scoring the most recent third. Tag outcomes with two independent reviewers, hide model outputs, resolve disagreements with an incident owner and retain unknowns. Exclude post-release evidence from all inputs. Keep permission to use the data separate from permission to share results.

Compare the existing checklist, exact mapping alone and mapping plus suggestions. Assign reviewers to different arms for the same change and rotate assignments across changes. Avoid showing the same change twice to a reviewer. Measure minutes to a correct decision, critical workflows omitted, unnecessary escalations and weekly mapping time. Record explanation quality using the fraction of decisions with a traceable check and an owner. Report paired differences by team and include failures in the denominator. A pilot this small cannot establish rare-event safety.

## Decision rule

Provisional targets are a 20% reduction in median time to correct review and zero newly missed critical workflows. Pause immediately on a false clearance. If suggestions add no time savings over exact mapping, remove suggestions. If adoption requires a second source of truth, generate mappings from existing service ownership and test manifests before expanding.

At 80 reviews a month and six minutes saved per review, the gross saving is eight hours. Four hours spent on mapping halves that gain. At an illustrative $60 per hour the remaining value is $240 per month before integration and support. This is a ceiling for a pricing conversation. Measure willingness to pay separately.

## Roadmap and constraints

First bind each result to a revision and expiry time. Next detect stale maps and assign owners. Only then compare semantic retrieval against the local baseline on unseen repositories. A model has to earn the cost and privacy burden of sending code off-device. Keep the no-upload option.

For an interview, demonstrate a failure before showing the graph. Change one assumption until the preferred policy reverses. Explain what evidence would convince you to cancel the product. Distinguish a tested prototype from an observed customer outcome.
