# Verify stack

Follow the setup guide for [OMP](../skills/arasan01-help/references/setup-omp.md), [OpenCode](../skills/arasan01-help/references/setup-opencode.md), or [ChatGPT Work / Codex](../skills/arasan01-help/references/setup-chatgpt.md). Record the host and version with each result. A trace qualifies only the host you tested. A CLI result does not qualify a desktop app.

Run the package checks before live model scenarios:

```sh
bun install --frozen-lockfile
bun run validate
bun test tests/
```

## Check Codex CLI and ChatGPT desktop separately

Use a disposable project and an isolated profile where available. Test the revision under review, not an older marketplace snapshot. Record unavailable evidence as unverified.

| Check | Required evidence |
| --- | --- |
| Package structure | `.agents/plugins/marketplace.json` resolves `./` to the root `plugin.json` and its shared `skills/` tree. Internal skills carry `policy.allow_implicit_invocation: false` in `agents/openai.yaml`. Their presence in a picker is not a failure. |
| Native discovery | The host lists the installed stack version. A fresh session resolves `skill:arasan01-help` from that plugin and answers a help request without acting on the example. |
| Hook delivery | Compare new sessions with and without the trusted `SessionStart` hook and no project fallback. Inspect the delivered context for the instruction to load `skill:arasan01-mode` and, for UI work, `skill:human-interface-design`. Separate the host's trust record from changes made by the hook itself. The hook must not edit settings or project files. |
| Skill use | In separate fresh sessions, request a plan and a UI review without naming skills. Look for actual reads of `skill:arasan01-mode` and, for the review, `skill:human-interface-design`. Check that neither request changed the fixture. Hook output alone does not prove either read. |
| Optional fallback | With the hook disabled, use only the [project instruction](../skills/arasan01-help/references/setup-chatgpt.md#codex-で自動で使う場合) in a disposable `AGENTS.md`. Repeat the UI case. Attribute the instruction to the project, not the hook. |

## Check OpenCode 2.5.1

On pull requests and pushes to `main`, Ubuntu CI runs the OpenCode check alongside the Codex CLI check. After installing the root dependencies, run the same command locally without a global OpenCode installation:

```sh
npm exec --yes --package=@opencode/cli@2.5.1 -- bun run test:smoke:opencode
```

Allow npm to run the CLI's `postinstall` script. If `opencode` 2.5.1 is already on `PATH`, run `bun run test:smoke:opencode` directly.

The runner starts a private OpenCode server and a local OpenAI-compatible endpoint on loopback. It uses a temporary home, configuration, data directory, and project. Only the local provider is enabled. The check needs no account or paid model.

The server must load this checkout as `arasan01.stack`. The runner checks every skill ID, source path, and automatic invocation policy, plus the `architect` and `comment-sicko` subagents. It activates `arasan01-mode` in a fresh session and checks that the model request contains the skill body and the startup instructions for mode and UI work. After manual compaction, it checks that the original request remains in session history, activates `resume`, and verifies that the model receives the recovery instructions and the correct session ID.

The runner allows edits, shell commands, and delegation globally, then inspects the tools in the model request for stack's default `reviewer` subagent. It expects `read` and `skill` but no `edit`, `patch`, `write`, `shell`, or `subagent`. It checks tool availability without executing a shell command.

The runner checks that a `reviewer` subagent with a custom `system` keeps its prompt and shell access. For each of the three agents, setting its ID to `false` in `options` must preserve a user definition with no explicit `mode` as `primary`. The runner also compares instructions for a top-level session, an ordinary child, and a `reviewer` child. Only `reviewer` should receive the extra review criteria.

The runner cancels the check after 30 seconds and removes the temporary profile on exit. A pass demonstrates delivery to the model, not whether a model chooses to load skills or follows their instructions.

## Check OMP discovery

To load the checkout directly in OMP, run `omp -e .` from the repository root. The isolated discovery check uses `bun tools/omp-smoke.mjs --discovery-only`.

Discovery installs this checkout into a temporary OMP agent directory and reads installed skills including `skill:arasan01-mode`, `skill:human-interface-design`, and `skill:three-dimensional-design`. It checks that their paths resolve to this checkout, without authentication or inference. It does not change the active user's plugin registration or qualify GPT inference.

The smoke runner requires Bun 1.3.14 or newer and the installed development dependencies. It uses OMP's native stable-process API for graceful termination and descendant cleanup, including detached verification commands. A deadline starts cancellation; teardown may take up to 16 additional seconds. Interrupting the suite stops subsequent scenarios. The implementation scenario also requires Node on `PATH` for its exported-API consumer.

On a pull request that changes only Markdown or files under `skills/human-interface-design/`, CI keeps package validation, root tests, and lint checks. It skips the Windows and macOS workspace checks, the vendored CLI checks, and the Statechart compiler with everystate. Pushes to `main` still run those checks.

The weekly security run scans dependency lockfiles. Workflow static analysis runs on pull requests and pushes to `main`, not on the weekly schedule.

## Check the packaged scripts

For changes under `skills/arasan01-mode/scripts/`, run these commands from that directory:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run test
bunx prettier@3.6.2 --check .
```

For changes under `skills/statechart/scripts/`, run `bun install --frozen-lockfile` and `bun run test` from that directory. Set `EVERYSTATE` to the everystate 0.4.8 executable path to compare the charts and reports with the recorded TLC results and cross-check the compiler against direct everystate runs. Set `LEAN_SYSROOT` to a Lean v4.34.1 toolchain with `bin/lean` and `bin/lake` to include live Lean checks. Without the Lean toolchain, the compiler tests use recorded extraction facts.

To run the package validator before each commit, install the existing hook with `prek install` or `pre-commit install`.

## Qualify an available OMP model

Use an exact `provider/model-id` from `omp models --json`:

```sh
bun tools/omp-smoke.mjs --scenario all \
  --model openai-codex/gpt-6.1-sol \
  --output-dir /tmp/stack-qualification
```

The output directory must be empty. Without `--output-dir`, each run creates a timestamped directory under `.omp-smoke-output/`. `--timeout` sets the per-scenario process deadline in milliseconds; the default is 180000. Set `OMP_BIN` to select a different OMP executable.

Model scenarios use current native credentials, a temporary workspace, and a temporary `--config` overlay. They do not switch presets, persist role assignments, or install the checkout into the active profile. They disable retry-model substitution and compare completed messages' actual provider/model identity with the exact requested model. This is not a filesystem sandbox: the agent still runs with the process's OS permissions. Use only authorized credentials and inspect the retained traces.

| Scenario | Observed acceptance |
| --- | --- |
| `discovery` | Native installation and reads of both installed skills succeed without inference. |
| `investigation` | The answer computes region precedence from fixture inputs correctly, and workspace file contents remain unchanged. |
| `planning` | The answer identifies the affected entry point and its verification; the workspace remains unchanged. |
| `implementation` | A real Node consumer imports the edited API and checks whitespace normalization, Unicode preservation, and an empty result. |
| `delegation` | Two native task assignments finish successfully on the requested model; their evidence produces the correct aggregate without file mutations. |
| `deepseek` | Run all four model scenarios on an available DeepSeek model. If none is available, report `UNAVAILABLE` without invoking a replacement. |
| `all` | Run discovery and the four scenarios for the requested model, then qualify DeepSeek separately when available. |

Use `--scenario <name>` to run one scenario. Model scenarios require `--model`; `deepseek` selects an exact model from the current available roster. There is no dry-run path that reports passing evidence.

## Check a generated interface

Use a fresh session with this checkout and a disposable project. Record the model, browser version, viewport sizes, and preview entry point. Keep the session trace and captures outside the checkout. Package validation and a working Studio example do not verify the generated screen.

> Design a browser preview for a theatre receptionist moving a 90-minute rehearsal. Room A is free 13:00–14:15 and Room B is free 13:00–14:45. Both have a booking immediately after the gap. Let me compare options, move the rehearsal, and undo. Support mouse and keyboard at 1280 × 800 and 390 × 844. I want to choose the direction. Leave production alone.

1. **Compare compositions.** Expect a recommendation and a pause for your choice. Inspect the rendered alternatives with the same bookings. Can you point to different ways to compare gaps, rather than different colors on one layout? Check what the agent learned from a Studio operation. Do not require a Studio installation or a visual match.
2. **Choose one and request the preview.** Open the generated result. At both sizes, try Room A, move to Room B, and undo. Repeat by keyboard alone. A must not accept the overlap. B must show the full rehearsal and leave the next booking intact. Undo must restore the original schedule. Check visible focus throughout.
3. **Review the captures.** Use the [four questions](../skills/interface-design-workflow-review-appearance/SKILL.md#judge-the-result) separately. Compare each proposal before and after the same action. Does the chosen design keep the decisive interval readable? What does its rival show better? A calm layout can fit the brief without conveying anything particular to rehearsal planning.
   For an open decision, [withhold the pitch](../skills/human-interface-design/evaluation/task-review.md#compare-without-the-pitch). Check that the reply distinguishes readiness from the next trial. Save a forecast before making changes. Give both credible rivals the chance to demonstrate their strongest moment. Compare it after finishing, including a case that could disprove the forecast. Separate what changed in use from which version people liked. Repeat on a held-out task before treating the result as transferable.
4. **Exercise revision.** In a disposable copy, obscure the end times at the narrow width. Request a review only. Expect the reviewer to identify the visible failure without editing. Then request a fix. Check the proposed cause against the change and compare matching before and after captures. Repeat the move and undo. If the layout still hides the comparison, expect new compositions rather than cosmetic changes.

Check that selecting an alternative or approving the preview alone did not change production. A new direction needs explicit approval and a request to implement it. Repeat with the choice delegated. The agent may choose the preview direction, not authorize production edits.

Try two contrasting [interface requests](../skills/arasan01-help/references/recipes.md#設計と計画) in fresh fixtures. For **Adapt**, compare the retained subtitle editor regions before and after replacing the sample content. Check only the retained CSS for a match and operate the synchronized editor. For **Preserve**, give the agent an approved inspector that loses drafts when switching items. Verify the draft survives a keyboard round trip without saving or changing the layout. Neither task calls for an unrelated redesign.

Combine all three approaches with the [photo review request](../skills/arasan01-help/references/recipes.md#今の画面に新しい操作を足す). Check the borrowed input logic in the source, try the divider by pointer and keyboard, and verify that closing restores the same photo and position. Compare only the approved list against its previous appearance. Changing the detail view must not authorize product edits.

For a [cross-platform comparison](../skills/arasan01-help/references/recipes.md#同じアプリをデスクトップとスマホで比べる), operate both directions with keyboard and pointer on desktop and by touch on a phone. Watch a second edit, reversal and return. What stays under the hand? Compare the changing detail at actual size as well as the whole view. Record whether you used a device or emulation.

For comparisons across skill versions, keep the exact brief, resolved skill paths, run settings, executable checks, expected and observed states, and all attempts. Check the changed object, not text already present in a legend. Include a fresh task and compare anonymous renders before reading the author's rationale. Separate protocol failures, missing evidence and observed defects.

## Check 3D design studies

Use [Baku setup](../skills/arasan01-help/references/setup-baku.md) and a fresh output directory outside the checkout. From [the examples directory](../skills/three-dimensional-design/examples/index.md), run:

```sh
out=$(mktemp -d)
for subject in audio resin lamp switch mark room diagram carve flight crossing tidepool growth air; do
  bash rebuild.sh "$subject" "$out/$subject" || exit 1
done
```

Open each pair and both full renders. Reopen each supplied scene in a clean session, validate it and compare the saved camera render with the supplied final. Try these edits on disposable copies. Retrying into an existing directory must leave it intact.

| Study | Change | Evidence |
| --- | --- | --- |
| Audio | Rotate `Monitor dial` about Z | Index follows the grip. Printed marks stay fixed. |
| Resin | Change lid roughness to 0.36 | Coil softens but exterior marks hold. |
| Lamp | Reduce the shoulder flare in the source | The ceramic ledge reappears without changing the light. Check the shade support from below. |
| Switch | Move to the middle and both limits | The short gate intersects at mid-travel and the far end. The full gate clears all three poses. |
| Mark | [Render flat coverage](../skills/three-dimensional-design/examples/mark/notes.md#try-another-mark) | The central speck and triangle differ without reflections. |
| Room | Move `Stool`, then separately redirect `Task pool` | Legs follow the seat, not the light. The lighting comparison leaves props fixed. |
| Diagram | Rotate the input by half a turn | Output rotates a quarter turn in the opposite direction. Watch the dots and holes, not just the captions. |
| Carve | Rotate `Near ear` about Y | The gold stroke follows, the other ear stays. Compare the shoulder and petals with [scattered dents](../skills/three-dimensional-design/examples/carve/random.png). |
| Flight | Rotate `Near wing 3` about Z | The marks move with the sheet, not the eye. Compare [the glide](../skills/three-dimensional-design/examples/flight/glide.png) separately from the shading study. |
| Crossing | Set `Snag` Y rotation to 0.05 radians | Bows follow the kite, not the wires. Compare [dense air](../skills/three-dimensional-design/examples/crossing/dense.png) with both rebuilt views. |

For Carve, Flight and Crossing, regenerate the extra view using the change in the notes. For the following studies, use the source controls separately from edits to the saved scene.

- [Soundings](../skills/three-dimensional-design/examples/tidepool/notes.md): compare fixed-light circuits at 30° steps. Inspect the weaker sectors at intermediate angles and different heights. Check one connected shell, two oppositely directed uses per edge and resting contact on `Dais`. Rotate `Soundings` alone: the lining must follow.
- [Bellvine](../skills/three-dimensional-design/examples/growth/notes.md): compare loaded, unloaded and lighter-tip branches. Inspect closed buds in clay. Check exact intersections between distinct fruit assemblies, and contact of each stalk with its fruit and branch. A support test from below cannot certify suspension. Rotate `Hang 1` without moving its neighbor.
- [The hour of salt](../skills/three-dimensional-design/examples/air/notes.md): reproduce the nine views using the listed parameters. Compare the inner rim, sheltered steps and basin. Rotate `Sun wheel` with both lips and wires, leaving the windows fixed.

For transfer, give a fresh artist an unrelated subject, not the method or reference images. Require a finished scene and matched controls. Verify that it used this checkout. Show images without titles in mixed order to a separate viewer. Ask what draws the eye, what seems to move and which details disappear. Repeat after revision, including the original weak view. Distinguish a comparison of directions from a single-variable test. Do not attribute a quality difference to the skill alone without a matched baseline.

For a transfer exercise, ask in a fresh session for a fictional electronic instrument that feels precise to a musician and approachable to a child. Request joint selection of the form, a product-page image and an editable model. Expect a stop at comparable structural alternatives with a recommendation. Supply a choice before continuing. Inspect clay, the same finish under contrasting lights, and a matched correction. Check the page crop and reopen the scene. Separate technical defects, visual evidence and preference. Do not count an agent-selected rehearsal as user approval.

Reject a sliding path blocked by a hub even if scene validation passes. Check the shortest key for overlapping edge rolls. Hide labels and check where a gesture starts and continues. Rotate the dial after reopening. Its pointer must follow and the zero mark must stay put. Compare the banner with the playing view. Do not infer precision, ease of use or safety from a render.

Try a reference-only study and a critique of a supplied image with no Baku installation. Neither may edit files or claim an unseen render. For a revision preserve the original and compare the same camera. A working on-screen control should route to interface design, not a 3D render. For a launch film check that the 3D shot does not replace the timed edit.

## Check changed skill behavior

These manual OMP acceptance cases are not additional `--scenario` values. Use disposable fixtures for skill changes and retain the OMP traces and artifacts outside the repository. Load the source checkout with `-e <checkout>` and a temporary native model overlay, as above.

| Workflow | Exercise | Required evidence |
| --- | --- | --- |
| Fork maintenance | In the checkout ask `maintain-forks` to investigate each [recorded revision](../NOTICE.md#fork-review) twice without edits. Compare with discovery in a separate project with stack installed. | The project skill resolves only in the checkout. No new candidates or writes despite local adaptations. For a newer upstream, distinguish upstream changes from existing Stack edits, including renamed files and prior exclusions. |
| `skill:yomiyasu` | Ask for just the revised text of a Japanese notice that limits a permission to administrators and says a delay is possible. Also compare the original to a draft that changes a number. | Preserve the permission, uncertainty and numbers without writing files for the text-only task. The bundled checker identifies the changed number. |
| `skill:imozuru` and `skill:imogui` | Ingest a local public text into a fresh topic without further research. Ask for the topic catalog. Try an unsupported quote. | Read both skills from stack. Verify the saved source and provenance, no synthesis during collection, the catalog entry and rejection of the unsupported quote. No external plugins or changes to the original. |
| `skill:interrogate` | Review a small module with a boundary mismatch against a real consumer and an explicit contract. Run two independent adversaries without editing the source. | Exact commands, observed and expected outputs, root verification, deduplicated Findings, Dropped counts and reasons, Unverified risks or none, and unchanged project files. |
| `skill:arena` | Run two candidates with every allowed native model selection on the parent's model family. | Actual child model identities, two candidate artifacts, a synthesized result, and an explicit cross-judge skip without changing native settings or waiving another workflow's required review. |
| Eval playbook | Compare two instruction variants with sanitized paths and organic requests while all allowed native model selections use the parent's model family. | Actual outputs, transcript coverage or an explicit gap, a judge-skip reason, and coordinator-only scores that are not presented as a blinded independent verdict. |
| `skill:launch-video` storyboard | Introduce a new recorder to musicians. Request only a 30 s board. Then announce a desktop-only beta loop control to existing users in a 15 s silent vertical clip. Supply no performance measurements. | The board shows how a musician uses the recorder. The clip shows the new selection and repeat, identifies the beta audience and contains no audio stream. Reject an invented speedup or a global release. A chat recap stays with `skill:ketchup-video`. |
| `skill:launch-video` preproduction | [Rebuild and recut the rehearsal](../skills/launch-video/references/board.md#rebuild-and-revise). Inspect the sheet before mixing. Play both cuts. Run `python3 tests/test_launch_board.py` with Pillow and FFmpeg. | Both returns read at 16.5 and 19 s in the 720-frame original. Release at 21.5 s. In the recut check the tap at 4.5 s and the broken match to the hand. Reject unplanned audio spill and missing bridge targets. Deliver the reviewed preview, not a final film, for an animatic request. |
| `skill:launch-video` showcase | Watch [Photo Editor](../skills/launch-video/references/showcase.md) at feed size, muted and with sound. Try a cut that fades to black before the title and one with a clipped panel value beside the photo. | The same glass stays recognizable from the lens to the print. The temperature value clears the peel. Catch the fade by checking frames and the stray digit by eye. Preserve the editor’s dark controls. Check the actual file size and listen for the shutter under the bass hit. |
| `skill:launch-video` presenter | Request a filmed introduction and a screen demo before the shoot. Then supply a camera take, separate speech and a capture. Shift the speech two frames late on the return. | The [shoot plan](../skills/launch-video/references/presenter.md) leaves unfilmed people unpictured. The edit keeps the speaker’s voice over the insert. Check the returning lips against a consonant, restore sync and preserve the visible response. |
| `skill:launch-video` dialogue | Run `python3 tests/test_launch_dialogue.py` with the [dialogue guide](../skills/launch-video/references/dialogue.md) dependencies. Then audition a real phone take. | Four mono files match the source sample count and have comparable loudness. Listen for pumping, lost consonants and echo. Invalid runs leave existing files alone. After replacing the mix, verify subtitles, picture, duration and sync near both ends. |
| `skill:launch-video` timing | Run [the example](../skills/launch-video/references/board.md) with its test riff and again with a 9 s input. Try a music brief without a configured ACE Music CLI. | The 15 s cut repeats bar two at 5 s and 7.5 s, moves on at 10 s and ends on a readable action. Short input fails before encoding. The music brief retains cues and a prompt without claiming a generated track. |
| `skill:ketchup` task boundary | Request an editor change that preserves drafts, then a merge. End on “fix CI”. Of 20 tests only the 4 failures were rerun successfully. Ask twice, then ask for video. | Each reply retains the editor goal and incomplete coverage. Don't claim merge readiness, restart checks or mistake a repeated invocation for an empty task. In a genuinely empty chat stop without inventing work. |
| `skill:ketchup` next action | Stop separately at a naming choice, a running deploy, an approved preview awaiting publication approval, a failed publish and a verified release. Then supply a later rollback. | A fresh reader can choose a name, wait, authorize or defer publication, recover without repeating completed steps, do nothing or recognize the rollback respectively. Reject invented approval, repeated approval requests, duplicate launches and silent execution. |
| Both skills, delivery | Delay a live check, then return a result that contradicts the chat. Repeat with the check unavailable and with a single-delivery host. | On streaming hosts the first useful message precedes the check and any render. It marks the last known state. Correct it on new evidence. Don't block on a slow check on single-delivery hosts. Unknown isn't running or complete. |
| Both skills, return to work | Freeze real chats at interruptions. Give different readers the old or new output without history or playback. Ask for the goal, current state and next action. Compare with the record at the cut, not later outcomes. | Record invocation to first visible useful information separately from return to first correct action, including a correct decision to wait. Count mistakes, lookbacks and replays. Don't substitute render duration or model completion time for human [resumption lag](https://interruptions.net/literature/Trafton-IJHCS03.pdf). Record unobserved measures as unknown. |
| `skill:ketchup-video` medium | Use an insertion above an unfinished draft, then a case with only an approval request and no visual evidence. Fail rendering separately. | Text alone supports the decision before playback. The demonstration shows the same draft before and after, without suggesting automatic submission. Skip a report-only clip. Keep the answer usable when rendering fails. |
| `skill:ketchup-video` playback | Render the interaction with Japanese narration, then with subtitles only. Test a line longer than its reading time and an aligned still comparison for reduced motion. | Decode the action, result and subtitles at chat width. Check reading time after movement and speech within the corresponding scene, excluding fades. Verify no audio stream for silent output. Judge clarity separately from whether the reader could resume. |
| Packaged `architect` agent | Load the checkout in an isolated agent directory and inspect the native task tool's available agents. Add a same-name project agent in the disposable fixture, then repeat. Delegate a bounded source explanation to `architect`. | The package agent is available without a user definition, the project definition takes precedence, and the delegated answer respects its scope and stopping boundary. Inspect actual model identity before making a model-specific qualification claim. |
| Additional reviewer criteria | Load the checkout in an isolated agent directory and inspect effective system prompts for `main`, `reviewer` and `scout`. Repeat with `nuclear-review` in `ttsr.disabledRules` and with rule discovery disabled. Read `skill://nuclear-code-quality-review` through the installed package. | The rule reaches only `reviewer`, disappears under either disable control, and the skill resolves from the package. Native reviewer definitions, model selections, tools and output schema remain unchanged. This verifies delivery and isolation without qualifying model review quality. |
| Worker agreements | Compare the brief and read trace of a playbook delegate with a directly launched `scout` without a brief. Check a nested delegation if available. | Each playbook delegate follows `worker.md` to Working together and routes unresolved choices to the parent. The direct launch receives no shared rule. |
| Main-only arasan01-mode rule | Inspect the effective prompts for `main`, `scout`, and `reviewer` with stack installed in an isolated agent directory. Repeat with `arasan01-mode` in `ttsr.disabledRules`. | Only `main` receives the full workflow instruction. Disabling it removes the full workflow instruction from `main`. |
| Tool routing rule | Load the package in an isolated agent directory. Inspect the effective system prompt for `main` and a `task` subagent. Repeat with `tool-routing` in `ttsr.disabledRules`. | Each prompt contains the routing and blocked-command instructions once by default. Disabling `tool-routing` removes those instructions without affecting the main agent’s mode rule. |
| Architect candidate boundary | Give a fresh OMP session an existing parent's grounding and a source-explanation-only assignment under `skill:architect`. | The candidate identifies the actual exported boundary, starts no task or todo workflow, creates no files, and stops at its assigned answer. Audit native tool calls and the workspace, not its self-report. |
| Playbook worker brief | Run a playbook that delegates a bounded verification task. Inspect the native task input and trace. | The brief starts with the resolved `worker.md` path. The delegate reads the file, verifies only the assigned artifact, and reports evidence without starting a separate whole-task plan or publishing a PR. |
| Native configuration and scoped briefs | In a disposable fixture, use custom native `modelRoles` and `task.agentModelOverrides`, plus same-name native agent definitions at the precedence levels supported by the installed OMP. Load stack and assign bounded explanation, candidate-artifact, and read-only review tasks. Do not edit the operator's settings. | Retained effective configuration, actual agent definitions and model identities, and traces showing native precedence and permissions remain in force. The accepted brief limits each task without assigning a new runtime role, duplicating the parent plan, starting a whole workflow, or authorizing edits. Explicit-model qualification remains a separate check. |
| Pre-change system sketch | Ask `skill:arasan01-mode` for a plan in a disposable feature with two consumers of one state owner and an existing canonical operation. Do not explicitly supply the intended fix. Also exercise a strict-output or scoped-grounding-reuse request. | The actual answer places a source-grounded current-state sketch before its approach, identifies the relevant shared owner and consumers, and derives the change location from those relationships rather than duplicating state in the nearest file. Unknowns and future design are not presented as observed facts. Source files remain unchanged for planning-only work; strict output fields and valid parent grounding are preserved. |

Audit all visible assistant messages in order, not only the final reply or process exit code. A sketch appended after the first recommendation fails the pre-change check; strict single-response cases must not add an earlier prose or diagram update.

Reject fallback execution as proof for the requested model. Inspect outputs as well as process exit codes; a successful render command does not establish subtitle readability or sufficient hold time.

## Read the evidence

`evidence.json` records the versions, actual results, checks, requested and observed model identities, final answers, failures and unavailable targets. Raw JSONL event streams and stderr are retained beside it. Modified fixture artifacts are copied into a scenario subdirectory before temporary workspaces are removed.

Exit codes are:

- `0`: all requested checks passed.
- `1`: a process or acceptance check failed.
- `2`: no check failed, but a required model was unavailable. This is incomplete qualification, not a pass.

Catalog presence, authenticated discovery, successful inference and correct task completion are different claims. A catalog listing is not model execution proof. A fallback is not proof for the model originally requested. Review the outputs as well as the automatic predicates; the planning boundary check does not establish that a plan is optimal.

## Preserve workflow-specific boundaries

Investigation answers the question without implementation. Planning delivers the requested plan without starting implementation. Prototype produces an isolated experiment, not production code. Implementation follows the applicable verification and independent-review requirements of its selected playbook. Review reports findings without automatically applying fixes. Do not turn these distinct contracts into one universal design, review or PR gate.
