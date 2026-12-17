# Build and verify the interface

## 3. Build the chosen direction

Work from the [agreed scope](workflows.md#choose-what-is-fixed). Keep project files, references, and captures local. Use the intended host for verification. A simulated desktop window cannot establish native behavior.

For **Adapt**, operate the source before editing. For a Studio work area, [install a local copy](library/README.md#adapt-a-working-area) and capture the retained regions. Record the entry, renderer and retained styles under `Keep` and scope changes to `Replace`. For behavior alone, trace the source interaction and reproduce its effects with the new presentation.

Build the first end-to-end action with real content. Check the contrasting case, then connect navigation, drafts, commit, interruption, reopening, and recovery as required. Keep review notes outside the app. Save the first working render before refining it.

## 4. Critique, revise, and verify

Run [interface evaluation](../interface-design-workflow-evaluate/SKILL.md) on the actual entry before handoff. It includes the rendered critique and revision loop. If the result undermines the chosen idea, return to [exploration](design.md#render-alternatives) within scope. Keep unresolved work visible as a draft.

Only for inherited styling, [check retained source](library/README.md#check-that-the-work-area-keeps-its-styles) and [compare the rendered regions](library/README.md#compare-the-rendered-work-area). Restore unintended drift. For different compositions, `compareCompositions` in [work-area-render.mjs](scripts/work-area-render.mjs) describes movement by role, not quality.

For a preview, [package the review](../interface-design-workflow-review-preview/SKILL.md) and stop at the approval boundary. For production, report the verified task, unaffected objects, visual result, and any gaps in host coverage.
