# Should a general assistant route banking support tickets?

**Evaluation plan · Prudhvi Kolla · Independent portfolio study**

This plan fixes the comparison before the first scoring run for this study. The category list, dataset description and public examples were available at design time. This is a product simulation with a public external benchmark, not a formal preregistration or a customer deployment.

## Intended use

A support agent can receive a topic suggestion for three queues. Everything else should go to manual triage. A suggestion never authorizes a transfer, account change or other action.

Use all 3,080 rows in [BANKING77 test.csv](https://github.com/PolyAI-LDN/task-specific-datasets/blob/9d081458ff52e53cf7e848f414e6e9344e4e6696/banking_data/test.csv), from [Casanueva et al., 2020](https://aclanthology.org/2020.nlp4convai-1.5/). Use the unchanged browser classifier and weights at [this portfolio revision](https://github.com/prudhvi-netizen/prudhvi-netizen.github.io/tree/a23aadbbbaf70de49156dcd4654c2d041ec8b214/case-studies/meaning). Do not train or tune on the new data.

| BANKING77 label | Accepted CLINC topic |
| --- | --- |
| exchange_rate | exchange_rate |
| change_pin | pin_change |
| declined_card_payment | card_declined |

The other 74 labels require review under this proposed service contract, including related topics. Report cancellations, pending transfers, failed transfers, declined transfers, recipient non-receipt and disallowed beneficiaries separately. The crosswalk and service boundary are design choices, not universal semantic truth.

## Fixed comparisons and decision

Compare manual triage, the default score gap of 0.68, the wider gap of 0.75, and a 0.68 policy that also requires the predicted topic to be one of the three allowed destinations. Use no wording filter. Count rejected or unsupported model inputs as reviews. No access to the true label at routing time.

Report correct suggestions, wrong supported suggestions, out-of-scope suggestions, deferrals, precision among suggestions and correct suggestions divided by eligible requests. Show counts per source category. Check for text overlap against CLINC150 after lowercasing and stripping non-ASCII-alphanumeric characters. Keep all rows for the primary comparison and report sensitivity excluding overlaps.

For this exercise, advance to a shadow pilot only if at least half of eligible tickets receive a correct suggestion, at least 95% of suggestions are correct, and none of the six transfer exception categories bypasses review. Otherwise hold. These thresholds are proposed priorities, not industry standards. No result permits automated actions. The benchmark is balanced by label and does not establish traffic mix, financial impact or operational safety.
