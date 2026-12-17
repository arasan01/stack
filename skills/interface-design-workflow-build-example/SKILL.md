---
name: interface-design-workflow-build-example
description: "Build or review a runnable example that teaches an interface decision. Research references without changing live services, keep the full task, and verify it locally."
---

# Build a worked example

For a review, report what readers can learn by performing the task. Do not change the example. For a build, deliver a runnable example, its visual decisions, and a walkthrough of the deciding case. If the brief calls for a full app, use the lesson to decide what to explain, not what to cut.

## Plan the task

Follow the [design steps and scope rules](../human-interface-design/SKILL.md#design-and-build-an-interface). During the reference study for a themed example, [compare current products](../interface-design-workflow-study-reference/SKILL.md#research-a-named-product) without changing live services.

Give the example its own subject, records, and actions. A different title over the same sample data teaches nothing about the new task. Include a case that defeats an obvious shortcut. For example, two adjacent seats on a chart may be separated by an aisle. Derive adjacency from row and aisle geometry, not consecutive seat numbers.

For a full app, map how users move between workspaces. Let readers start the task, commit a result, and resume after an interruption. List any journeys outside the brief before review. Connect each control to its result. A video trim changes both the picture and the timecode. Cancel restores both.

Use local sample data or a simulated backend when the task does not need live input. If the example must run without a build, use plain HTML, CSS, and JavaScript. Split files when that makes the link between an input, its state, and its result easier to trace. If readers use `file://`, verify that entry point.

## Assign a collection

When native delegation allows a team per app, assign one project manager per app, including the first. Give each manager the brief, prior decisions, corrections, and the journey to preserve. Managers coordinate implementers, check the reference study and sketches, and arrange independent checks. Do not assign them implementation work. Each designer and implementer reads `skill:human-interface-design` and gets the same task, contrasting cases, and host constraints. If nesting is unavailable, coordinate the work directly without inventing a manager.

## Check one example at a time

[Verify and hand off](../human-interface-design/build.md#4-critique-revise-and-verify) each running example. For parity, inspect the equivalent state in the named product. Report unverified behavior. Stop at the preview for any unapproved direction.

## Keep the lesson with its evidence

When the teaching point is a choice, let the reader judge the early pair before revealing the revision. Show a rejected attempt if it explains a boundary. Distinguish a reconstructed exercise from production history; do not invent a reversal.

Link the example's guide to the runnable state, the relevant source, and the local decision in `DESIGN.md`. Keep the walkthrough out of the app. Follow the [worked lessons](../human-interface-design/designbook/catalog.md#try-a-lesson-in-another-domain):

1. Name the record and action. Describe the visible change and what stays fixed. Distinguish what you saw from what the code or specification says.
2. Explain why the cue might help. State when it matters and give a counterexample. Do not present a guess as the designer's intent.
3. Propose a task in another domain with the same constraint. Name what you would carry over, what you would leave behind, and how to tell if the transfer fails.

Label an untried transfer as a proposal. Before recommending it across tasks, try the second case and narrow the recommendation if the results conflict. Update shared guidance only when in scope.

## Examples of a deciding cue

- **Live DJ:** Change the private headphone feed. Check that the audience output stays visible and unchanged.
- **Seat reservation:** Show which seats are adjacent and what a hold changes before confirmation.
- **[Monitor Mix](../human-interface-design/designbook/examples/monitor-mix/DESIGN.md#elevation--depth):** Drag from the edge of a strip. A solid fader cap covers the stereo meter during adjustment. Release it and verify that the meter stays in place and the neighboring gain has not moved.
- **Print proof:** Open the native select at minimum width. Check whether the user can reach the control and read its value in [Fold Proof](../human-interface-design/designbook/examples/index.html#app=fold-proof).
- **Spatial editing:** Move the camera, select an object in 3D, and edit it. Check the linked view or measurement. Undo the edit without moving the camera.
