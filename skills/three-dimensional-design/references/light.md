# Lighting: place the reflection as well as the light

Choose a value structure before adding sources. Where is the brightest important boundary? Which face can fall away? Look in grayscale, then restore color to check whether the hue contrast helps or competes. For a scene, decide which visible or implied source could produce the shadows.

## Build one contribution at a time

1. Set a consistent view transform, white balance and exposure. Use a midtone and inspect the brightest textured region. If only one reflection clips, change its source or angle before darkening the whole frame. A small clipped glint may be intentional. Compare the delivered display image, not only scene-linear values.
2. Start with one key across the principal planes. Move it around the subject to change which planes turn away. Increase apparent angular size for broader penumbrae. Moving a source closer also changes falloff across the set. Compensate intensity when comparing softness.
3. Inspect the unlit side. Add bounce for missing information or a dark flag to remove unwanted fill. Preserve a contact shadow where the subject bears weight. Conflicting cast-shadow directions require a motivated second source, not another automatic rim.
4. Restore only edges the viewer needs. Shift the local background value, place a card in reflection or adjust the silhouette. A continuous rim can flatten depth.
5. Disable each contribution separately. Keep a source only if it explains form, separation, time or mood. Recheck the selected rig without glow or focus blur.

## Separate exposure from lighting ratio

Take a darker exposure of the same frame with the display transform fixed. If a bright label regains texture but the opposite face disappears, the scene may exceed the intended display range. Restore exposure and soften the key-to-fill contrast or move the offending reflection. If the label stays uniform, inspect the source texture and reflected field before assuming clipping. A white patch in a delivered image does not tell you whether the linear render retained detail.

Compare the key alone with key plus fill at the same exposure. If the contact vanishes, move the fill away from the floor or flag the spill. If the face is readable but merges with the wall, alter the wall locally instead of brightening the subject again. The [ARRI Lighting Handbook](https://www.arri.com/resource/blob/83996/409091c612f371b0c68b41d9dcb636db/arri-lighting-handbook-english-data.pdf) separates these lighting jobs. They need not require separate lamps.

## Shape a glossy surface

For a mirror-like patch the normal bisects the directions to viewer and source. Move a strip until it appears on the desired face. Its apparent width and surface roughness both broaden the reflection. Change one while keeping the other fixed. A cylinder compresses the strip at its sides. A flat panel can switch abruptly from bright to black. A curved transition should carry the stripe across the turn unless the design calls for a crease.

[Karl Taylor's glossy product study](https://visualeducation.com/control-reflections-glossy-products) uses controlled gradients. Try an even panel against a panel fading to dark across its width. Orient the gradient across the bend to reveal curvature. On a flat label, move the reflection away from the lettering instead. Study the [audio device](../examples/audio/notes.md) before borrowing a studio setup.

## Trace the light path

Compare [nine registered views](../examples/air/paths.png) of the same hall. Predict which changes should remove the reflection but keep the beam. Check [the path settings](../examples/air/notes.md) after looking.

Name a source, an obstruction and a receiver. Follow a window bar into the shaft and onto the floor. For a medium, compare zero density at fixed exposure with the working density. Direct shafts can survive without secondary volume bounces. If foreground haze buries a rim, vary density along the sightline before turning up the key. A shaded backdrop can suggest distance but cannot demonstrate light traveling through air.

To test returned light, keep total depth high enough and change one path limit at a time. Look in a sheltered corner for diffuse return, in a reflected edge for glossy paths and outside the direct beam for scattered fill. A low **total** limit affects several paths together. Darkening a receiver also changes its own appearance. Neither test isolates a reflection order. Check exposure separately with the same transform. Compare at matched sampling, and resolve noise or denoiser smearing before interpreting small differences.

## Light a place

In [High water](../examples/crossing/notes.md), follow the poles into the water and the line of lit windows across them. Thin air reveals each hilltop but merges the carriage with the ridge. Dense air leaves windows with no visible support. In between, the shore disappears while both paths remain. The test concerns **relative contrast by distance**, not turning down global contrast. A disappearing bridge could be the right choice for a dream.

[Disney Animation's lighting team](https://disneyanimation.com/process/lighting) uses color keys to guide attention and mood. Make a small light-and-dark sketch in the actual scene. Try an open window against a local practical. Keep a shared direction and color logic across views, then refine a shot. [Chris Brejon's master lighting notes](https://chrisbrejon.com/cg-cinematography/chapter-5-master-lighting) explain why starting with lights affecting the whole set helps reveal inconsistencies. If an object needs its own secret light, first check whether its material or placement is fighting the set.
