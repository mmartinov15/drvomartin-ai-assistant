
# Response Consistency Evaluation

## Results

- Total tests: 7
- Passed: 6
- Failed: 1
- Pass rate: 85.7%

## Detected limitation

The validator recognizes explicit recommendations
using "preporučujemo" and "predlažemo".

It does not detect all alternative recommendation
phrases.

Failed example:
"Najbolji izbor za vas je Bentwood."

Expected: 1 consistency issue
Actual: 0 issues

## Conclusion

Regex-based validation has limited semantic coverage.

Future architecture:
1. Classify customer intent and collection.
2. Validate business rules.
3. Generate the customer-facing reply using the
   validated collection.

## Status

Known limitation documented.
Do not use this validator as the sole guarantee
of response consistency.
