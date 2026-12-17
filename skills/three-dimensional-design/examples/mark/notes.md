# Three returns

Can a single orange band draw a second symbol in the space it leaves empty? Look for a downward triangle inside the upright knot.

![Final: a lacquered orange knot with three open loops and a dark triangle at the center](final.png)

[Editable Blender scene](final.blend) · [Scene source](scene.js)

## Hypothesis

A wider band gives the mark more weight, but the three crossings compete for the same patch of background. If the triangle shrinks to a speck, the mark loses its second shape before it loses its outer silhouette.

## Comparison

![Study: the wider band leaves only a small notch of plum between the crossings](study.png)

The study uses a half-width of `0.76`. The final uses `0.52`. The centerline, depth, bevel, lacquer, lights, and orthographic camera stay fixed. The band grows on both sides of the centerline, so the wider version also takes up more of the frame.

**Observation.** Both versions show three rounded lobes. In the study, the three inner edges almost touch. In the final, a strip of plum separates each pair of crossings. Trace the top edge of the central triangle: it doubles as the underside of the band that sweeps to the right.

**Decision.** Keep the narrower band. The triangle points against the knot's outer silhouette and gives the eye a place to return after following the weave. The broader study would suit a brief that prizes an uninterrupted field of orange over a distinct inner symbol.

## Try another mark

![Flat comparison at 96 by 72 pixels per render, enlarged: a central speck versus a downward triangle](openings.png)

[Rebuild both scenes](../index.md#rebuild-and-change-one-thing). For each, open a disposable copy, run [silhouette.js](silhouette.js) with the official Baku skill and render the active camera. Do not save over the lacquered scene. The script replaces shading with white emission against black. The center of the wide version still admits background, but at 96 × 72 it reads as a dot. The narrow band preserves a triangle. Neither flat view tells you which strand passes over the other.

Predict what will survive at `halfWidth = 0.64`, then change the copied source and repeat. For a monogram, try the same test on the space inside a letter before changing the finish.

The band here widens perpendicular to its path **in the camera plane**. Raising a crossing along the viewing axis changes shadows but cannot enlarge the triangle in this orthographic view. Tilt the camera or switch to perspective and the gaps change. Check the intended angle and reproduction size before relying on the same proportions.
