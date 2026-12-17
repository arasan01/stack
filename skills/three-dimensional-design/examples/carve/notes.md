# A hare outruns the moon

Make a painted wooden hare seem to leap across a shutter. Let the long strokes of the carving carry the eye from the trailing foot to the nose, even where the paint changes color.

[Editable Blender scene](final.blend) · [Baku source](scene.js)

## Observation

![A vermilion hare with swept ears, a golden flower and a white bib, leaping across blue planks under a wooden moon](final.png)

Follow the two dark cuts below the right spray of leaves. They climb the neck and taper out beneath the white eye. At the other end, the pale strokes on the thigh turn with the ridges toward the foot. The far legs drop away from the near pair. Their darker red keeps the two forks legible without giving all four feet equal weight.

![The same leaping hare on a smooth blank](study.png)

The smooth version still has wood grain. The eye, ears and striped legs still say hare. The flower reads more cleanly, but the strip between the leaves and the cheek is quiet. At half size, compare that strip rather than the fine grain.

![Irregular pits interrupt the leaves and shoulder instead of leading up the neck](random.png)

Random dents break the light into small patches under the leaves. There is plenty of relief but no long line to follow. That texture might suit a hammered object.

## Hypothesis and decision

A gouge can describe the leap if its path bends with the body. In `scene.js`, `blank` shapes each cross section between two drawn edges. `mode` changes only the displacement of that surface. The paint follows the resulting wood. Camera, lights, grain, outline and brush layouts stay fixed. `study: true` leaves the blank smooth. With `study: false`, `mode: "random"` makes independent dents; the default cuts connected channels. Both use the same local depth limit, not the same distribution of depths.

Ease the pressure across the width of the flower, not just at its center. A groove that helps the shoulder turn makes a lower petal look folded. To recover that failure, replace `0.06+1.7*Math.max(0,abs(x-2.34)-0.35)` with `.24+1.26*abs(x-2.34)` in a copy of the [rebuild source](scene.js).

## Try it elsewhere

[Rebuild in a copy](../index.md#rebuild-and-change-one-thing). For the third image, change the default mode from `'cut'` to `'random'` in the `const mode` line. For a separate pose test set `sit` to `true`. Read the outline first: upright ears identify the animal but the dropped legs make the leap look suspended.

On a relief of a breaking wave, trace where the crest should turn. Cut along that turn and let the stroke run out at the foam. Compare against a smooth blank and scattered dents in the same raking light. If the quiet version already carries the turn and the cuts only obscure a painted detail, leave it smooth.

For a pose edit, rotate `Near ear` a few degrees around Y. Its lining and gold stroke are children; the other ear stays put. `Midnight runner` moves the entire hare against the fixed shutter. Change the stations of `Arch` or its pressure function in the source and rebuild to reshape the wood and refit its paint together. Editing mesh vertices in Blender does not refit separate strokes.

One unit is 50 mm. The still uses Baku 0.7.3, Blender 5.3 and CPU Cycles at 800 × 600, 20 samples. The relief uses overlapping carved pieces and thin raised color patches for this view, not a watertight model for fabrication. All patterns are generated in the scene.
