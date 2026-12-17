# Look development: what made this surface?

Name the substrate, finish, fabrication direction, physical scale, and history. A coated metal panel can reflect like paint while its cut edge reads as metal. A glazed pot has a glossy skin and a clay foot. Do not assign one response to the whole asset by noun.

## Establish the physical reference

Check the scale of the actual geometry, not only the units printed in the UI. Compare a section against a known wall thickness. A clear solid needs entry and exit surfaces. Inspect outward normals, gaps and duplicate interfaces. At fixed dye concentration, doubling the path through a homogeneous absorbing medium squares its transmittance per wavelength. It does not halve the brightness of a rendered pixel: reflections, refraction and the display transform intervene.

Use the [Principled surface model](https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html) to choose a mechanism. A nonmetal reflects more at grazing angles. A clear coat can add a sharp reflection over a rough substrate. Try removing just the coat before changing the base. For a painted steel panel, expose conductive metal at a chip rather than averaging paint and steel across the panel. A partially metallic artistic mix is not a material measurement.

If a texture changes the entire finish, check [input color spaces](https://docs.blender.org/manual/en/5.2/render/color_management/color_spaces.html) before adjusting the lights. Interpret color images using their source encoding. A roughness or normal map holds data, not display colors. Replace the suspect map with a known constant and inspect a grazing highlight.

## Separate causes

Hold the display transform, exposure, camera and geometry fixed. Include a neutral matte patch and a reflective witness near the subject in a diagnostic view. The patch reveals a color cast. The reflection reveals the size and position of the source. Remove both from the final. Compare neutral broad light with a smaller raking source and finally the shot rig.

| Question | Change one thing | Read the result |
| --- | --- | --- |
| Is the metal too dull? | Slide a bright card past a dark one. | Bare metal needs a reflected environment. If the transition moves but stays too broad relative to the witness, test lower roughness. If nothing moves, inspect orientation and normals. |
| Is a clear shell milky or merely out of focus? | Put a high-contrast strip behind it and disable camera blur. | Distortion follows curvature and refractive index. Surface roughness spreads transmitted detail. Volume scattering can soften detail more strongly through a longer path. |
| Why are deep edges black? | Inspect wall sections, facing directions, nested boundaries and transmission depth before changing tint. | Absorption should increase with path length. Doubled walls or insufficient light paths can imitate dense resin. Compare thin and thick samples at the same real scale. |
| Is grain giving the wrong scale? | Place a known fastener or hand-sized feature beside it. | Match growth direction on side and end grain. Do not stretch one planar pattern around the end of a turned part. |

## Choose which detail belongs where

- Model features that affect silhouette, parallax or cast shadows. Use normal variation for shallow relief and roughness variation for changes in polish. Compare at output size to catch shimmering or lost texture.
- Follow fabrication. Turned marks circle an axis. Brushing follows tool travel. A pressed shell may turn under at a rim. Orient anisotropy per part and rotate the light to verify the response. Do not bake a bright stripe into base color.
- Separate a dielectric coating from a conducting substrate. Use a consistent surface response across a continuous part unless a process interrupts it. A black finish still needs reflected values to describe curvature.
- Locate evidence of use. A grip may polish at repeated contact, dust stays in sheltered recesses, and a new launch sample may show neither. Remove random wear and compare. Procedural noise alone does not tell a history.

For a graphic image, assign the job of each physical cue before removing it. In [Daybreak](../examples/flight/notes.md) overlap establishes depth and a band of color shows each fold. Compare diffuse shading with fixed color on the same surfaces. Follow the breast stripe and the marks on the far wing, then look for lost thickness around the eye. This tests one lighting setup, not whether diffuse shading can ever work. For moving light or a turntable, test whether the painted cues contradict the changing view.

Study [resin](../examples/resin/notes.md) for internal readability and [the lamp](../examples/lamp/notes.md) for a junction of unlike materials.
