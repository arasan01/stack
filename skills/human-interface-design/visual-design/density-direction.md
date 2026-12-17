# Density, surfaces, and art direction

![The same three peak values in separate cards and in a table with one shared unit](../assets/appearance/density.webp)

Which channel is closest to clipping? On the left, each row repeats **Peak** and dBFS. The numbers start where their labels end. On the right, a shared header gives the unit once, and the values align. To test whether alignment helps, align the numbers inside the cards too. Compare errors at the same width before attributing any difference to the containers.

Align summaries with the values they summarize. In [Cell book](../designbook/examples/index.html#app=cell-book), align the sheet total with the trailing edge of the line amounts. If the total sits on a different edge, readers have to look outside the amount column to compare it with the rows.

## Choose density for familiarity and frequency

**Repeated work in a familiar tool.** Keep the controls and readings that operators compare visible together. Keep them in stable positions. Share units and group related controls instead of repeating labels or padding every control. Use an icon alone only if operators can recognize both the action and its current state without a tooltip. Provide an accessible name and a way to learn the command. When reducing text or space, preserve the hit area, warnings, and the identity of the affected item.

**Infrequent work with unfamiliar terms.** Show one decision at a time when later choices depend on earlier answers. State the question, the primary action, and its consequence. Separate the action from examples and secondary choices with spacing. Keep earlier answers visible when they affect the current decision. A first-time guest can confirm the appointment time and time zone before entering contact details. A scheduler comparing openings needs several days in view at once.

Choose density for each task. A live operator may mute channels all day but set up a new output once. Without a walkthrough or hover, ask an experienced operator to find a target and verify the result on two channels. Ask a first-time user to predict the effect before committing, then recover from a wrong choice. If people cannot identify an icon, change it or add a label. If a guided flow splits values that people need to compare, show the values together.

## Spend density where it buys simultaneous visibility

In a 320-unit dock, a 40-unit toolbar and a 24-unit header leave 256 units. Eight 32-unit rows fit. At 40 units per row, only six fit in full. The shorter rows help if the operator must monitor channels seven and eight alongside the rest. They hurt if touch users repeatedly hit the neighboring **Mute** button. Test a compact monitoring view with a separate editor for the selected channel. These dimensions describe the example, not platform target sizes.

If cell boundaries compete with a panel edge, try lighter inner borders. Can readers still follow a row across the table and find the scroll boundary? If alternating row colors help, test selection, warnings, and hover on both colors.

**Narrow layouts.** List what users must compare, which controls they must reach, and which commands can wait. At the minimum width, keep the values people compare together. Move setup commands to a labeled overflow menu before removing the status that tells users when they need those commands. Keep the active filter visible if its editor moves to a drawer. Restore selection, scroll position, and column widths when the window expands. Compare keyboard use in a narrow desktop window with touch use at the same width.

**Layout by task.** Use a list to find one item or a table to compare the same values across items. In the [mixer](../designbook/examples/index.html#app=monitor-mix), each channel strip groups its fader, meter, and **Mute** button while leaving neighboring channels visible. A compact overview with a separate editor can show more channels if operators can still find a target and verify the result without losing their place. Test the first lookup and a second change on another channel. Compare both layouts at the intended size.

## Give the product a recognizable visual voice

Translate a feeling into a perceptible relationship. What invites the first touch? What makes the hundredth satisfying? Try a full view and a close study of the most-used control in motion.

- For quiet precision, try a steady reading axis while nearby marks change. Tune the proportions of type, glyphs and gaps until the smallest important shift reads without breaking the rhythm. Sparse can feel empty if nothing anchors the eye.
- For play, try a gesture whose response gathers energy and releases it. Let shape and color anticipate what moves. Reverse the input halfway. Does the response follow the hand or force it to wait?
- For tactile weight, compare the [edge, light and contact shadow](material-light.md) under pressure with the released state. Try the same distinction in a flat silhouette. Keep depth if it adds presence without distorting the reading.

These are experiments, not themes. Change one relationship at a time. In [this hierarchy study](../assets/appearance/direction.webp), title size, palette and alignment all change. Hold two constant before claiming the third causes the impression. A static comparison cannot tell you how a control feels.

## Separate the product from its presentation

On [Rex's product site](https://www.superlogical.com/rex), wallpaper and device images occupy most of the space and supply most of the color. The [release article](https://www.superlogical.com/updates/rex-available-to-everyone) uses a reading column and widens the layout to compare devices. In the app, small controls and pane boundaries leave room for the terminal. Program icons identify programs. A screenshot of the site tells you little about how a selected pane will stand out during an alert.

Compare input methods as well as widths. Rex shows several panes on Mac, a grouped session list and one task on iPhone, and parallel work with touch controls on iPad. When you change a layout, test which items users still need side by side, which can open in a separate view, and where focus returns. Keep the task the same across layouts. Check that users can still find the relevant menu, selection, or warning.

## Review the composition before reading the controls

A source monitor, ledger, and floor plan might share an approved window frame. Look inside it. Is the image uninterrupted, can you compare the amounts, and can you judge the clearance around the furniture? A shared frame need not make the work areas interchangeable.

At the intended sizes, change the content rather than removing the subject. In [Light table](../designbook/examples/index.html#app=image-light), the source histogram sits outside the image. Compare a nearly black photograph with a bright one. Which parts of the editing context remain recognizable?
