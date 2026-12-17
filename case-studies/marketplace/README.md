# Split order planner

For each fictional farm, consider buying zero or an integer quantity up to stock and demand. For each total quantity retain the cheapest partial plan. Add a pickup fee once per farm. Break equal-cost ties using the fewest participating farms. A partial plan is labeled explicitly. No checkout or payment occurs.

Run `node test.cjs` to compare against complete enumeration of three-seller scenarios across 1,080 combinations. Verify delivery windows, quality and substitutions with actual buyers before applying any automatic allocation.
