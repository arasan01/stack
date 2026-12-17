# Which way does the larger gear turn?

![A 20-tooth gear turns clockwise through 180 degrees. The meshing 40-tooth gear turns counterclockwise through 90 degrees.](final.png)

[Editable Blender scene](final.blend) · [Baku scene source](scene.js)

**Read the mesh.** A half turn of the orange gear carries ten teeth past the contact point. Ten teeth on the blue gear make a quarter turn. The two rims must travel in the same direction where they meet, so the shafts turn in opposite directions. Trace each arc toward its tip. At the far left of the orange wheel and far right of the blue wheel, the rims move upward.

## Comparison: remove the arrows

![The same plate without the two rotation arrows. Tooth counts and unsigned angles remain.](study.png)

**Observation.** Both images show the tooth counts, the input and output roles, and the two angles. A white dot marks one spot on each rim. Neither the dots nor the numbers tell you which way to turn. The final adds only two arrows. Neither crosses the teeth where they engage.

**Hypothesis.** Someone new to gears can trace the motion more easily if each arc shares its gear’s center and plane. A useful test is to cover the captions and ask the reader to trace the top edge of each wheel with a finger. On the left it moves right; on the right it moves left.

**Decision.** Keep the arrows for a lesson about motion. Use the quieter study for a question that asks the reader to supply the directions. Keep the numbers in both: the two arcs look similar in length because the wheel radii differ. The quantity to compare is the angle, not the length of the stroke.

## Turn the input

A half turn brings the same tooth pattern back into view. Follow the dots instead. In a copy of `final.blend`, select `Driver rim` and set its **Z Rotation**. Leave `Driven rim` alone. A Blender driver turns it by half the input angle in the opposite direction.

| Input | Output | Where to look |
| --- | --- | --- |
| 0° | 0° | Each dot lines up with the tail of its arrow. |
| −90° | +45° | The dots face away from each other, level with the two axes. |
| −180° | +90° | Both dots line up with the arrowheads. The six holes turn with the blue rim. |

## Vary the explanation

Set `reverse` to `true` in a copy of [scene.js](scene.js) and rebuild. The dots start at the other ends of the arcs. Set the input to +180° this time. The outside edges travel downward and the output turns −90°. The tooth counts and unsigned angles stay the same.

For a pair of pulleys, draw the belt path first. An open belt gives both pulleys the same sense of rotation, so copying these arrow directions would teach the wrong relationship. Reuse the placement rule: keep the contact path clear and draw each motion cue about its own axis.

**Limits.** The driver sets the ratio. Contact forces do not drive the teeth. The flank curves are sampled and the roots simplified. The tilted orthographic view foreshortens circles. Use the labels for exact angles, not a protractor on the image.
