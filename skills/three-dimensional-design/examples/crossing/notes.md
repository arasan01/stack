# High water

[Thin air](study.png) · [Dense air](dense.png) · [Chosen view](final.png) · [Editable scene](final.blend) · [Source](scene.js)

A train still runs above a line of drowned poles. A kite caught on the nearest one puts a smaller, human timescale next to the crossing. The picture need not tell us who lost it or why the valley flooded. Look for the point where the last wires meet the water before reading on.

## How much distance to lose

In the thin-air image the forest has a crisp profile against the sky, but the train body joins the dark ridge and the nearest wires get lost. In the chosen image, water and hills approach the same blue. The panes still form a horizontal beat against the falling rhythm of the poles. Follow the three bows to the windows. Without the train this becomes a quieter picture about loss. Without the kite there is little to distinguish this crossing from another railway landscape.

[Olafur Eliasson's account of Din blinde passager](https://olafureliasson.net/artwork/din-blinde-passager-2010/) describes how restricted vision changes the way a visitor navigates. A still cannot reproduce that experience. Here the viewer can follow repeated spans even when the shoreline is missing.

## Try the other failure

[Rebuild in a copy](../index.md#rebuild-and-change-one-thing). Replace the chosen `0.019` in `fog` with `0.082`. Keep the kite, camera and window values fixed. Do the windows still belong to a supported carriage? Try a second test at the original setting: hide the three `Coach` hierarchies including their children. Compare the empty span and the lost reflections. For a route diagram the boundary between track and terrain matters more than uncertainty. Preserve that boundary instead.

Open the scene and change `Snag`'s Y rotation to 0.05 radians. The tail and bows should swing with the paper, not the mast. The knot stays at the pivot. For a new pose check the overlap with the wires again.

This is a fixed perspective illustration, not an orbitable valley. Units are pictorial. The ridges are cut profiles with conical trees. Emission colors approach a common air color by layer and height, not by volume scattering. The water reflects the scene through a bumped metal shader. The source bakes the haze choice into materials. Use the source to change the whole range, not a lamp or the exposure.
