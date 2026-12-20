### Feature

Start with the result the user can observe. Preserve the entry point, constraints, and stopping point from the brief.

1. **Trace the affected behavior.** Use [the current system sketch](../SKILL.md#before-choosing-a-change). For interface work, read `skill:human-interface-design` before planning or delegating. Carry the task, decisive evidence, expected result, and unaffected state through implementation and verification.
2. **Resolve the design.** Use `skill:architect` for structural decisions. For UI, check what the approval covers in `skill:human-interface-design`. Reuse decisions approved for the target platform and interaction. For a new direction or an uncovered platform, follow [Prototype](prototype.md) for the affected decisions. Stop at the preview unless the user requested implementation and approved the direction.
3. **Choose ownership.** Identify prerequisites and shared state before splitting work. Keep coupled changes with one owner. For independent slices, follow [Subagents](../SKILL.md#subagents). Give each writer a distinct destination, the data model, the relevant decisions, and an observable check. Do not run checks against files another worker is still editing.
4. **Implement the complete path.** Use `skill:principle-model-the-domain` to choose the representation before adding branches. Update all affected consumers of shared behavior. For UI work, connect the remaining destinations and recovery paths after the first interaction works.
5. **Verify the result.** Follow [Preparing a change](../workflows.md#preparing-a-change) before review. Use the project's driver and the intended host. Exercise the case that changes the outcome and the case that must remain unchanged. Report missing evidence rather than substituting a build, preview, or screenshot for behavior.
6. **Review.** Obtain an independent correctness review from someone who did not author the change. Use `skill:interrogate` for a contested design. If review is unavailable, report the unmet requirement and do not ship.
7. **Deliver within scope.** If commits are requested, order them by dependency with `skill:principle-sequence-verifiable-units`. For an authorized PR, follow [Opening a PR](opening-a-pr.md).

**Reply:** Describe the observable change, the decisive tradeoff, verification results, and any unresolved decision. Keep internal task assignments out of the handoff.

```drive
{
  "when": "Deliver a persistent artifact or add or intentionally change behavior in the user's workspace, including a feature with a prerequisite. Excludes disposable inspection scripts, repairs, pure restructuring and performance tuning.",
  "acceptance": {
    "collect": "If the brief stops at an unmet prerequisite, capture that fact alone. Otherwise inspect the requested artifact or observe the result at the affected entry point. Include preservation cases or comparisons only where required.",
    "criterion": "The artifact or observable result matches the authorized change and preserves what the brief requires. If a prerequisite prevents the change, assess only the outcome requested for that case."
  },
  "steps": [
    {"role":"investigate", "skill":"how", "inputs":[], "pass":"Trace the entry point, affected consumers and constraints on the requested change.", "on":{}},
    {"role":"plan", "skill":"architect", "inputs":["observations","findings"], "pass":"Define the requested outcome, unaffected behavior and how to check the proposed change.", "on":{}},
    {"role":"design-review", "skill":"architect", "inputs":["proposal"], "pass":"Check the approach covers the affected callers and required outcomes without exceeding permission.", "on":{"design":"plan"}},
    {"role":"baseline", "skill":"principle-prove-it-works", "inputs":["findings"], "pass":"For a requested before-and-after comparison, establish the original result on the same inputs.", "on":{}},
    {"role":"implement", "skill":"principle-model-the-domain", "inputs":["observations","baseline","proposal","findings"], "pass":"Implement the authorized behavior across the affected path and its consumers.", "on":{}},
    {"role":"verify", "skill":"principle-prove-it-works", "inputs":["files","baseline","findings"], "pass":"Collect evidence of the requested result. Leave the artifact unchanged and the review to the reviewer.", "on":{"evidence":"verify"}},
    {"role":"review", "skill":"principle-boundary-discipline", "inputs":["files"], "pass":"Check the artifact independently for unmet requirements and regressions.", "on":{"defect":"implement","evidence":"verify"}},
    {"role":"answer", "skill":"technical-writing", "inputs":["observations","proof","notes","findings"], "pass":"Explain the observable result and what the recorded checks establish.", "on":{"reply":"answer","evidence":"verify"}}
  ]
}
```
