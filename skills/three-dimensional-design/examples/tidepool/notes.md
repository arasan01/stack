# Soundings

[Walk around the sculpture](orbit.png) · [Aligned passages](aligned.png) · [Finished view](final.png) · [Study](study.png) · [Scene](final.blend) · [Source](scene.js)

Follow the numbered angles on the sheet. The teal mass leans out over a low opening. When that opening closes, the light moves to a second, higher recess. The gold belongs to the inside of the stone, not a stripe facing the camera.

## Choose a sequence, not a front

With parallel bores, both openings read at 0° and 180°. At 90° and 270° both nearly vanish. Turning just the upper bore through a quarter turn gives up the stacked pair. At 90° you can see across the upper passage. At 210° the upper rim becomes a notch while the lower one frames the court. At 240° the emphasis shifts again. Neither hole needs to stay open for the whole walk.

In a [rebuild copy](../index.md#rebuild-and-change-one-thing), try `angle: 1.05` radians in place of the default quarter turn. Keep the lights, pedestal and lens fixed. Where does the longest stretch without a clear recess move? For a seal seen only from the front, prefer the aligned pair if the two openings must be counted together.

## Repeat the walk

Open a copy of each blend and run [view.js](view.js) before each render. Pass `{"degrees":0}` through 330 in 30° steps. Make a four-column contact sheet in that order. Try the angles halfway between at `height: 3.2` and a high circuit at `height: 10`. To inspect a rim use `{"degrees":30,"percent":100,"samples":24}`. High angles flatten the lower opening near 45° and 315°. Look for a transition in reflected light rather than requiring a view through both bores.

The camera orbits a fixed target 2.38 scene units above the court. One unit is one meter. To edit the exhibit in Blender, rotate `Soundings` about Z. Both inlays should follow, not the dais. Change `passage` in the source to recut the volume. The field is sampled on a finite grid, so recheck connectivity, winding and contact after a change. A continuous shell with two through holes has Euler characteristic −2. That alone does not rule out folded faces or certify fabrication.
