# The hour of salt

Can you follow the sun across the room before you notice the wheel?

![Warm shafts cross a suspended gold ring, strike limestone steps and return in the rippled basin.](final.png)

[Scene source](scene.js) · [Editable scene](final.blend)

## Give the light a shape

The three windows share a high crossbar. Follow its dark line through the gold haze. A second pair of bars splits the lower edge. The wheel interrupts the diagonal, then the treads break it into short horizontal strokes. The pool carries a broken reflection back toward the viewer.

The sun shines through actual openings. `Salt mist` connects a Volume Scatter shader to the volume input of a closed box around the room. No surfaces draw the shafts. The cool strip behind the ceiling baffle lights the fluted wall so the top of the wheel can fall into shadow. The pool is a rippled reflector, not a water simulation.

## Take away the air

![With clear air the wheel stands out against the flutes. The steps and their reflection still shine.](study.png)

`params.study` sets the scattering density to zero. Choose that version to show the sculpture. In the final, density rises from 21% of 0.022 near the viewer to the full value at the wheel. This preserves the dark inner rim and the connection between the windows and the steps. In a smoky corridor where the exit should vanish, try increasing density toward the far door instead.

## Distinguish lost light from lost exposure

![Nine registered light path studies](paths.png)

Read each row left to right. Compare with the upper right. Pass one parameter object at a time to Baku on a fresh 800 × 600 scene. Use CPU Cycles, up to 160 samples, denoising and AgX Medium High Contrast. One unit represents one meter. The final permits six total bounces, four diffuse, four glossy and two volume bounces.

- **Medium:** `{"study":true}`, `{"foreground":1}`, `{}`. Clear air reveals the reflection. Uniform mist veils the lower arc. The gradient keeps the beam while revealing the stair edge.
- **Returns:** `{"diffuse":0}`, `{"glossy":0}`, `{"depth":1}`. Removing diffuse bounces darkens the sheltered stairs. Removing glossy bounces erases the pool reflection. Restricting all paths to one bounce also darkens the lower left but cannot tell us which interaction caused the change.
- **Other explanations:** `{"volume":0}` still permits direct shafts. `{"dark":true}` darkens the receiving stone and changes what it returns. `{"exposure":-1.15}` lowers the whole picture two stops from 0.85. None reproduces the clear-air view.

## Change the path

Rotate `Sun wheel` around its local Z axis or rebuild with `{"turn":-0.32}` in radians. The rolled lips and wires follow the wheel. The crossbars stay put. To change the beam itself, move the highest `Crossbar` in each window down by the same distance and look for the displaced stripe in the air. In a room without haze, look for its shadow on the receiving surfaces instead.
