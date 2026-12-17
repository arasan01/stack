# Give the slider somewhere to go

[Editable Blender scene](final.blend) · [Scene source](scene.js)

Can the white index on the red cap reach the bar on the right? Compare the two openings before you move anything.

## Study: fit the cap at rest

![Red cap in a close-fitting pocket above the circle. The bar sits on uninterrupted ivory plastic.](study.png)

**Observation.** A narrow seam surrounds the cap. The recessed screws and the dark gasket under the bezel suggest separate parts, but solid plastic fills the space between the cap and the second mark.

**Hypothesis.** The ribs suggest a thumb grip, but the pocket could belong to a push button. Exposing the path to the second mark should make the sliding action legible without an arrow.

## Final: fit the whole stroke

![The same cap and markings with a dark recessed track extending to the right.](final.png)

Only the opening and its track extend to the right. The cap stays over the circle. The inner wall catches light above the dark track, so you can see the depth of the recess as well as its length.

**Decision.** Keep the longer opening. The short one preserves more uninterrupted ivory, but the cap would pass through the bezel to reach the bar. The final leaves a narrow gap across the direction of travel and a full stroke along it.

## Check the fit

One scene unit represents 5 mm. The 11 mm cap travels 12 mm between marks. Add 0.5 mm at each end for a 24 mm opening. The study omits the stroke and leaves only 12 mm.

In a copy of `final.blend`, select `Slide along X`. Set its **X Location** to −6 mm, 0 mm, then +6 mm. In Baku these are `location.x` values of `-1.2`, `0`, and `1.2`. The ribs and index move with the cap. The exposed track changes sides.

The white index looks slightly to the right of the printed mark in the angled render. Switch to top orthographic view to check the fit. The index is on the front face, so use the center rib instead. It lines up with the corresponding mark at each stop.

Exact mesh checks on the cap, bezel, and track found no intersections at the three poses in the final. In the study the cap intersected the bezel at the middle and right positions.

## Vary the stroke

Change `travel` from `2.4` to `3` in a copy of [scene.js](scene.js) and rebuild. Keep `capWidth` and `gap` fixed. The marks now sit 15 mm apart. The opening grows to 27 mm, leaving less ivory beside each screw seat. Try −7.5 mm, 0 mm, and +7.5 mm. Using the old stops would leave the index short of each mark.

For a rocker, trace the arc of the lower corners instead of copying this rectangular slot.

This is an exterior model. The checks cover three poses, not a continuous collision test. The clearance makes the motion visible at this camera distance. It is not a manufacturing tolerance or a design for internal contacts or detents.
