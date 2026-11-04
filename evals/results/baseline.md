
# AI Evaluation Baseline

Project: drvomARTin AI Shopping Assistant
Model: qwen3:1.7b
Evaluation: Holdout
Test cases: 10

## Results

Collection Accuracy: 80%
Intent Accuracy: 100%

Average Latency: ~7.28 seconds
Maximum Latency: 18.402 seconds

## Failed Cases

Test 11:
Expected: Memory
Actual: Other
Issue: Model failed to recognize "dlaku mačke".

Test 13:
Expected: Bentwood
Actual: Other
Issue: Model failed to associate the wood-bending
technique with the Bentwood collection.

## Limitations

- Small evaluation dataset.
- Single run per question.
- Results include business-rule corrections.
- Response factual accuracy was not evaluated.
