---
name: human-interface-design
description: "Design, implement, or review app interfaces. Explore original visual directions, adapt Studio examples, or preserve an approved product. Use for interaction, accessibility, DESIGN.md, and rendered previews on desktop, mobile, TV, web, OBS, or DAWs."
---

# Human interface design

HTML is a way to try an interface, not a platform or a style. For a new app, **prototype the repeated action before composing the screen**. When the approach is open, make rival working studies that differ in what the hand does and what responds, not just where controls sit. Use the product's language on screen. Write package documentation and examples in English unless demonstrating localization or script behavior.

## Design and build an interface

Start with [scope and stopping points](workflows.md#choose-the-outcome). One screen can **Preserve** an approved area, **Adapt** a working interaction and leave the rest **Original**. For open decisions, [frame alternatives before studying examples, then compare renders](design.md). [Build and verify](build.md) only the agreed scope. Research and review alone authorize no edits.

## Interface design principles

These are requirements across styles. Use the [topic and host guides](designbook/guide-index.md) for decisions the task actually raises.

### Prioritize the cues for the next decision

Test what draws attention at rest and when something changes. Can users see what matters for the current decision, including warnings near their cause? Measure contrast on the actual background and distinguish states without color alone.

### Make action effects predictable

Distinguish selection, inspection, editing, and commitment. Show the affected object, pending state, and result. Prevent invalid changes, explain unclear irreversible consequences before commitment, and support recovery. Verify the result on the object and check a neighbor that must not change.

### Preserve task continuity

Keep identity, drafts, position, and focus through filtering, interruptions, failed saves, return, and resize. Respect a newer focus choice. If the target disappears, provide a reachable next action. See [interaction states](interaction/states.md).

### Separate the hit area from the appearance

Make the same task and recovery possible with each supported input. Provide alternatives to hover and drag. Check adjacent targets, keyboard order, visible focus, accessible names, roles, values, and announcements. Test scaled and localized text, supported writing directions, and reduced motion on the intended host. See [input and feedback](interaction/input-feedback.md).

