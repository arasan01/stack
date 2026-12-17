# Juniper | A seat for the stem

[Editable Blender scene](final.blend) · [Baku source](scene.js)

How can a narrow walnut stem look seated on a broad ceramic vessel without adding another metal fitting?

## Final: turned shoulder

![A warm pleated shade over a walnut stem that flares into a rounded lip above fluted green stoneware](final.png)

## Study: straight stem

![The same lamp with a straight stem meeting a flat green ledge](study.png)

## Observation

Follow the left edge of the wood down. In the study it stops at a green shelf. In the final it curves outward, catches a warm highlight, then turns under. A thin shadow separates the walnut from the glazed rim. Only the lower profile of the stem changes. The light, camera, grain, and ceramic stay fixed.

## Hypothesis and decision

A lip slightly wider than the ceramic rim should make the wood look like a fitted cap. Its rounded edge also suggests where a thumb could rest. I chose the turned shoulder because the bright edge and dark seam remain distinct at this distance. The straight stem leaves more glaze visible, but its lower end disappears into shadow.

The grain runs along the stem. Its streaks are much finer than the channels in the stoneware. The offset warm light picks out the paper folds and the top of the shoulder. A cool light behind the lamp separates the right-hand flutes from the background.

## Try another fit

In a copy of `scene.js`, change `const flare = params.study ? 0 : 1` to `const flare = params.study ? 0 : 0.6`. Rebuild both views. The straight stem stays fixed. The widest part of the turned lip shrinks from radius `0.367` to about `0.30`, inside the ceramic rim at `0.34`. The dark line survives, but a green ledge reappears on either side. Look for that ledge rather than treating any dark seam as evidence of an overhang.

For a wooden lid on a glazed jar, keep the jar fixed and vary the lid overhang. Use a narrower lid to expose the glazed rim, or a projecting lip to suggest where to lift.

Check the construction from two more angles in `final.blend`. From the side, the inset wood rests on the flat ceramic top at height `0.96`. From above, three brass wires join the socket collar to a ring inside the pleats. Neither connection is obvious in the portrait. This is a visual fit study, not a test of fastening or heat clearance. A point light stands in for a bulb.
