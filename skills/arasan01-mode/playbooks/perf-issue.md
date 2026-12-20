### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

1. Capture a baseline trace via the matching driver skill. Vet the baseline, and each later number, with `skill:benchmark-checklist`.
2. Trace the affected code using [pre-change grounding](../SKILL.md#before-choosing-a-change). Use it to form hypotheses, not to claim a performance ceiling without measuring.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, use `skill:architect` first. Assign implementation under native delegation rules. Review the diff independently of its author and capture a post-fix trace.
   Apply `skill:principle-sequence-verifiable-units`, verifying each attempt before trying the next.
4. Parse and compare the artifacts with tools for their format, per `playbooks/trace-forensics.md`. Use JSON-to-sqlite conversion only when a structured export fits. "Inconclusive" or wrong-surface is not a pass. Flag it.
5. If a PR is authorized, follow [Opening a PR](opening-a-pr.md) and cite the measurement.

For sustained improvement against a metric rather than a one-off fix, use the Hillclimb playbook (`playbooks/hillclimb.md`).

**Reply:** baseline number, post-fix number, delta, artifact path.

```drive
{
  "when": "Improve measured performance or resource use, including an optimization conditional on the baseline. Measurement alone is investigation, even when it needs a temporary script.",
  "acceptance": {
    "collect": "Locate the baseline metric and workload. For an authorized optimization, capture the same metric under comparable conditions and the result showing the required work still occurs. Reuse applicable measurements.",
    "criterion": "Comparable measurements show the requested improvement without losing required work or changing required results. If the baseline rules out optimization under the brief, assess only the requested baseline finding."
  },
  "steps": [
    {"role":"investigate", "skill":"how", "inputs":[], "pass":"Identify the workload, affected path and performance symptom.", "on":{}},
    {"role":"plan", "skill":"benchmark-checklist", "inputs":["observations","findings"], "pass":"Identify comparable inputs, the metric and the check that the intended work still happens.", "on":{}},
    {"role":"baseline", "skill":"benchmark-checklist", "inputs":["findings"], "pass":"Establish the pre-change metric and workload from existing data or an authorized measurement.", "on":{}},
    {"role":"diagnose", "skill":"principle-explain-the-number", "inputs":["observations","baseline","findings"], "pass":"Identify the limiting work from the baseline and rule out measurement artifacts.", "on":{"evidence":"baseline"}},
    {"role":"implement", "skill":"principle-laziness-protocol", "inputs":["observations","baseline","proposal","findings"], "pass":"Reduce the limiting work while preserving the required result.", "on":{}},
    {"role":"verify", "skill":"benchmark-checklist", "inputs":["files","baseline","findings"], "pass":"Collect measurements and workload results. Do not change the measured implementation or judge the optimization.", "on":{"evidence":"verify"}},
    {"role":"review", "skill":"principle-explain-the-number", "inputs":["files"], "pass":"Check the optimization for lost work, changed results or a defect in the affected path.", "on":{"defect":"implement","evidence":"verify"}},
    {"role":"answer", "skill":"technical-writing", "inputs":["observations","proof","notes","findings"], "pass":"Report comparable measurements, their difference and any limits on interpretation.", "on":{"reply":"answer","evidence":"verify"}}
  ]
}
```
