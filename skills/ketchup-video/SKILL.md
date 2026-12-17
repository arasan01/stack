---
name: ketchup-video
description: "Help the user return to this chat's task with text first and a short subtitled demonstration when seeing the change helps. Narrate Japanese clips unless asked for silence. Use for skill:ketchup-video."
---

# Ketchup video

Follow [skill:ketchup](../ketchup/SKILL.md) to recover the work and **send the text answer before producing media**. Someone who never presses play must know the goal, decisions, last confirmed state, blockers and next safe action or that no reply is needed. A previous ketchup answer is a clue, not a cutoff. Check for later corrections. Don't execute the underlying task.

If the host cannot deliver an interim message, return the text now and offer a separate render request. On that follow-up, render without asking again. If the user explicitly wants a single combined delivery, lead with the text and make the wait clear. Don't imply background work will continue after the turn.

## Decide what to show

Ask what the viewer will recognize by watching that they might miss in text. Show that, even if it happened before the latest detour. If the news is just a check result, a link or a request for permission and there's no useful visual, explain why text suffices and stop. Don't turn a report into narrated slides.

- For an interaction, follow one object through the action. For example, show a draft staying intact as rewritten text appears above it, rather than animating the check counts for the PR.
- For a regression or design choice, use the same input, crop and scale. Hold the difference long enough to compare. Label the versions and distinguish a rejected preview from what shipped.
- For a process, follow one example through the point where the outcome changes. Show only supported causal links. The [illustrative board](storyboard.svg) tracks which files were retried. Its data and styling are examples, not requirements.

Use existing captures, recordings, diffs or verified data. A labeled schematic can explain behavior, but never pass it off as a capture or recreate an unseen screen. Remove private details from copies. If the evidence can't support a safe demonstration, keep the text and name the gap.

## Make the change recognizable

Work in a fresh local directory outside the repo. Only media and its production files may be written. Leave sources untouched. Start on the actual subject and the problem, not a title. Keep a stable point of reference as the action unfolds. Let the result settle. Use a quiet still background by default. No theme, drifting decoration or prescribed transition is needed. For reduced motion, compare aligned stills.

Use short, readable burned-in subtitles in the user's language. Keep them clear of the evidence. Identify the subject, comparison, units and limits where they matter. Don't rely on color, sound or a fleeting label alone. For Japanese use [local narration](narration.md) unless asked for silence. Say what to notice and why it matters, timed to the change. Don't just read labels. For silent clips skip speech tools and omit the audio stream.

## Check two different outcomes

1. **Return to work.** Read the text without the clip. Can someone tell what they wanted, what is still open and what to do without replaying anything? Fix any omission in text. If the work changed during rendering, update the text and correct or discard obsolete footage.
2. **Understand the demonstration.** Inspect the source, the turning point and the result at chat width. For an ambiguous comparison, try the key frames on a fresh reader without the chat when possible. Ask what changed and what is still unproven. Fix misleading comparisons before encoding. A separate storyboard isn't required for an existing clear capture.

Render a playable MP4. Decode it and check each meaningful change, subtitle and ending at chat size. Allow time to read and inspect the evidence after motion stops. Exclude fades from reading time. Check that speech fits the matching action and doesn't cut off. Verify silence when requested. Don't deliver a partial, stale or misleading file. If rendering or speech fails, report what failed and retain the actionable text. Offer a verified silent version if available.

Embed the verified clip or link it directly if playback isn't supported. Keep the current text answer above it, including any changed decision, safety condition and ready-to-send next step. Stop there.
