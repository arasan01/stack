# A thick rim and a readable coil

Show how an induction puck is built. The viewer should be able to follow the copper turns through the lid and still see where the resin wraps around the edge.

[Editable Blender scene](final.blend) · [Baku source](scene.js)

## Observation

![Polished cover with a copper spiral, four metal posts, and a luminous green sidewall](final.png)

Look through the polished lid at three o'clock. Each turn catches a separate gold highlight. Follow the outer turn down to the short copper lead at six o'clock. Above the mint band, the dark shoulder carries a narrow reflection of the studio light.

![Frosted cover with a soft copper disc under sharp white index marks](study.png)

In the frosted version, the turns merge into a disc and the reflection on the right spreads into a broad patch. The power symbol survives, but the dark centers of the four posts disappear. The white index marks on the outside stay sharp. Compare those marks before blaming the camera for the blur.

## Hypothesis and decision

A longer path through dyed resin should give the rim color without requiring a cloudy window. One scene unit represents 25 mm. The 100 mm lid has a 2.75 mm roof and a 6.25 mm straight sidewall. The curved shoulder bends the view of the internal light guide. The flat roof gives a more direct view of the board.

Open `final.blend` and change **Roughness** on the `Lagoon | cast lid` Principled BSDF from 0.075 to 0.36 to reproduce the study. Both faces of the lid share that material. Roughness spreads both the reflected light and the light transmitted through the lid. The volume absorption, lights, geometry, and camera stay fixed. Keep the polished finish for a construction view. The frost would suit a status light if hiding the board were the point.

## Try it elsewhere

For a transparent instrument cover, pick one small feature behind the window and one highlight along the edge. Adjust roughness until the feature reads at delivery size. Then hold roughness fixed and change the wall profile or the dye density, one at a time. Check whether the edge gains color before the feature loses contrast. Recheck after scaling the object, since the distance through the dye changes too.

This pair tests surface finish, not thickness in isolation. The lid casts shadows. The mint band comes from `Edge light`, and a separate emitter lights the paper underneath. Don't use the brightness of either glow as a measure of resin thickness or light output.
