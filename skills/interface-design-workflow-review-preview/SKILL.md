---
name: interface-design-workflow-review-preview
description: "Package a working HTML preview and its rendered revisions for local review. Verify the package, share the evidence, and record what the user approved before production work."
---

# Review an HTML preview

Use this workflow to deliver a preview, not to replace production UI. If asked only to critique an existing preview, use [`skill:interface-design-workflow-evaluate`](../interface-design-workflow-evaluate/SKILL.md) without editing it.

## Prepare the review

Use the [review entry reference](references/review-entry.md) to package the working preview and its first and final renders. Include applicable variants and references. Open the local entry without a build or server. A bare app link or a study panel inside the app cannot show the review separately.

## Verify the review

1. Open the entry in a fresh browser session at the normal and smallest sizes. Check every included view, link, and image. Make a selection or draft an edit. Switch views and return to it.
2. Repeat the decisive task and recovery in the packaged preview with the intended input. Check the target, result, next action, and an unrelated object. At the smallest size, reach the controls without losing the target. Check that necessary copy is intact and [formatted values fit after blur](../human-interface-design/evaluation/checks.md#check-formatted-values).
3. Fix packaging failures. For a UI defect, follow the [rendered critique](../interface-design-workflow-review-appearance/SKILL.md#test-a-correction) within scope. Refresh affected captures and repeat the affected checks. Mark the review as a draft if a blocker remains or you could not verify the preview or required comparisons.

## Share the review and record approval

Share the local review and preview `DESIGN.md` paths. Give the user one action to try and a case where the result should differ. State what you simulated. For an open choice, let the user see the alternatives before revealing your recommendation. For a preview-only request, stop after sharing.

Apply the [production approval rules](../human-interface-design/workflows.md#choose-the-outcome). Record the approved version, interaction, platforms and constraints in the existing review. When implementation is authorized, carry only approved decisions into the product specification.
