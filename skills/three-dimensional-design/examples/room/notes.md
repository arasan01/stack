# One last print

What was someone doing here, and where would they pick up again?

![A red desk lamp lights a print beside a roller. Four variations hang above the workbench.](final.png)

[Editable Blender scene](final.blend) · [Scene source](scene.js)

## Stage the action across three distances

The stool sits out on the rug. Leave enough floor around it to see the gap to the bench. Place the roller beside one print with its handle toward the stool. Repeat the same hills and sun on the drying line, with different ink colors. This puts the seat, the tool, and the result on separate planes without hiding any of them behind a figure.

**Hypothesis:** Light on the empty seat might make us notice the absent printmaker. Light on the sheet and roller might tell us more about the work they left behind.

Move `Stool` sideways in a copy of the saved scene. The seat, braces and legs should travel together. The pool of light stays in place. Changing `seat` in the source instead also retargets the study light, so that is not the same test.

## Aim the same light at two clues

![The stool top glows peach and casts a long shadow toward the front of the rug. The sheet stays mostly in cool light.](study.png)

`params.study` changes only the aim of `Task pool`. The study points at the stool seat. The final points at `gripEnd`, the near end of the roller handle. The disk's position, size, spread, power and color stay fixed, as do the glowing diffuser, window, fill, props, camera and exposure. This is an illustration: the light turns independently of the modeled shade.

**Observation:** In the study, the pale seat and long shadow divide the rug. The red and blue shapes on the sheet are easy to distinguish, but the tool beside them is dark. In the final, the seat turns red and its long shadow recedes. The light catches the handle and the border of the print. It also washes out some color in the hills. The bright moon competes in both views.

**Decision:** Keep the light on the work for a story about finishing the next print. Choose the seat for a story about someone missing. At half size the warm patch still moves between these clues. Neither view tells us why the printmaker left.

## Try a different reading

In a copy of `scene.js`, replace `gripEnd` in the `target` line with `[.19,1.04,1.026]`, the center of the sheet. Rebuild and compare the two final images. Does aiming directly at the print make it easier to recognize, or does the highlight hide the hills? Look at the drying line for the same motif.

For a different room, choose one action and show its traces at different distances. A kitchen could pair a pulled-out chair with a half-peeled orange and a row of filled jars. Keep the active surface clear enough to recognize the unfinished work before adding background detail.
