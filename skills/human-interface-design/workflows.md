# Interface workflows

## Choose the outcome

| Request | Start with | Stop when |
| --- | --- | --- |
| Research, critique, or a specification | The [matching workflow](#workflows-for-other-requests) | Return the requested evidence or specification. Do not edit the UI. |
| Fix an existing interaction within the approved design | The current screen, its state owner, and the affected input path | Verify the fix and nearby behavior in the actual host. No new Studio installation, design file, or approval round is needed. |
| New interface or visual direction | Scope the parts below. Use [steps 1–2](design.md) and [steps 3–4](build.md) outside production. | Share the working preview. Before production edits, require both explicit approval of that direction and a request to implement it. |
| Implement an approved preview | Match the requested platform, version, and interaction to the approval record. | If covered, implement and verify in the product. Otherwise preview the affected decisions and wait for approval before production edits. |
| Build a teaching example | The [worked example workflow](../interface-design-workflow-build-example/SKILL.md) | Deliver the requested runnable journey and the decision it demonstrates. |

Choosing a concept or delegating taste settles exploration, not production approval. Approval covers the intended platform, not the preview tool. An HTML preview approved for a native phone app needs no second approval for that app. A desktop-only approval does not settle phone navigation. If an integrated change includes an unapproved direction, keep it together in the preview. Implement independent approved work only if requested.

### Choose what is fixed

Apply these in order to each decision, not once per project. Pass the boundaries, evidence and open choices to the next step.

1. **Preserve** approved appearance, behavior or named parity constraints. Capture the relevant state on the actual surface. For a covered implementation go to [step 3](build.md).
2. **Adapt** where retaining a particular implementation matters. Mark the source and what to keep or replace. Reusing input logic need not carry over its styles. If reuse would violate an approved constraint, isolate it or resolve the conflict before proceeding.
3. **Original** elsewhere. Learn from Studio without committing to its renderer or appearance. Ordinary component use does not require a parity check.

Test the boundaries together. For example, a new editor can borrow a drag control while keeping the existing list unchanged. Return from an edit and check the list's selection, scroll position and keyboard focus.

## Workflows for other requests

| If the user wants to | Read |
| --- | --- |
| Review an interface or verify a redesign | [`skill:interface-design-workflow-evaluate`](../interface-design-workflow-evaluate/SKILL.md) |
| Study a comparable product or worked example | [`skill:interface-design-workflow-study-reference`](../interface-design-workflow-study-reference/SKILL.md) |
| Judge a rendered screen against its reference | [`skill:interface-design-workflow-review-appearance`](../interface-design-workflow-review-appearance/SKILL.md) |
| Prepare a working preview for review or approval | [`skill:interface-design-workflow-review-preview`](../interface-design-workflow-review-preview/SKILL.md) |
| Create, apply, or check a `DESIGN.md` | [`skill:interface-design-workflow-visual-specification`](../interface-design-workflow-visual-specification/SKILL.md) |
| Build or revise a worked example | [`skill:interface-design-workflow-build-example`](../interface-design-workflow-build-example/SKILL.md) |

## Find guidance for a decision

- Read the [worked decisions](foundations/principles.md) for examples of applying the principles to a task.
- Look up constraints and techniques in the [platform, host, and topic guides](designbook/guide-index.md).
- Choose a comparable task from the [example catalog](designbook/catalog.md) and try it in [Interface Studio](designbook/examples/index.html). Start with the parts that fit the new task.
- Find reusable components and work areas in the [shadcn source registry](registry.json). Follow the [local install instructions](library/README.md#adapt-a-working-area).
