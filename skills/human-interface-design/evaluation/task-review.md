# Evaluate a real task

Choose a task where a plausible mistake produces a different result. For example, ask a broadcast operator to locate a noisy input, mute only that input, then restore it. Include two inputs with the same name and one disconnected input. Record which targets the operator acts on, how they check what is live, and how they recover.

| Stage | What to record |
| --- | --- |
| Set up the task | Record the OS, host, input method, window dimensions, scale, fixture, and success criteria. |
| Observe the task | Mark where the user hesitates, what is visible there, and when they need help. Record what they expect and what happens. |
| Vary the conditions | Where relevant, repeat with keyboard only, larger text, a narrow window, or an interruption. Note what changes. |
| Assess the result | Record the reproduction steps and user impact. List the suspected cause, proposed fix, and conditions for the retest separately from what you observed. |

Ask permission before recording a participant or capturing their data. Use screenshots to document visual hierarchy. Record the interaction to show how the app handles input, where focus moves, how the user recovers, and how the host responds. Without consent, use anonymized observations instead. For inspection without participants, use [the evaluation workflow](../../interface-design-workflow-evaluate/SKILL.md).

## Compare without the pitch

Show the task and comparable renders first, then the intent. Keep observations made before the reveal. For a second reading use a fresh reviewer with the order reversed. If the verdict flips, revisit the evidence rather than counting a winner. Ask what the person preferred separately from whether the predicted effect appeared.

For local stills, put the same state names in two folders (for example `01-entry.png`, `02-held.png`, `03-return.png`). Check the data, scale and visible pixels yourself. Strip embedded metadata and author or version cues first. Run `node skills/human-interface-design/scripts/pair-review.mjs review first second` from the checkout. Keep its printed key private. Give each reader **only** `review/a` or `review/b`, not the parent. Each numbered pair has the same state; the final digit identifies the side. The script removes source filenames, not markings inside images. Follow with the working previews when the decision depends on interaction.

## Break the assumption behind a passing task

Matching totals do not establish that two records describe the same purchase. In the [Receipt library walkthrough](../designbook/receipt-library.md), keep the Elm purchase with the different printed time. Confirm the copy with the same printed receipt number, then restore it from **Submission history**. Check which item ID each action changes. A restored row count alone cannot prove that the right receipt came back. If an action affects the wrong record, record the state on either side of the action before changing spacing, color, or copy.

## Measure color contrast

Use the [contrast calculator](../scripts/contrast.mjs) to compare two opaque sRGB colors against the AA threshold for normal-size text. For example, run `node skills/human-interface-design/scripts/contrast.mjs 767676 ffffff`. For transparency, images, or gradients, sample the composited background. Use the applicable contrast criteria for large text and nontext controls. [WCAG 2.2 · Contrast Minimum](https://www.w3.org/TR/WCAG22/#contrast-minimum).

![Rename form before saving and after a connection failure with Room tone 02 retained and Retry available](../assets/studies/rename.webp)

For a rename task, interrupt the save. Can the participant identify the unsaved draft and retry without retyping it? Restore connectivity and reopen the item after a successful retry. Check the saved name, not whether the layout matches the image.
