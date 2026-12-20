### Investigation

Investigation requests are read-only. They produce a cited explanation, comparison, summary or recommendation, not a code change. Use [Design](design.md) when the requested result is a proposal for a future change.

1. Trace the code the question concerns. Use `skill:how` to explain the current flow or ownership, and `skill:why` for motivation or history.
2. For interface research or critique, use `skill:human-interface-design` to choose the read-only workflow. Distinguish observed behavior from documentation and assumptions. Do not start a prototype.
3. Cite the sources that establish the answer. Explain the relevant constraints and uncertainties. When comparing alternatives, recommend one and explain the decisive tradeoff. Use a table if readers need to compare several attributes.

No PR, babysit, implementation, or proposed design review. If the investigation leads to an authorized change, route that work to Bug fix or Feature with the evidence you already have.

**Reply:** the investigation output. For "are we sure?" answers, include your real judgment with reasons. Push back if the premise is wrong (see Autonomy).

```drive
{
  "when": "Deliver findings without changing the user's workspace. Includes explanation, diagnosis, reproduction, review, comparison, measurement and recommendations among existing options. A temporary script created and run in a disposable checkout to gather evidence is part of the investigation.",
  "acceptance": {
    "collect": "Use the supplied material when sufficient. Otherwise locate the source excerpts or authorized observations needed to answer the question. For a requested reproduction, capture the actual result even if it is an error.",
    "criterion": "The answer addresses the requested question or report using the available facts and distinguishes inference from observation. A reproduced failure can establish the finding; no repair is required."
  },
  "steps": [
    {"role":"investigate", "skill":"how", "inputs":[], "pass":"Locate relevant sources and separate observations from interpretations.", "on":{}},
    {"role":"plan", "skill":"how", "inputs":["observations","findings"], "pass":"Identify the questions to answer and what sources or authorized observations can settle them.", "on":{}},
    {"role":"verify", "skill":"principle-prove-it-works", "inputs":["findings"], "pass":"Collect observations without changing the subject of the investigation, drawing conclusions or drafting the answer.", "on":{"evidence":"verify"}},
    {"role":"answer", "skill":"technical-writing", "inputs":["observations","proof","notes","findings"], "pass":"Answer the question from the available evidence and distinguish unresolved facts from conclusions.", "on":{"reply":"answer","evidence":"verify"}}
  ]
}
```
