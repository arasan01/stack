# Composition, beauty, and the work a screen supports

## Where an impression of beauty can come from

In a mastering plugin, an engineer can see the scale, the gain-reduction reading, and the main control before playing audio. During playback, the digits change without shifting the controls. Part of the appeal may come from how readily the engineer can read the display. [Processing fluency](https://pubmed.ncbi.nlm.nih.gov/15582859/) offers one explanation for aesthetic pleasure. It does not predict individual preferences or prescribe a style.

A musician might like an engraved dial, recognize it as a control, and still struggle to read its value. Separate these judgments:

| Judgment | Design choice | What to check |
| --- | --- | --- |
| Operation | Keep the value visible while the dial turns. | Adjust, resize, and undo. Can the musician read and restore the setting? |
| Craft | Set the tick lengths and label spacing along the arc. | At actual size, do the end labels crowd the stops or drift from their ticks? |
| Direction | Suppose the brief calls for the feel of a vintage instrument. | Which details suggest age and use? Does the finish look worn or merely blurry? |
| Identity | Let the spacing of the scale echo the distinctive rhythm of this instrument's steps. | What would someone recognize on a second control? A convincing vintage finish alone might fit dozens of instruments. |

To compare finishes, keep the content, wording, and behavior the same. Alternate which finish people see first. Ask which suits the tool and why. Then ask them to find a clipping channel in each. Report a missed warning separately from a preference for the engraving. Can the correction preserve the detail people valued?

## Budget space by relationship

Use smaller gaps within a group than between groups. Leave enough room to operate each control. In a stereo channel strip, equal gaps above and below **Pan** can leave two knobs equally close to the label. Move the label closer to its knob. Cover the enclosing borders and check whether users can still tell which knob **Pan** labels. Keep baselines and scales aligned across channels, even when one label wraps.

![Wide and narrow time range inspectors keeping the same two time values side by side](../assets/studies/inspector.webp)

Both widths show the same selection. The narrow panel puts the label above the values so the start and end can stay on one baseline. Wrapping only the end value makes the two endpoints harder to compare.

**Worked width budget.** In a 360-unit asset inspector, reserve 16 units at each edge, 96 for each value field, and 8 between the fields. The remaining 128 units must fit the label and its trailing gap. A 12-unit gap leaves 116 for the label. Measure a translated label at the supported text size. If it needs 144 units, the row is 28 units short. Move the label above the fields to keep their values side by side. Shrinking the fields instead may cut off a sign or unit. In a table, where readers compare values across rows, put shared labels in the header so the columns still align. These dimensions describe the example, not platform targets.

Inside a control, check the glyph and the hit area separately. Between controls, check which label belongs to each control and whether people activate a neighboring control by mistake. Between regions, check which information the user needs in view at the same time. Inspect visible gaps as well as the distances between layout boxes. Font ascent, icon padding, and borders can make equal distances look different. Test the shortest, longest, and two-line labels at actual size. Check populated and empty views before making a spacing choice a shared token.

## Layer cues on one instrument

The earlier mixer pictured below and [Monitor Mix](../designbook/examples/monitor-mix/DESIGN.md#elevation--depth) use the same space for monitoring and adjustment. At rest, a thin mark shows the fader position. During a drag, the cap covers part of both meters so the operator can adjust by ear rather than line up the bars. Leaving the control restores the monitoring view without another gain change.

![Music's fader cap obscures part of its two input meters; the other channels stay visible.](../assets/studies/mixer-adjusting.webp)

Choose the cue that fits the task. When the operator adjusts by ear, keep meter fills and numbers from dominating the adjustment. Do not snap values to round numbers for visual neatness. For a headroom check, make the meters prominent instead. Keep critical warnings available in both cases. Observe what operators attend to when adjusting by ear and when checking a level. A silent example can show which cue is most prominent, but it cannot tell you how the design affects listening.
