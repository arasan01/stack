# Diagnose an observed UI failure

Use these cases after [`skill:interface-design-workflow-evaluate`](../../interface-design-workflow-evaluate/SKILL.md) identifies a problem. Treat each remedy as a hypothesis for the [rendered comparison](../../interface-design-workflow-review-appearance/SKILL.md#test-a-correction). For a review alone, propose the change without applying it.

## Reject a pattern for an observed failure

| Reject the design if | Try this | Check again |
| --- | --- | --- |
| Users lose the target between its control and the result. | Put the result beside the control, or keep the target and result visible across views. | In a mixer, mute one channel. Verify its send stops and adjacent sends do not change. |
| Selection, focus, and warning compete or depend on color alone. | Put each cue on the object it describes. Remove one accent at a time. | Show all three states at once. Identify each in the normal view and in grayscale. |
| Users cannot reach the state in the image with a supported input. | Start in the running app. Use the same input and size that produced the failure. | Reach the state without extra help. Check what is visible before scrolling. |
| Copying a reference's shape obscures which object changed. | Trace the action to its result. Within the [agreed constraints](../workflows.md#choose-the-outcome), try a cue on that object. | Repeat the same action on a neighbor. Does the cue follow the change? |
| A warning names an object that did not cause the problem. | Attribute the warning to the object that caused it. If no single object caused a shared limit to be exceeded, show the warning at the shared level. | Change a different object. Check that the warning follows the cause rather than the currently selected object. |

A failed task needs a correction. A successful task leaves [craft, direction, and identity](../visual-design/composition.md#where-an-impression-of-beauty-can-come-from) open to judgment.

## Diagnose a generic or unfinished screen

Name the visible mismatch with the brief. A usable poster editor can feel like a billing form. A convincing print aesthetic can still look like every other editor. Neither finding requires a missed click. A card, system font, or gradient alone proves neither.

| Observation | Comparison to try |
| --- | --- |
| **Interchangeable layout.** A poster editor gives equal space to a job summary and the proof. Changing the paper format only changes a label. | Compare a composition where the sheet's proportions govern the proof and where the trim marks sit. Change formats again. What now feels specific to print? |
| **Containers without a boundary.** Equal cards, nested boxes, pills, or icon tiles split items that users need to scan as a set. | Remove one layer of framing in a candidate. Use a shared axis, baseline, or separator for comparison. Keep a frame when it marks a separate target, a distinct object, or an actual boundary. |
| **Competing headings.** A repeated heading pushes the decision below the fold. | Compare a shorter heading with the original. Check orientation after scrolling or returning, the intended tone, and access to the decision. Preserve accessible names and distinct action labels. |
| **Misplaced emphasis.** A title still draws attention when a fault needs immediate action. | Compare the resting and fault states at actual size. Try strengthening the warning rather than weakening the title. Check that people can identify the fault without color. |
| **Ornamental data.** An oversized total, repeated value, or trend without a baseline fills space without helping the decision. | Show the comparison period, denominator, or threshold when it affects the reading. Use a stable scale when operators need to track change. Check empty, zero, and nonzero cases. |
| **A polished still.** A mockup shows controls, meters, and results that do not change together. A pulse, toast, or new heading substitutes for a change on the object. | Act on the object and watch its state, including while dragging or editing. Check that cancellation or Undo restores the right target. Sample data is fine. Unrelated animation is not feedback. |
| **Finishing defects in busy states.** Long names clip, rows drift off a common baseline, or a sticky panel covers an action. | Open an uneven, populated case. Inspect typography, alignment, and contrast at working size and minimum width. Keep readable values, reachable targets, and usable keyboard focus. |

Compare [Muttoni's collected dashboards](https://mutto.fyi/posts/2026/10/ai-slop-ux/#dashboards) and [Impeccable's examples](https://impeccable.style/slop/) for repeated visual treatments. [Parth Garg's Uniqode redesign](https://parthgarg.com/uniqode/dashboard) keeps useful cards and adopts Inter while removing duplicate summaries and promotions. In [Aditya Raju's own reviews](https://softlight.com/blog/measuring-and-improving-ai-generated-ui-design), a list of familiar visual tells helped less than relevant examples and reviewing the rendered result.

![Music's two input meters are active even though its Broadcast route is broken.](../assets/studies/mixer.webp)

Compare the earlier mixer fixture [with Music's route open](../assets/studies/mixer-open.webp). At publication size, check whether the reader can identify the selected track and the meter source before reading the caption. In the current [Monitor mix](../designbook/examples/index.html#app=monitor-mix), select Music and focus **Music to Broadcast send**. Check that the outline stays distinct in both switch states.

## Check formatted values

Leave room for the longest supported value, including separators, sign, and unit. Account for padding and controls inside the field, such as a stepper or suffix.

Enter a representative value and a long one at each review size. Move focus away and read the complete value in the field itself. In a browser, compare a text input's `scrollWidth` with its `clientWidth` to look for overflow. Inspect number controls as well. Their spinners can cover text that otherwise fits. A duplicate value elsewhere does not compensate for clipped digits.
