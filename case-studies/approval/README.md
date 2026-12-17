# AETHER print release lab

Open index.html offline or [use the live lab](https://prudhvi-netizen.github.io/case-studies/approval/). Run `node test.cjs` to check role combinations, changed rosters, holds and duplicate releases.

This fictional state machine illustrates approval scope and single-use execution from the [TRUST gateway](https://github.com/prudhvi-netizen/aether-platform). Roles and prices are teaching assumptions. Sam operates the desk and can review other proposals. Alex can review or impose a hold. Agents can propose and simulate. Audit only observes.

The default example attempts authorization after the roster changes. Follow each highlighted step to recover. Export an editable local trace. To reconstruct it, pass the exported history array to replay in engine.js. The trace is unsigned and cannot establish authenticity. No production service is called.
