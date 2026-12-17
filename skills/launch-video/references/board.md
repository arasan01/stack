# From a brief to a timed board

Choose the last requested deliverable first. Reuse matching work. A supplied board covers composition, not pacing. A reviewed reel covers only the version, aspect, sound and placement actually checked. For a recut, reopen the affected beats and their joins, then replay the whole sequence. Keep sketches and temporary sound out of product evidence.

| Brief | Make before production | What can shrink |
| --- | --- | --- |
| One familiar feature, silent | Actual before, action and result frames at feed size, with copy and holds | Combine outline and script. Skip a separate reel only if a timed preview or source take already proves readability and movement. |
| Brand film | Emotional arc, key compositions, visual motif and timed reel. Test the hardest transition in motion. | Skip dialogue and crew paperwork when nothing is spoken or filmed. |
| [Sound-led reveal](#feature-release--loopmark-20) | Audition the source alone. Board the listening cue and hold through the difference. Play the reel with that audio. | Drop competing narration or score. Without the real sample, label the timing test and stop short of claiming the difference. |
| [Filmed demo](#new-product--the-same-idea-for-a-first-time-viewer) | Timed performance script, drawn blocking, real inserts where available, setup list and rehearsal cut | Use a continuous rehearsal for timing when it covers the action. Board the key poses, inserts and joins. |

For mixed briefs combine only the necessary checks. Before drawing, each beat needs a reason and a visible or audible test. Before timing, inspect the pictures in order without the notes. Before booking a shoot, check that the setup list covers every missing shot. Do not require final footage to approve a plan to film it.

## Outline and read

Write the ending first: “After seeing `___`, this viewer can `___` because they saw or heard `___`.” Work back to the minimum setup. Try a result-first and an obstacle-first opening. Choose the one that reaches the proof with less explanation.

Use one row per change in understanding or feeling, even when several happen in one take. Copy only the fields that matter.

```text
Brief: audience / prior knowledge / placement / aspect / runtime / sound / next action
Beat: time / question or feeling before -> after / visible or audible proof / link to next beat
Script: shot ID / performer, action and gaze / verbatim dialogue or VO / pause / exact screen copy
Read: take file / cue in / measured duration / room left for reaction, reading and exit
```

Record a scratch read at the intended energy, including breaths. For narration, a local synthesized read can test timing. Use [Irodori for Japanese](../../ketchup-video/narration.md#set-up-once). For a specific speaker use their own read or leave the line unverified and request a rehearsal per [presenter](presenter.md). Never report a word-count estimate as a take. Measure each WAV with `ffprobe -v error -show_entries format=duration -of csv=p=0 line.wav`. Subtract its length and lead-in from the available hold. If the last consonant collides with the reveal, shorten the line or move the cut and read again. For silence, time reading the actual copy over the action.

## Draw the panels

Make a picture for every cut at delivery aspect. A row, a prompt or a slide of instructions cannot replace it. Keep shot IDs stable when reordering. Give changes within one shot suffixes such as 04a–04c. Draw entry, contact and result where one frame hides the cause.

- **Real screen.** Open the permitted build with clean data. Capture the same viewport before, during and after the action. When latency or pointer travel matters, record the actual interaction now with the platform recorder. Include still handles and system sound if relevant. Extract a panel with `ffmpeg -n -i test.mp4 -ss 1.25 -frames:v 1 03a.png`. Keep source time and scale. A missing build calls for a marked sketch, not an invented screenshot.
- **Blocking sketch.** Draw the horizon and large masses first. Place the subject, point of contact and space for copy. Draw the next pose against the same background. On a separate annotated copy, use solid arrows for action, dashed arrows for gaze and nested rectangles for a camera move. Label direction and start/end sizes. Keep the clean version for playback. See [the drawing script](../scripts/practice.py).
- **Generated image.** When light, materials or a location drive the decision, generate the hardest frame first. Use this prompt pattern: “16:9 storyboard, waist-high locked camera, stand on right third, neck crossing upper third, warm window left, clear upper left for type, no lettering.” Use the accepted frame as an edit reference. Change only the pose or camera called for. Reject changes of hand, axis or prop. Add type separately. Use diagrams for an unfilmed presenter.

Put these notes beside each image: `ID | in–out and hold | source/status | framing and camera path | subject start -> end | eye target | transition and motivation | sound in/out`. Compare adjacent panels without notes. Can the eye find the same detail across the cut? If not, change the crop, add a bridge panel or make the break deliberate.

## Plan the shoot

List each required asset against the panel IDs it covers. Then group by setup, not playback order. Keep the story order in the board.

```text
Setup / owner / shot IDs / existing, capture, shoot or animate / file or needed / clearance
Location, props, light / frame, lens, axis and move / start pose -> cue -> end pose / reset
Line and sound source / sync mark / fps, orientation and handles / must-have vs alternate
Acceptance frame / take and source in–out / continuity photo / delivery path
```

Check rights, resolution and usable ranges for existing material. For captures list device, build, input, exact steps and expected result. For animation specify layers, anchor, key poses and frame numbers. For a human shoot send the relevant panels with the setup rows. Record a short test of the hardest move when possible. Review glare, focus, eyeline, sync and legibility on the target screen. If only the crew can do it, request that test with a pass criterion before asking for full takes.

## Build a playable animatic

Use the editor or [board.py](../scripts/board.py) with Python 3.10+, Pillow 10.1+ and FFmpeg with libx264 and AAC. Save this template beside two opaque, equally sized PNGs with even dimensions. Paths are relative to the plan. Use integer fps and a positive `frames` duration per panel. For old absolute `out` plans, subtract the previous out (initially zero) **before** rearranging rows. When converting seconds, subtract rounded absolute frame boundaries to avoid drift.

```json
{
  "fps": 24,
  "panels": [
    {"id":"03a","shot":"03","source":"screen take 2","frames":36,"image":"before.png","action":"Locked insert. Look left.","sound":"VO leads the change.","cues":[{"wav":"line.wav","line":"Just this bar.","offset":6,"through":"03b"}]},
    {"id":"03b","shot":"03","source":"screen take 2","frames":60,"image":"after.png","action":"Select right. Cut on release.","sound":"Tap on selection.","cues":[{"wav":"tap.wav","db":-6}]}
  ]
}
```

```sh
python3 scripts/board.py plan.json review.png
python3 scripts/board.py plan.json revised.png --movie rough.mp4
```

Inspect the first sheet before making the reel. This step needs no audio. Use `--font` with a suitable TrueType font for non-Latin notes. Put viewer-facing copy in the pictures.

- Move whole shot groups with their cues. Keep each panel `id` unique. Use `shot` to link multiple panels to one script row and `source` for the take, range or replacement needed. Change `image` or `wav` for a pickup. Keep the exact `line` with the corresponding voice take.
- Cue a PCM WAV at `offset` frames from panel start (default zero). Use `db` for gain. Leave headroom. A cue must finish inside its panel unless `through` names the last panel it may overlap. A shot change under continuous speech needs this explicit bridge. Omit all cues to export without an audio stream.
- `rough.timeline.json` beside the MP4 records frame ranges and 48 kHz cue sample ranges, both zero-based with exclusive ends. Transfer those markers to the editor. Edit the source plan, not this snapshot. After each recut check all bridges by ear. Rebuild [continuous stems](music.md#build-the-procedural-pass) from the revised markers and attach them at frame zero through the final ID. An allowed range does not guarantee a musical accent still lands correctly.

The tool holds images and cuts directly. To judge a pan, dissolve or complex action, add intermediate pictures or use timed keyframes and test footage in the editor. Never infer a smooth move from its endpoints.

## Review and handoff

Play the encoded preview at speed, not just the source panels. Mute and follow the eye through each join. Listen without picture for pauses and competing sounds. If playback is unavailable, decode the file, inspect frames bracketing the critical cue and measure the sound there. Report exactly what remains unjudged. Test dropping a beat when the viewer must read and watch two things at once.

| Symptom | Revise before making assets |
| --- | --- |
| No reason to care, even when paused | Change the opening or proof in the outline. |
| Voice explains an action after it has passed | Shorten or move the line, record it again and retime the affected panels. |
| Action works paused but disappears in motion | Hold the result longer, cut a secondary claim or simplify the frame. |
| A cut loses the subject or a musical return | Match positions or change the edit point. Replay from the preceding shot through the next one. |

Record `version / sheet and reel / ID and time / intended response / observed result / keep, revise or wait`. Name one concrete observation at the hardest join. File metadata cannot establish clarity or sound quality. If a necessary check is unavailable, identify it and request that specific review. Never invent an audition.

- **Revise** the first failed beat. Update the script, panels, associated takes and cues together. Render to fresh paths and replay. Keep the previous version for comparison.
- **Wait** when the user asked to choose, approval is required, or alternatives change the message, cost or shoot. Show the choice at its timestamp and recommend one option. A missing human take blocks the final cut, not the blocking diagram or crew plan.
- **Proceed** only within scope when the target viewer can follow the cause and result, read the copy, hear the intended sound and recognize the next action at speed. For a mood piece check the intended emotional change instead of imposing a call to action. Preserve the passing plan, images, cue WAVs, script and setup list together.

Replace by ID. If the real performance changes the timing, reopen the affected cut. Pass real speech through [dialogue](dialogue.md), rebuild effects against contact frames and [check the export](../SKILL.md#watch-the-export) against the same observations.

### Production references

- [Anthony Greenberg on editing at Pixar](https://borisfx.com/blog/aotc/editor-anthony-greenberg-buzzes-through-lightyear) describes timing drawings against dialogue, adding temporary effects and score, screening and rewriting.
- [Storyboard Pro: How to Create an Animatic](https://docs.toonboom.com/help/storyboard-pro-25/storyboard/getting-started/animatic.html) distinguishes panel action timing from scene pacing and shows how trimming can move later panels.
- [Shaner and Jones, chapter 5, Extracting the Shot List](https://ptgmedia.pearsoncmg.com/images/0321238338/samplechapter/0321238338.pdf) separates story order from shooting setups. [Ben Wheatley on rehearsals](https://nofilmschool.com/2016/05/high-rise-ben-wheatley-interview-tom-hiddleston-sienna-miller) describes deciding the framing in the actual space.

## Feature release · Loopmark 2.0

**Fictional brief.** A musician practicing a riff can repeat one bar of a recording. Existing users already know the transport. A take showing someone hunting for the right start point could set up the problem, but it spends the opening on an old interaction. Lead with the moving playhead and a question instead.

**Direction.** Treat the screen like printed sheet music. Warm paper, ink, a single orange selection. Lock the four bars in place so the returning playhead is unmistakable. The selection color takes over the whole screen on the last cut. Let the riff do the talking. No narration, additional score or effects.

[Play the 15-second animatic with its synthesized test riff](../assets/loop.mp4).

![Six frames of a four-bar waveform. The second bar turns orange and plays three times. The playhead continues into bar three before an orange invitation.](../assets/loop.png)

| Seconds | Exact screen line | Picture and sound on the same clock |
| --- | --- | --- |
| 0–2.5 | Missed that riff? | Start in motion. Play bar one across the first quarter of the waveform. |
| 2.5–5 | Loop one bar. | Grow orange from the start of bar two over half a second. Hear the target phrase in full. |
| 5–7.5 | Hear it again. | Reset the head to the left edge of orange on the first note. Advance the pass counter. |
| 7.5–10 | One more time. | Repeat exactly the same samples. Keep the camera still through the third pass. |
| 10–12.5 | Keep playing. | Clear orange and play the next bar without a jump. This is the first new phrase since the selection. |
| 12.5–15 | Loopmark / Open a track and select a bar. | Cut to an orange field on bar four. Hold the name and action as the last notes decay. |

The [example renderer](../scripts/loop.py) draws the waveform from the audio and uses the same bar order for picture and sound. It needs Python 3.10+, Pillow 10.1+ and FFmpeg with libx264 and AAC. Run from the skill directory with fresh output paths. The first command uses an original synthesized test riff. The second accepts a prepared track.

```sh
python3 scripts/loop.py loopmark.mp4
python3 scripts/loop.py alternate.mp4 --source four-bars.wav
```

For a custom cue, prepare four clean bars in 4/4 at 96 BPM starting on the downbeat. Only the first ten seconds are used. Trim and check the loop seam first. The script neither detects beats nor adjusts tempo. Listen for clicks at 5 and 7.5 s and check the return at 10 s. The render is a concept animation. Replace it with a real recording to demonstrate a shipping feature.

For a Japanese cut, try 「今のフレーズ、もう一度。」→「ここを選ぶ。」→「もう一度。」→「あと一回。」→「そのまま次へ。」→「Loopmarkで小節を選ぼう」. Set a Japanese font, reflow and check each hold. The sample script draws its English board only.

## New product · the same idea for a first-time viewer

**Fictional brief.** Introduce Loopmark as a practice player to a guitarist who has never seen it. Use a 30 s film with recorded hands, real screen captures for the production build and a cleared guitar take. Keep the guitar neck and the timeline moving left to right. A short string sound connects the room and the recording.

**Outline.** Admiration ("I want to play that") becomes curiosity ("How did they practice?"), recognition ("Only four beats repeat") and confidence ("I can join in and keep going"). Starting with setup instructions would delay the reason to listen. Borrow the accent across scale changes from [study 2, 16–30 s](films.md#2-keep-the-viewer-oriented-across-several-changes) and the still frame during a performance from [study 4, 53–132 s](films.md#4-give-the-ear-the-close-up). These are reference notes, not footage in the cut.

| Shot and seconds | Picture and transition | Scratch narration or sound | Screen copy |
| --- | --- | --- | --- |
| 01 · 0–4 | Tight on fingers moving right. Finish cleanly and hold. | Phrase, then rest. | That last bar. |
| 02 · 4–9 | Pull back to the stand. Reach down to the phone at right. | 4.5 s: “Here's how I practiced it.” Tap at 8 s. | Loopmark / Practice player |
| 03 · 9–14 | Cut to the tapped bar. Reveal both edges. | 9.5 s: “I picked just these four beats.” Clear the voice before playback. | 01 through 04 |
| 04 · 14–21.5 | Locked wide. Head returns left at 16.5 s. Player joins, repeats at 19 s. | Recording alone, then the same phrase plus guitar. No bed. | Recording → Recording + guitar |
| 05 · 21.5–27 | Keep the axis. Release and play past the selection. | Tap, then two new bars and half a second of air. | No overlay |
| 06 · 27–30 | Clear the hand. Hold the stand. | 27.5 s: “Try it with your track.” | Loopmark / Open a recording |

[Play the 30-second rehearsal with synthetic English narration, taps and a test riff](../assets/practice.mp4).

![Timed drawings show the hand, phone, selection, both playhead returns, release and invitation.](../assets/practice.png)

**Timing revision.** The draft left 14–22 s for the repeats. Three bars at 96 BPM take 7.5 s. Move the release to 21.5 s rather than cutting into another pass. Check 04b → 04c with the sound off: the head must jump left while the phone stays fixed. Then listen for the added part. The sketch tests the cut, not finger accuracy or continuous camera motion.

### Setup order for the crew

1. **Existing sound, all shots.** The rehearsal uses the [original test riff](../scripts/loop.py), a synthesized second part, taps and temporary speech. For production obtain a cleared guitar recording at 96 BPM and isolated playback. Record the three lines with the musician off camera.
2. **Camera A, 02 and 04–06, needed.** Quiet room, window left, phone landscape on the stand at lower right, neck across the upper third. Shoot 16:9 at 24 fps. Lock focus and exposure. Slate, record isolated guitar and room tone, leave two seconds each side. Test one pass for glare and a readable cursor. Roll a continuous master: tap bar two, wait one pass, join for two, release on the next downbeat, play two bars, clear the frame. Hold three seconds. Reset to the same track and stand marks. Get the pullback separately, ending on the master framing.
3. **Camera B, 01, needed.** Stay on the same side. Fill the frame with the neck. Match the final grip to A using a continuity still. Record the ending plus the hold. Deliver originals and matching audio as `A_take01` and `B_take01` with take numbers incremented on retries.
4. **Screen, 03, needed.** On the same phone and build, open the cleared track, select bar two and let it restart. Record with device audio. Keep both boundaries visible. Supply the whole take and the tap time. The drawn screen is not a capture.
5. **Animation, 02, 04 and 06.** Keep type above the neck. Switch the source label on frame 396. Hold the invitation from frame 648 through 719. Replace the drawn scene beneath it with A.

### Rebuild and revise

Run from the skill directory with a new folder. The [example generator](../scripts/practice.py) also needs FFmpeg's `flite` filter with voice `slt` for the English scratch read. The general tool takes recorded WAVs without Flite.

```sh
python3 scripts/practice.py rehearsal
python3 scripts/board.py rehearsal/plan.json sheet.png
# Inspect the sheet before timing the sound.
python3 scripts/board.py rehearsal/plan.json board.png --movie rehearsal.mp4
```

The first command leaves editable images, text, WAVs and `plan.json`. The last prints each take's length and start time. The scratch reads lasted 1.77, 2.08 and 1.38 seconds here. The second line continues 0.58 s into 03b. Check that it ends before playback, not before the selection appears. Measure again with the actual voice.

Try swapping the complete 01 and 02 groups and adding 12 frames to 02a. The tap should follow 02a to 4.5 s and the first duet should start at 17 s. Does naming the player before hearing the phrase help? If the tap now leads to a hand instead of the screen, restore the original order or redraw the bridge.

A 15 s recut can drop the room setup and one pass. Keep the category, selection, audible return and invitation. For a portrait cut, stack the neck above the screen and zoom the waveform to the selected bar plus its neighbors. Preserve both boundaries so the return stays visible.
