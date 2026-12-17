# Daybreak

Which way is the bird going? Follow the fan up the left edge, then the row of blue marks over the eye. The bill should send you straight out to the right.

![Final: a red and ultramarine bird spreads two fans of feathers against a dotted yellow sun](final.png)

[Editable Blender scene](final.blend) · [Scene source](scene.js)

## Hypothesis

The folds need two distinct colors, but do they need shadows too? If overlap and the painted ridges already tell us which wing is nearer, we can give up some depth to keep the far wing in the picture.

## Comparison

![Study: light falls across the raised feathers, leaving the breast and violet wing in shadow](study.png)

The study sends each ink through a diffuse shader under a broad area light. The final sends the same colors and fine grain through emission at unit strength. The meshes, light, camera, display transform and crop stay fixed. The dark side of each feather is a separate band of faces in **both** images.

**Observation.** In the study the raised eye casts a crescent of shadow, and the red shoulder stands clear of the breast. But the cream stripe turns gray under the chin. At half size the little slashes on the far wing nearly disappear. In the final the stripe runs uninterrupted to the bottom edge, and the slashes still point back toward the bird. The red shoulder crosses the patterned feathers on the left; the breast cuts off the violet feathers on the right. Those two overlaps survive without shadows.

**Decision.** Keep the bright planes for the poster. Use the diffuse version to show how the layers stand apart, particularly around the eye. Turning up exposure alone would brighten the already bright turquoise marks as well as the shaded wing.

## Try another flight

[Rebuild both scenes](../index.md#rebuild-and-change-one-thing). In a copy, set `calm` to `true` and compare [the glide](glide.png) with the final at the same crop. The long feathers now trail behind the head and the far wing curls down inside the frame. For a gliding bird, that open sky above the back might matter more than the upward thrust of the tips.

In the Blender file, rotate `Near wing 3` a few degrees around its local Z axis. Its oval and short bars move with it. Watch where the next feather starts to cover the oval. Try this on a folded flower: can one petal cross the next without hiding the stripe that makes the turn legible?

`Broadside` frames 12 × 9 scene units. The bird is a stack of curved sheets and domes staged at different depths for this orthographic view. From the side the sheets float apart. For a turntable, build connected forms and test the lighting again. The dotted sun suggests a print screen; this RGB image is not a set of press separations.
