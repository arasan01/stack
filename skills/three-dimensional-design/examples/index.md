# Working studies

Choose by the feature you need to explain. Each linked study includes the source for both renders, the editable final scene, a rejected alternative and the reason to reverse that decision in another context. The rejected switch is an intentional interference example, not a usable assembly.

| Question | Study and files | Try next on a different subject |
| --- | --- | --- |
| What takes over when the front disappears? | [Soundings](tidepool/notes.md) | Rotate the direction of a second opening on a pavilion. Compare the weakest interval of each walk. |
| How can an organic form show age and weight? | [Bellvine](growth/notes.md) | Reduce the load on a hanging mobile. Which links can turn and which must stay rigid? |
| What makes a shaft of light visible? | [The hour of salt](air/notes.md) | In a theater compare the beam in air, the illuminated boards and their reflection separately. |
| When does a rough edge carry movement? | [Carved hare](carve/notes.md) | Compare a wave cut along the crest with a clean arc and scattered impacts. |
| Can overlap replace shadow? | [Daybreak](flight/notes.md) | Turn a folded flower toward the light. Check which petals still read without tonal modeling. |
| What can disappear without losing the story? | [High water](crossing/notes.md) | In a night scene hide the far road, then the last marker. Where does the route break? |
| Why does the machined shoulder disappear? | [Aluminium interface](audio/notes.md) | Keep the dial edge fixed and change only the case roll on a camera. |
| How much of the mechanism should show? | [Resin device](resin/notes.md) | Keep wall thickness fixed and obscure the internals of a status light without losing the outer scale. |
| How do two unlike materials meet? | [Ceramic and wood lamp](lamp/notes.md) | Try the turned shoulder against a flush joint on a utensil. Inspect the contact line. |
| Will it clear in motion? | [Sliding switch](switch/notes.md) | Compare the swept envelope of a latch with its visible slot at rest. |
| When does a void close? | [Ribbon mark](mark/notes.md) | Change band width on a handle and check the opening in the smallest crop. |
| Where was someone just working? | [Print room](room/notes.md) | Aim the same lamp at the empty seat or the roller. Leave the set fixed. |
| Can a reader infer the direction of change? | [Gear reduction](diagram/notes.md) | Remove direction cues on a flow diagram. Check whether the relationship becomes reversible. |

## Rebuild and change one thing

Use [Baku setup](../../arasan01-help/references/setup-baku.md) first. With Bash and `ba` on PATH, run the [rebuild script](rebuild.sh) from this directory. It uses a private runtime and requires a fresh output directory. The examples use CPU Cycles. The supplied images were made with Baku 0.7.3. Expect some rendering differences across builds.

```sh
bash rebuild.sh audio /tmp/edge-study
```

Inspect `pair.png` left to right, then open both full images. Compare them with the originals before changing anything. Edit only the copied `scene.js` in your output directory. Run `bash rebuild.sh /tmp/edge-study /tmp/edge-revision` to see how your change affects both variants. To work by hand instead, open a copy of `final.blend` with the official Baku skill. Script rebuilds start from an empty scene and do not incorporate manual edits.

## Transfer a decision, not a picture

For instance, open the [mark's flat views](mark/openings.png) before the polished pair. Predict whether a wider band strengthens the mark or erases its internal shape. Trace `halfWidth` into the section in [the source](mark/scene.js). Try an intermediate width with the same camera and [coverage test](mark/notes.md#try-another-mark).

Now apply that reasoning to the gap between an instrument's pads. Hold the centers fixed and change pad width. Ask whether the gaps still separate adjacent strikes at card size. For a continuous slide, **visible gaps can be the wrong cue**. In that case test a single uninterrupted channel instead. Neither the knot's orange finish nor its proportions establish what fits a hand.
