# Bellvine after the rains

Follow the arch from the moss to the last closed capsule. The oldest husks have split, the youngest are still folded, and the whole stem bows under its crop. The smallest green fruits can overlap in this view. A straight rack of lanterns would lose the sense of strain.

## Which way does the tip go?

Compare [study](study.png) and [final](final.png) at equal size. In the study the small green capsules hang high, well above the oldest one. In the final the tip comes down nearly to the level of the first capsule. Both use the same young-to-old sequence, lens, crop, foliage and lights. Only the stem's response to the fruit load changes. The unloaded version makes individual stages easier to count. Prefer it for a specimen key, not a portrait of the harvest.

The stem has its own curvature even when unloaded. At each step along it, each fruit still ahead contributes its estimated volume times the remaining distance to its attachment. This bends the next segment more where there is more weight ahead, and the taper makes the outer stem easier to bend. This is a visual growth model, not a calculation of material strength. The fruit stalks keep hanging down as their attachment points move. A single rotation of the branch would also tip the capsules sideways.

Check the alternating rows from the [side](side.png) and the younger curled shoot from the [rear](rear.png). The forest and lens blur are off for both views. In [clay](clay.png), the rolled-back husks still separate from the rounded pulp. Look for the support at the other end: the thicker roots spread out and disappear into the moss.

## Edit the organism

Use [scene.js](scene.js) with Baku and CPU Cycles, 800 × 600, 24 samples, 5 cm per scene unit. No external assets. Set `study` to `false` and try `load: 0.5` to compare an intermediate bend. For a different harvest change `size(i)`: the fruit, pedicel, bract and contribution to the bend all follow. Check the spaces **between** husks again. `valve(t,v)` controls how far the five husks peel away. `isolate: true` removes the distant trees and disables depth of field. For the side use `eye: [15,-1,6.8]`, `target: [0,0,2.05]`, `lens: 56`; for the rear use `eye: [-4,15,6]`. `clay: true` gives the plain front view.

In the [saved scene](final.blend), rotate `Hang 1` about Z. Its stalk, pulp, valves and tips should move together around the attachment. The neighboring fruit and stem stay fixed. Rebuild to redistribute weight. Try `{"tipScale":0.58}`: the [lighter tip](young.png) rises while the root remains planted. This changes both the distal organs and their load. Use the study pair above to isolate bending alone.

In clay, the smallest two capsules close at the tip while a valve on the oldest curls outward. Remove color before claiming that the stages read as more than different sizes. On a hanging mobile, try linking mass to deflection, but preserve the length of rigid arms instead of bending them. The distant grove is staged for the front camera, not a walk-through environment.
