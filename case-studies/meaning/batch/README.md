# Intent audit

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/meaning/batch/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

Serve this folder inside the intent demo. It loads the parent model and binary. Run `node test.cjs` in this directory, or pass a path to the parent model directory. The starter rows are illustrative probes. Calibrate a policy on validation data and reserve a separate batch for final reporting. Unknown labels use oos. Repeated threshold tuning on test data biases estimates. No API calls or persistent storage.
