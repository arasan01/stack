### Refactoring

Resolve the driver skill through [arasan01-mode's Non-negotiables](../SKILL.md#non-negotiables).

**You own the contract. The structure changes. The behavior does not.** Distinct from Feature, which adds behavior, and Bug fix, which corrects it.

If the cleanup reveals a missing feature or a real bug, split it out and ship the structural change first against the pinned contract. A redesign is allowed, but name it and route to Feature. Large or cross-cutting structural work belongs to `skill:figure-it-out`. This playbook is the focused-to-medium change.

1. Pin the behavior contract first. Trace the affected subsystem using [pre-change grounding](../SKILL.md#before-choosing-a-change). Capture current behavior with a characterization test, snapshot, or equivalence check before moving structure. If coverage is missing, write the pin first. Type checks and lint do not pin behavior.
2. Name the structure the code is missing per `skill:principle-model-the-domain`. Boring code stays when the shape is already clear and local. The reshape must delete branches or invalid states, not add indirection.
3. Name the target shape. State what the module layout, types, and call graph should be if built today (`skill:principle-foundational-thinking`, `skill:principle-redesign-from-first-principles`). If the target crosses a function boundary, use `skill:architect` before moving it.
4. Subtract before you add. Delete dead code, collapse one-caller wrappers, drop redundant validators, and remove orphan references before introducing the new shape (`skill:principle-subtract-before-you-add`). The smallest change that reaches the target shape ships (`skill:principle-laziness-protocol`). A speculative cleanup that "might help" gets reverted.
5. Keep each step behavior-preserving. Check callers, configuration, generated clients, and documented entry points. Migrate internal callers together and delete the old API. If consumers deploy independently, preserve the required contract until they migrate. Follow `skill:principle-migrate-callers-then-delete-legacy-apis`. Give mechanical workers exact paths, names, and the behavior to preserve.
6. Prove behavior is unchanged on the real artifact, not "it compiles" (`skill:principle-prove-it-works`). For larger reshapes, run an equivalence check: a script that diffs old-vs-new outputs, a recorded baseline replayed against the new code, or a smoke run on the matching surface via the relevant driver skill.
7. Confirm the change is worth keeping. The success measure is reduced reader load (`skill:principle-minimize-reader-load`). If the diff does not lower reader load somewhere, revert it.
8. For requested commits, separate removal, restructuring, and cleanup where each can pass independently. Use `skill:principle-sequence-verifiable-units`. If a PR is authorized, follow [Opening a PR](opening-a-pr.md).

**Reply:** the structure that changed, the pin you held it against, the equivalence proof, the reader-load delta, what shipped and what got reverted. No new behavior.

```drive
{
  "when": "Restructure or simplify an implementation while preserving its observable behavior and compatibility.",
  "acceptance": {
    "collect": "Locate the changed structure and affected callers. Capture observable results for the same inputs as the baseline, using existing characterizations where they establish compatibility.",
    "criterion": "The requested structure is present and affected callers retain the agreed behavior and compatibility."
  },
  "steps": [
    {"role":"investigate", "skill":"how", "inputs":[], "pass":"Identify the affected callers, entry points and existing behavior contract.", "on":{}},
    {"role":"plan", "skill":"principle-redesign-from-first-principles", "inputs":["observations","findings"], "pass":"Specify the intended structure and the comparisons needed to detect behavior changes.", "on":{}},
    {"role":"baseline", "skill":"principle-test-behavior-not-implementation", "inputs":["findings"], "pass":"Establish the original behavior using existing characterizations or authorized observations.", "on":{}},
    {"role":"implement", "skill":"principle-subtract-before-you-add", "inputs":["observations","baseline","proposal","findings"], "pass":"Reshape the affected code and its callers without altering the pinned behavior.", "on":{}},
    {"role":"verify", "skill":"principle-prove-it-works", "inputs":["files","baseline","findings"], "pass":"Collect structural and behavioral observations without changing the implementation or judging equivalence.", "on":{"evidence":"verify"}},
    {"role":"review", "skill":"principle-minimize-reader-load", "inputs":["files"], "pass":"Check compatibility of affected consumers and the requested structural change.", "on":{"defect":"implement","evidence":"verify"}},
    {"role":"answer", "skill":"technical-writing", "inputs":["observations","proof","notes","findings"], "pass":"Describe what changed structurally and the evidence for preserved behavior.", "on":{"reply":"answer","evidence":"verify"}}
  ]
}
```
