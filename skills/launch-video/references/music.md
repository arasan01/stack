# Score the edit

For a filmed speaker, [check the dialogue alone](dialogue.md) first. Mark cue times on the storyboard before choosing music. Note the sound that must win at each point. If the request says silent, skip music generation and export without audio. For an audio demo, audition the product alone first. Never use an unrelated track as evidence of what the product produces.

## Choose the source

Keep requested silence, real product audio and approved tracks. For new sound, start with **procedural audio**. Synthesize the cues and a simple score on the CPU. A capable GPU alone is no reason to change course.

- **Stay procedural** for interface gestures, impacts, motion, sonic logos, pulses and short melodic themes. Keep this version if it carries the cut.
- **Try ACE-Step 1.5 for music** when the cut needs a performance, such as brushed drums with a human feel, evolving strings or a band changing dynamics across phrases. Name what the first pass lacks before spending time on another take.
- **Combine them** by replacing only the musical bed. Keep frame-critical accents on the effects stem. Compare both beds at matched loudness under the same voice and picture. If a generated fill masks the proof, trim it or keep the procedural version.

## Build the procedural pass

Use the project's audio tools or an offline JS or Python sample buffer. Work at the timeline sample rate (typically 48 kHz). Render separate floating-point effects and music buffers. Seed any noise and save the seed, cue times and synthesis parameters.

1. Share event times with the animation. Place a cue at `round(seconds * sampleRate)` or `round(frame * sampleRate / fps)` from the same timeline origin. Use the actual contact frame. For a sweep, subtract its time to peak so the crest lands on contact.
2. Give related actions one timbre. For a dry latch, mix a 4 ms filtered noise burst with decaying 440 and 1194 Hz sines. For a heavier landing, add a brief sine sweep from 130 to 50 Hz. Use short attack and release ramps to prevent clicks.
3. Follow motion. For a rotating gear, trigger a tick each time the simulated angle crosses a tooth boundary. Drive the motor pitch from speed, integrating frequency into phase each sample. For a passing object, sweep a band-pass filter over noise and pan along its path.
4. Write a two-note motif and vary its register or spacing. For a pluck, try `sin(2πft + 1.3 exp(-12t) sin(4πft)) exp(-5t)` with time in seconds since onset and a 2 ms attack. Leave room for the last decay. Export each stem as WAV from time zero, including its silent lead-in.

Try a 14 s timing study. Latch at 0.18 s, accelerate from 0.77 s, stop the teeth and land at 7.25 s. Let the metal ring out. Resolve the motif at 10.05 s. Play the effects alone, then add the score. Move the stop by three frames and render again to check that the ticks and impact follow it.

## Optional music bed with ACE-Step 1.5

Check the [installed backend and memory tier](https://github.com/ACE-Music/ACE-Step-1.5/blob/main/docs/en/GPU_COMPATIBILITY.md), available RAM, free VRAM or Apple unified memory, disk space for weights and time left for revisions. Budget for the video renderer too. Run the two jobs sequentially if they compete for memory.

- **CPU only, missing weights, memory pressure or a short deadline.** Finish the procedural pass. Avoid setup or downloads just to generate a cue.
- **Up to 6 GB VRAM on a supported GPU.** Prefer procedural. For a worthwhile trial with a configured low-memory setup, use DiT only, no language model, INT8, full CPU offload and batch size one. Check host RAM first.
- **More headroom or Apple silicon.** Start with the backend's detected settings and one short take. On Mac check memory pressure during the test. Continue only if the measured time and peak memory leave room for the final render. These tiers do not guarantee a fit.

Use an authorized local installation and check the terms for the actual weights and intended use. Do not silently install dependencies, fetch checkpoints or upload project material. If a test fails or exceeds the budget, keep the procedural mix.

In the [local Gradio UI](https://github.com/ACE-Music/ACE-Step-1.5/blob/main/docs/en/GRADIO_GUIDE.md), choose Custom, enable Instrumental, leave lyrics empty and enter the caption and timing directly. Skip LM-assisted formatting on a DiT-only run. For the organizer below, test 15 s at 96 BPM in 4/4, batch one. Disable random seed and try 7421.

> Muted marimba in a two-note pattern, brushed drums with gentle swing, rounded bass entering gradually. Sparse midrange under dialogue. Close with a soft resolving chord.

If the texture helps, request 40 s for the 30 s cut. Save the actual take, model revision, backend, settings, caption and seed. Find the played downbeat by ear, trim on phrase boundaries and align the bed under the existing cues. A longer generation can change the arrangement even with the same seed.

## A 30-second example

A file organizer groups a shoot by location. The same blue thumbnail moves from the loose pile into the correct folder. At 96 BPM in 4/4 a bar lasts 2.5 seconds. Twelve bars fit 30 seconds **if** the recording actually holds this tempo.

| Time | Picture | Sound decision |
| --- | --- | --- |
| 0–5 s | A photographer searches the contact sheet | Start with a dry shutter sound and two muted notes. Leave space for the question. |
| 5–10 s | Select the location filter | Add a light pulse. Dip it before the click at 10 s. |
| 10–17.5 s | Thumbnails regroup | Let the click lead. Bring in bass after the first group lands. Avoid a hit on every thumbnail. |
| 17.5–25 s | Open the correct folder and find the blue shot | Thin the arrangement. Hold a gap under the spoken folder name. |
| 25–30 s | Product and next action | Resolve the opening notes. Leave room for decay before the final frame. |

For a material study, replace the plucks with brushed metal and short low pulses. For a founder demo, retain room tone and try music only at the exit. Keep the action cues fixed when changing the score.

## Reproduce the ACE Music V1 Flash example

This separate backend was used for the Photo Editor study below. Its commands and terms apply only to Flash.

Use a supplied cleared bed when it fits. If generating original music suits the brief, check the [official project](https://github.com/ACE-Music/ACE-Music-V1-Flash), [CLI options](https://github.com/ACE-Music/ACE-Music-V1-Flash/blob/main/skills/acemusic/references/cli.md) and local setup. The native CLI and model files are separate dependencies. The first run can start a persistent local service. The project estimates about 13 GB of disk for setup. Follow the matching platform guide, including MLX for Apple silicon. Do not silently install software, download weights or send a brief to a hosted service.

Check the [model terms](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE) for the actual weights and use before generation. Review commercial thresholds and service conditions in section 4, and output responsibility in section 6. The source code's Apache license covers a different artifact. Keep the chosen track, license revision, input permissions and unresolved clearance issues with the project. A hosted provider may have different terms.

With a configured local installation, check readiness and supported flags. Run in a new output directory. Use the installed version's help if options differ.

```sh
acemusic --version
acemusic ps --json
acemusic run --help
```

For the example above, omit lyrics, specify an instrumental, and request extra bars for trimming. Describe the arrangement in your own words. Avoid artist imitations and reference audio without permission.

```sh
acemusic run "Instrumental only, no voices. 96 BPM, 4/4. Two muted marimba notes, quiet brushed percussion, rounded bass entering gradually, sparse midrange for dialogue, clean resolving chord with a short tail." \
  --duration 40 --seed 7421 -o location-take1.flac --json > location-take1.json
ffprobe -v error -show_entries format=duration:stream=sample_rate,channels -of json location-take1.flac
```

Record the prompt, backend, model revision and seed. Keep the audio itself because reruns can differ. If the CLI or weights are unavailable, retain the cue sheet and prompt. Continue with the procedural score or cleared material. Never attribute a placeholder to the model.

## Audition two scores against one edit

For [Photo Editor](showcase.md), the Mac run used ACE Music V1 Flash CLI 0.1.1 with MLX on an M4 Max. Two 30-second stereo FLAC takes at 48 kHz covered a 20-second cut. Both prompts asked for instrumental music at 120 BPM.

- Seed 8423. Glass plucks, a low pulse and a rising synth figure. The first strong bass hit landed near 4.08 s. Trimming 1.48 s put it under the shutter at 2.60 s. This is the take in the example.
- Seed 2158. A repeated piano figure, muted wood percussion and a late string entrance. The sparser arrangement left more room for the voice. It changed the mood without changing the edit.

Listen to the same passage with speech, then with the voice muted. Choose the take whose accents land on the action. If the product makes sound, play that sound alone first. A drum editor needs an audible change in the beat. A photo editor can leave that space to the score.

## Fit and verify

1. Listen for vocals, timing drift, unplanned fills and accidental resemblance to an existing melody. Mark the actual downbeat and phrase ends. The duration and tempo requests are targets. If the take ends early, use a longer take or edit on matching phrases with short crossfades. Keep the planned picture length.
2. Place the best phrase under the reveal. Move decorative cuts to musical accents. Keep real responses at their actual times. Automate the music down ahead of speech or product sound and restore it after the consonant or decay. Do this in the editor even if the prompt requests a gap.
3. Check the mix on headphones, small speakers and in mono. Inspect the decoded export for clipping, truncated tails, sync and intelligibility. Compare with music muted. Remove it where the demonstration reads better without it.
