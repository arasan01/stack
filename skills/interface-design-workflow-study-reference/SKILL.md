---
name: interface-design-workflow-study-reference
description: "Study an interface operation. Try a working example, trace its source and identify what transfers. Research live products without changing them."
---

# Study a design reference

During design, start with the question raised by the candidate ideas. Reuse a verified study unless the target, version or behavior changed. A study alone does not authorize a redesign.

## Operate a worked example

1. Pick a runnable example from the [catalog by task](../human-interface-design/designbook/catalog.md#choose-a-studio-example-for-a-visual-reference). Match the action, target, evidence, and input. Choose by how the task works, not by industry or a familiar app name. If an example matches only one design decision, use it for that decision rather than for the whole screen.
2. Open the example at a relevant size. Perform the action through its UI. Note the starting state, result, and what the action leaves unchanged. Capture the screen that shows why the arrangement works.
3. Trace the input through the source to the visible result. Inspect the renderer and active styles if the arrangement matters or you intend to reuse them.
4. Change one fact that affects the decision. Check whether the cue, available action, or result changes as expected. Describe where the pattern would fail. Use the [worked rehearsal example](../human-interface-design/foundations/principles.md#derive-a-workspace-from-a-rehearsal-move) as a model for this reasoning.

If the central operation is missing, follow the [reference selection steps](../human-interface-design/design.md#learn-what-transfers). Use a screenshot only for visible details. In a study-only request, report the missing evidence without building the missing operation.

## Research a named product

Use public documentation, demonstrations, and read-only views. Match the task, content, and state. Look at how users find an action, see its result, and recover. Distinguish what you observed, what the documentation says, and what you could not verify. Do not place holds, make bookings, submit transactions, or otherwise change live state.

Cite the product, platform, version when known, and the source for each decision that depends on it. A manual can establish a documented shortcut. A still image cannot establish what receives focus after Undo. If sources disagree, check whether platform, release, or state explains the difference. Leave it unresolved if you cannot tell.

For a themed example, compare current leading products on the same operation. Prefer the one that exposes the relevant evidence and supports recovery. Popularity alone does not make a design worth copying. For visual parity, compare equivalent states in the named product, not a substitute.

## Hand off the study

When studying how a choice evolved, compare the early render and rejected rival before reading the maker's account. Predict which detail will survive. Check the finished work for that detail, not just a similar overall look. Missing stages are unknown, not proof of intent.

Separate **observation** from **hypothesis**. State the conditions the explanation depends on, a counterexample that defeats it, how the relationship could transfer to another field, and what to leave behind. Test what you can. For example, two receipts can be visible at once. Perhaps aligned times help distinguish them when totals match. This requires legible originals. On a phone or with audio, simultaneous presentation may hinder comparison. Try switching recordings at a shared playhead instead of copying the two paper bays. Do not report a benefit to listeners without evidence.

For research only, return the findings, sources, and available local captures. Stop without creating a preview, review page, or specification.

For a build, pass the entry point, action, source location, evidence and limits to the implementer. Resume [exploration](../human-interface-design/design.md#render-alternatives) or the calling step.
