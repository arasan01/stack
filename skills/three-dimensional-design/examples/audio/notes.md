# Give the enclosure and controls different edge radii

![Aluminium interface with a broad highlight along the front shoulder and a fine rim on the monitor dial](final.png)

[Editable Blender scene](final.blend) · [Source for both variants](scene.js)

## Observation

Follow the front edge from GAIN 1 past MUTE to the right corner. In the final image, a bright band tapers into a dark turn before the side catches a second reflection. The monitor dial keeps a much finer rim. Its orange index crosses a fan of light on the cap, while vertical streaks pick out the grip.

![Comparison with the same controls and lighting but a hairline reflection on the enclosure](study.png)

In the study, the front reflection narrows to a hairline. The dark base almost disappears under the shell. The corner still looks round from above because its plan radius has not changed.

## Hypothesis and decision

The broader reflection should make the enclosure look comfortable to reach across without making the dial look soft. Keep the wider shoulder for this desktop device. The narrow edge would suit a panel meant to sit flush with adjacent equipment.

One scene unit represents 25 mm. Only `edge` changes between images. It rounds both the upper and lower edges of `Billet` to 0.2 mm in the study and 3.75 mm in the final. The plan corners stay at 12.75 mm. Both versions use smooth shading across the curved shoulder so the individual steps of the profile don't break up the reflection.

Separate the three cues on the monitor dial. A 0.575 mm radius catches the fine rim light. The grip has 132 ridges in the mesh. The fan on the flat cap comes from a directional reflection that suggests circular tool marks. Open `final.blend` and set **Anisotropic** on the `Facing pass` material from 0.8 to 0. The fan disappears, but the rim and grip still catch the light. No grooves are cut into the cap.

## Check the assembly

Rotate `Monitor dial` about local Z in a disposable copy. Its grip, cap and orange index should turn together. The printed graduations and bearing must stay put. Edit the case radius in the source, not by scaling the whole device.

## Try it on another object

Set `edge` to `0.06` in `scene.js` and rebuild for a 1.5 mm radius. Keep the lights and camera fixed. Check whether you can still follow the front band at delivery size. Then move `Side strip` and watch where the reflection breaks. If a dark patch moves with the light, inspect the lighting before rebuilding the corner.

For a camera body, try the same comparison on the handgrip while keeping the shutter button rim narrow. Judge the separation in the intended view. These renders show surface cues, not physical comfort or tooling feasibility. The sockets are shallow visual models, not working connectors.
