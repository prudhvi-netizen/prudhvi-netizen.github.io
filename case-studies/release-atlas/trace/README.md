# Release Atlas / local change impact

**Project owner · [Prudhvi Kolla](https://prudhvi-netizen.github.io/)**  
[Open the experiment](https://prudhvi-netizen.github.io/case-studies/release-atlas/trace/) · [Review the checks and limitations](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/blob/main/case-studies/RELIABILITY.md)

Open index.html in a modern browser or visit the [hosted tool](https://prudhvi-netizen.github.io/case-studies/release-atlas/trace/). Load the checkout example and select core/price.ts. Six dependent files include three potential tests. Selecting api/charge.ts narrows this to three dependents and two tests. The example is synthetic.

Choose a JS or TypeScript folder and a changed path. The browser indexes literal relative imports, re-exports and require calls, builds reverse adjacency lists and traverses them breadth-first. Each file appears once at its shortest distance. A limited SVG shows forward layers for readability. The JSON download includes all reachable edges, cycles and folder-wide gaps. Treat exported filenames as private.

The source scanner uses tokens, not a full compiler. It skips package imports, path aliases and hidden folders. It flags unresolved paths and dynamic expressions where possible. Test names are heuristics. Confirm real coverage in CI. No source text enters the JSON. The page blocks outbound connections via its content security policy.

Run node test.cjs to check transitive reach, cycles, path resolution, comments, missing imports and test classification.
