### Design

Return a proposal or plan, not an implementation. Use [Investigation](investigation.md) to explain the current system without proposing a change. If implementation is already authorized, use the matching change playbook instead.

1. Trace the current behavior and ownership with `skill:how`. Identify the constraint the proposed change must address. Separate observed behavior from assumptions.
2. Use `skill:architect` for a structural decision. Show how callers would use the design, including a consequential failure. Compare viable alternatives against the same requirements and explain the decisive tradeoff. For an interface, use `skill:human-interface-design` within the requested stopping point.
3. Check the proposal against real callers, constraints and failure paths. Resolve objections without adding requirements. For a multi-phase plan, follow [Multi-phase or multi-PR plan](multi-phase-plan.md).
4. Verify the factual premises against their sources. Distinguish these checks from the future verification needed after implementation.

**Reply:** Give the proposed change, why it fits, supporting evidence and any decision still needed. Do not edit the product, publish or start implementation.

```drive
{
  "when": "Deliver a proposal, design or plan for a future change. Stop before implementation, including when awaiting approval.",
  "acceptance": {
    "collect": "Locate sources for existing constraints or caller behavior the proposal relies on. Use the brief alone when it supplies all premises. Do not implement or run checks intended for the future design.",
    "criterion": "The proposal addresses the requested decision within the stated constraints. It distinguishes supported premises from assumptions and future behavior, without claiming implementation."
  },
  "steps": [
    {"role":"investigate", "skill":"how", "inputs":[], "pass":"Identify the existing callers, ownership and constraints that motivate the change.", "on":{}},
    {"role":"plan", "skill":"architect", "inputs":["observations","findings"], "pass":"Propose a design grounded in those constraints and a way to check its premises without implementing it.", "on":{}},
    {"role":"design-review", "skill":"architect", "inputs":["proposal"], "pass":"Check feasibility and the proposed behavior against actual callers and the requested tradeoffs.", "on":{"design":"plan"}},
    {"role":"verify", "skill":"principle-prove-it-works", "inputs":["proposal","findings"], "pass":"Check the proposal's factual premises against the current system. Do not implement, revise or review the proposal.", "on":{"evidence":"verify"}},
    {"role":"answer", "skill":"technical-writing", "inputs":["observations","proposal","proof","notes","findings"], "pass":"Deliver the reviewed proposal and explain the decisive tradeoff without claiming implementation.", "on":{"reply":"answer","evidence":"verify"}}
  ]
}
```
