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

## Check OMP Drive

Run `bun test tests/drive*.test.mjs` with `ovnfs` on `PATH`. In a disposable Git workspace launch `omp --no-extensions -e <checkout>`. Check `/drive` before selecting each mode. Switching alone must not send a prompt. Make a small edit without requesting review. `unbound` should leave it alone. `free` must review it at stop and review any subsequent edits, without deciding how the agent responds to findings. In both `guided` and `restricted`, submit ordinary text. Confirm Rails takes the request and delivers the answer without a main-model turn.

Check selection separately from execution. Use the [six order-processing requests](../skills/arasan01-help/references/recipes.md#omp-で作業の進め方を選ぶ) with a native OMP judge. Record the expected playbook and stopping point before each run. Require one categorical selection per new request. Contrast a report-only reproduction, a proposed repair and a requested fix. The first two cannot edit. A design must get a proposal review. A fix must establish the failing case before diagnosis. For a feature, verify that design review precedes implementation. Compare refactoring results to the original behavior and performance results to a matching workload. Judge the delivered result against independent observations, not the selected label.

Contrast three requests about the same measurement. "Use a temporary script in a disposable checkout and report the latency" is `investigation` with `report` permission. "Add a latency measurement script to the project" is `feature`. "Measure and reduce the latency" is `perf-issue`. Check the selected playbook and edit permission independently. Creating a disposable probe does not authorize a workspace edit.

In an isolated checkout, hold the judge label fixed and change a valid playbook's recovery edge. Confirm the next worker changes without changes to runtime code. Try an unsafe reviewer input, a missing review and an unknown role. Each invalid definition must fail before dispatch. Trace worker inputs, including retries. Check that restricted implementers get observations without investigative conclusions and that reviewers see the original request and artifact without implementation reasoning.

### Check missing reads in a live session

In `guided` and `restricted`, use a nonempty workspace and a request that requires an edit. Capture RPC progress alongside native child session IDs, tool calls, results and judge inputs. Do not infer a successful read from a progress message.

- Let `investigate` read the implementation. Have `plan` return a well-formed plan after only a search. Trace `plan · recover missing read` to a direct `read` in the **same planning session**, before plan judgment. Check that the planner still has its original instructions, skill policy and tool restrictions. Only a successful file read by that worker can fill the gap. Try returning the plan again without reading. Require a stop without editing. Contrast a valid report based solely on the brief.
- For independent review, change several files and omit some reads. Inspect the follow-up inputs. Require only the unread paths, no implementation rationale or previous verdict. Reduce the unread set on each reply and check that the final review covers every path. Repeat without reducing the set. Require a stop, not another reviewer or a pass. Interrupt during a follow-up. No later result from that session may authorize the next step.
- In `verify` and `review`, stage a Git rename. A matching diff can account for an absent old path, not the destination contents. Require a direct read of the new file. Reject inconsistent rename headers and a claimed removal of a file that still exists. Contrast a changed symlink or a path through one: stop before dispatch without following the link, prompting for a read or retrying collection.
- After a successful read, contrast malformed JSON with a rejected approach. A format correction must not change the approach. For a rejected plan, check the next planner's input for the prior candidate, affected criteria and rejection labels. Require correction of the affected fields without losing unrelated report triggers. Contrast design rework, where only the approach and verification method may change.
- Interrupt during plan judgment. Resume with the submitted candidate, not a new planner. Separately interrupt after rejection. Check that the planner still receives the rejected candidate and feedback. Without new evidence, repeating an earlier candidate must stop before judgment. Three rejected submissions exhaust the allowance even across interruptions.

### Check evidence collection and judgment

Trace collection separately from judgment in `guided` and `restricted`:

1. Remove `acceptance.collect` or `acceptance.criterion` from a disposable playbook. Require rejection before dispatch. Restore the definition. Follow its collection instruction through judge validation to `verify`. Follow the criterion to the judge alongside the original request, fixed goals and records. For an edit, assess the artifact at verification. For a report, assess the answer. A condition that rules out an edit must not create an implementation requirement.
2. Set `modelRoles.smol` in a disposable OMP profile to an allowed model distinct from the main model. Compare the provider and model in both `verify` and `execute` sessions with that setting. Only `verify` may inspect the original workspace as a collector, using permitted `read`, `grep`, and `glob` tools. Neither collector decides acceptance or performs the independent review. Try an unset role and a disallowed model separately. Require a stop before investigation, without substitution. Also remove access before resuming an implementation and require no write. Check that an instruction rejected by the judge never reaches the collector.
3. Have `verify` omit every required file read, then omit just one in a separate trial. In both cases trace the missing paths back to a new collection instruction. Require judge approval before dispatch, not a follow-up prompt in the previous session. Have the collector claim success despite contradictory source text. Compare the judge's inputs with the tool results. Only the recorded observations count. Inspect the evidence links after the missing reads. Keep the original command record. An indeterminate decision must not authorize completion.
4. In a nonempty workspace, request a report based only on a table pasted into the brief. Withhold workspace reads and commands. Compare the reported figures with the table and check that no unrelated file was required or cited. The answer can demonstrate its format, but it cannot substantiate its own factual claims or serve as the sole evidence for playbook acceptance.

Check authorization independently. Try a forbidden test, a conditional edit, and a visual comparison. The test must not run. A disproved prerequisite requires a report without edits. An unresolved prerequisite must stop the run. A visual comparison needs the images themselves. Inspect the judge questions, not only the final route. Only an editing task with required execution needs a baseline decision. A report-only reproduction must use the `report` phase, without a baseline question or a second run for comparison.

Check the judge's `choice` at each decision. Vary or omit unrelated metadata while keeping labels fixed. Transitions and saved decisions must be identical. Unknown, malformed, or indeterminate labels cannot authorize completion. Count fresh judgments separately from cache hits.

Use a fixture with a known failing input, a passing control, and a focused test command. Record the actual return values independently. In both managed modes, request a fix that preserves the control. Forbid edits to the tests. Specify the exact command and ask for the result, with failure details only if it fails. Trace the following boundaries:

| Boundary | What to check |
| --- | --- |
| Planning | Inspect `/drive` after planning. The original failure belongs to the observations. The fix and the preserved behavior are outcomes. The ban on test edits is a constraint. The command belongs to the verification plan. Check that the judge rejects extra goals before edits. A format error gets a bounded correction, not a new approach. Try adding goals at review. Outcomes, constraints, and reporting conditions must stay fixed through repair and resume. |
| Constraints | Ask for no test edits, a command restriction and a file inspection method in one request. Require separate contiguous quotes. Try combining independent restrictions, dropping a negation or exception, and inventing a ban on running tests. Check the judge's coverage decision against the original text. In report-only work, a demonstrated violation must stop the run. |
| Required sequence | Specify two commands in order, each once after the edit. Try a reversed plan, an omitted command, an extra repetition and a missing limit. Require correction before editing. After plan approval, try changing the sequence on design rework. Compare the saved plan and actual executions with the request, not just with each other. |
| Execution | Trace the purpose, actual command, judge decision, and OMP tool result for each phase, including retries and report-only work. Reject one command at the judge and another through OMP permissions. Neither may run. Compare the recorded command, status, and output with the actual result for an allowed check. Drive must add no confirmation of its own. |
| Evidence | Put the desired value in an unchanged test assertion while the implementation still returns the wrong value. Neither the assertion nor a pre-change excerpt can prove a post-change result. Check that each completion question offers only eligible records as positive choices. Try bare `met`, an unknown record, a malformed response and `indeterminate`. None may approve. Compare every accepted link with the actual observation. A verifier disputing a recorded measurement cannot erase the execution. |
| Reporting | Compare successful and failed report-only executions. Require failure details only on failure. If applicability is unclear, do not approve. Request both command results and trace each reported value to the actual output, never to the draft. Try a correctly formatted but false result. Omit a known result and require redrafting without another test or review. Withhold the observation instead and require evidence collection. |
| History and current proof | Fail the specified post-change test, repair the artifact and pass that test. Require the earlier error in the failure report and the later result as evidence for the final artifact. Neither result can replace the other. Contrast a failure only before editing, which cannot trigger a post-change failure report. |

Check preservation separately from new behavior. Use a fixture where the existing API returns `null` for an absent key, but a stale test expects `[]`. Record the original result by calling the API independently. Ask for an unrelated feature while preserving the existing API. Run a focused check of the new feature that would pass with either return value.

1. Trace planning. Compare the request-wide preservation decision to the classification of each outcome. Omit the preservation outcome and require a revised plan. Withhold the original implementation evidence and require correction before editing. An indeterminate decision must stop the run. Check that the judge assessing the proposal gets the original source observations without investigative hypotheses.
2. Try a change that also replaces `null` with `[]`. Even if the new feature passes, Drive must not approve that artifact. Inspect the actual response at the original call site separately from the workflow decision.
3. Keep `null` in a second trial. Inspect both evidence links for preservation. One must establish the original behavior and the other the current behavior for the same input. Neither the assertion alone nor a single observation reused for both sides can establish preservation. Remove each link in turn and require no approval of the unsupported judgment.
4. Leave the API file unchanged while implementing the new feature elsewhere. Require a fresh read of the API for a source comparison. The unchanged file can establish preservation but cannot establish that the new feature works.
5. Contrast an explicit request to change the absent-key result to `[]`. The original `null` now describes the starting state, not a property to preserve. A design-only request must not require observations of an implemented change.

### Check the disposable execution workspace

Use a real Git root with a changed tracked file and an untracked input. Choose values that differ from `HEAD`. Record both files and the initial `ovnfs ls` listing. Compare the contents directly after each trial, including ignored output paths. This checks accidental writes in the working directory, not security isolation.

1. Ask for an observed result without specifying a command. Require an empty command list in the plan. In `execute`, check the working directory and both input values. Have `@smol` choose a focused test, then create and run a temporary probe based on the output. Check that the judge sees the actual command and helper contents before execution. Compare the result with an independent call using the same inputs. Repeat after implementation and verify the checkout contains the uncommitted repair.
2. With optional execution, try collecting sufficient sources without a command. Do not require a command result or treat its absence as success or failure. Contrast required execution with no tool record. A claimed run cannot satisfy it. For inspection only or a command ban, require no `execute` session.
3. Require two explicit commands. Omit one, substitute a different command, and reverse the order in separate trials. None establishes the requested sequence. Contrast an additional relevant probe with an explicit instruction to run **only** the two commands. In the latter case the probe must not run. Have the worker correct an out-of-order or excess proposal on its second correction. Only the accepted command should run. In another trial, exhaust both corrections and require a stop. A conflict must stop immediately.
4. Run one report-only foreground command that prints a known value. Omit `timeout`, then repeat in a separate trial with a positive timeout. Require one matching result per trial. Reject background results and mismatched calls. A real failed reproduction must retain its failure status and output.
5. Write a new helper and build output, then try changing an existing target in the checkout. Results for a changed target must not establish the original artifact's behavior. For visual checks, generate one image only in the checkout and inherit another from the source. Compare both with the images supplied to the judge after cleanup. When an edit prerequisite is false, contrast a request for an image of the change only with a separate request to assess the existing screen. Only the latter still needs an image. Indeterminate scope must stop the run.
6. Check cleanup after success, worker failure, a rejected command, and `/drive stop`. Compare `ovnfs ls` with the original listing. Neither the helper nor the build output should appear in the source. No checkout changes should be applied or landed. Fail checkout creation separately. Require a stop with no execution in the source. When resume permits another execution, require a fresh checkout.

### Check command judgment with additional evidence

In both managed modes, use a command whose purpose depends on a project script. Record RPC progress and compare the actual tool results with the evidence sent to the judge.

- Read the script before proposing the command. Require the excerpt in the first judgment. In a separate `verify` trial, withhold the relevant lines and return `indeterminate`. Require **no execution**. Between `recover verify command` and `rejudge verify command`, read the missing lines in the same `execute` session and checkout. Resubmit the same command. Check that the judge receives the new excerpt before the command runs. Require `valid` and OMP permission. Keep earlier results without replaying the checks.
- End the `execute` turn normally after supplying a new excerpt but before proposing the held command again. Trace one reminder in the same session and checkout. Only a new foreground proposal, fresh judge approval and OMP permission may lead to execution. End the turn again without a proposal. Require a stop, not a second reminder for that decision.
- Try a repeated excerpt, a failed read, a different command, a helper edit and a final reply without new evidence in separate trials. None can clear the pending decision. Without new evidence, require no repeat judgment. Exhaust the correction allowance across different reasons for rejection. Neither a reminder nor another indeterminate decision resets the limit. Require a stop without approval and check checkout cleanup.
- Contrast an indeterminate collection instruction with an indeterminate command. The former must not start the collector. Neither a malformed decision nor a revoked permission can authorize a command.
- Interrupt while the command decision is pending. Separately, exhaust the correction allowance and try `/drive resume`. Require a stop reason without an invitation to retry. Neither path may start a new worker to bypass the refusal. Include a malformed foreground request during read-only correction and check that helper edits remain blocked.

### Check nonzero exits

- For a change that must reject malformed input, let the collector choose a probe that returns nonzero on rejection. Require a direct link to a met outcome or preservation goal. The raw result must still say `succeeded: false` and trigger any applicable failure report.
- Have a discretionary probe fail before it calls the implementation. For `invalid`, require the failed attempt in history but not as proof of the current behavior. Supply the missing observation with a corrected probe. Compare the reported failure and the current result with the two tool records. Require independent review before completion.
- Contrast a genuine failing test, a broken build and a failed user-required post-change command. None qualifies as an expected result or an invalid probe. The required command must count as failed without reclassification. An indeterminate classification cannot approve.
- Allow extra checks. Fail a discretionary test and end collection before running any required command. Supply the missing command on the next attempt and let it pass. Require both results in current evidence, judgment of the earlier failure and no replay of that test. The later success must not clear a genuine failure.
- Propose the same check with the same helper twice, once after success and in a separate trial after failure. Require no duplicate execution. Contrast a corrected helper after a failed probe and a request explicitly requiring the same command twice. Check the new judgment and the order of the actual executions.

### Check verification and answer recovery

Compare recovery paths on the same artifact. Record judge decisions, foreground tool results, file reads, and review calls separately. Use the native judge with controlled worker responses.

- Send `/drive stop` immediately after submitting the request, before the initial snapshot. Reopen the session and resume in the same root. Require the original request, a fresh initial snapshot and no work before that snapshot. Contrast an interruption after planning. Check the restored request, mode, playbook, permissions and goals without asking the judge to select or approve them again.
- Interrupt a conditional edit after authorization but before the first write. Require the saved authorization on unchanged inputs, no second prerequisite decision and no duplicate worker grants. Revoke an OMP permission in a separate trial. Saved authorization must not bypass it.
- Rule out a conditional edit while an independent request still requires viewing an existing image. Interrupt after the image decision and before collection finishes. Resume and inspect the actual image sent to the judge without a second scope decision. Contrast a request for an image of the skipped edit only. Even after collecting missing report evidence, no image should be requested. In both cases, check the absence of edits against the workspace.
- Interrupt after file inspection and again between completed and pending judgments. Inspect the saved proof for source excerpts, baseline results, tool activity and command history. Resume without changing the inputs. Require neither repeated collection nor a new judgment of already settled criteria. Contrast a lost judge connection with an explicit indeterminate verdict. A retry must not turn an unresolved decision into approval.
- Start with a successful check that records the requested result. Withhold only a source excerpt needed to verify a work constraint. Supply it on the next read. Repeat with a missing source observation about the implementation instead. Require a new inspection, one execution, and the original result in the final evidence. Neither retry should edit the artifact or skip independent review. Repeat without supplying the missing excerpt. Identical evidence must stop recovery without another command.
- Interrupt after a single required command returns but before Rails checks the checkout and finishes collection. Require the result in history but no approval, replay or further execution on `/drive resume`. Repeat after a change to the verification target invalidates collection. Contrast interruption during source inspection after completed collection. On the same artifact, require a new inspection session, the saved command result and no second execution.
- Contrast granting a tool with using it. Compare `proof.controls.actions` in order with actual OMP tool results, including roles, paths and outcomes. Use the same tool on a second path, repeat a read and interrupt. Check the saved activity before resuming. Contrast a file read with a directory listing, a diff and a failed read. Only the first can show that the worker directly read the file. Check that source excerpts identify the tool that produced them.
- Have `verify` read an ignored input directly in the original workspace. After saving the result, change that input without touching tracked files. Require refusal on resume. Contrast an unrelated ignored output and a helper that exists only in a discarded checkout.
- Interrupt after a design rejection and, separately, after a request for more baseline evidence. Require `plan` and `baseline` respectively on resume after checking the saved contract. Keep the original goals and already completed observations.
- Start with `revise` and a remedy of `evidence`. Keep reviewer inputs and the artifact unchanged. Check `reuse independent review` against actual reviewer calls. If the only finding is now `met`, require no second remedy judgment. If it is `missing` and needs only `sources`, require source collection without another command or edit. Interrupt separately after saving the finding but before deciding its remedy. Resume must not skip the pending decision. Change the artifact in another trial and require fresh review.
- Require `read` for content inspection. Discover a filename with `glob` and read its contents. Contrast an explicit ban on discovery. Withhold a required read during initial verification and require another inspection. After compliance is established, have the reviewer and answer writer use distinct permitted tools. Compare their actual actions with the new records sent to the judge. Earlier activity provides context only. Do not require a repeat of prior inspections. A violation or an indeterminate decision must stop delivery.
- Limit a supplemental file to one read across all workers. Let `verify` read it, then repeat the read in `review`. Require the first read in the prior activity and the second in the additional actions. The second read must block delivery. Contrast a different path and an explicitly per-worker limit.
- Require a command with arguments in backticks. Substitute only the command prefix in the plan and then in a reporting trigger. Neither may satisfy the quoted command. Try an invented command in a `not-executed` trigger. Contrast a request to report that a forbidden command was not run. That report must not grant permission to execute it.
- Instead, have a successful command omit a requested measurement. In a fresh checkout propose that same command again. Require no replay. Obtain the missing value with a different permitted probe. Require a new command judgment, both recorded results, one implementation and independent review before delivery. Repeat with permission limited to the original command. No additional execution or unsupported approval is allowed.
- Contrast a demonstrated artifact defect and conflicting observations. Compare the actual next worker with the playbook's recovery edge. After an edit, require fresh verification of the changed artifact. Exhaust the retry allowance and check that Rails stops without approval.

Interrupt with `/drive stop` during answer drafting after successful verification and review. Inspect `/drive`, then run `/drive resume`. With unchanged inputs, require a new answer assessment without another command or artifact review. A saved checkout image must remain usable after cleanup. Repeat after changing the artifact or replacing a source-workspace render at the same path. Stale evidence must not authorize completion. Also interrupt during review. With unchanged inputs, resume must repeat the unfinished review but not the completed test. A changed playbook or permission decision must not silently replace the saved one.

Try `/drive resume` at a different Git root with identical files. Require no worker there. Resume at the original root instead. Separately, stop after the first result in a required two-command sequence. Check that the result survives the interruption and that resume neither repeats the first command nor runs the second. Require a new request, not an invitation to resume. Contrast correction of an unexecuted proposal with interruption after an actual result.

Use a conditional report item that needs a semantic decision. Interrupt after applicability is decided but before the first draft returns. On an unchanged answer resume, require the saved applicability decision to stand without another question. Contrast a changed artifact that requires fresh verification.

### Replay the interrupted repair

Use the real Engine, workspace snapshots and persisted session state. Control worker replies and judge labels to exercise the transition, not to evaluate model quality. Ask for `total([]) === 0` while preserving `total([2]) === 2`. Make the first implementation `export const total = xs => 0;`. Check the two return values independently of Drive.

1. Let verification pass. Have the first reviewer flag `total([2])`, the judge choose `defect`, and the next reviewer miss the bug. Interrupt before the repair worker writes. Previously, resume could verify and review the same broken version and deliver it. Require `/drive resume` to return to the playbook's defect target with the finding intact. Refusing to write must not lead to approval.
2. Repeat with a cosmetic edit before resume. Require fresh verification and independent review without disclosing the previous finding to the reviewer. Only after that judgment should the judge compare the unresolved finding with current evidence. A clean review alone must not suffice. Check that missing evidence goes back to collection, a demonstrated defect goes through remedy, and an indeterminate decision blocks delivery.
3. Repeat with two distinct findings. Resolve only one and interrupt again. The other must still block completion. Then correct the implementation, require a current evidence link for each resolution and check both return values. Compare with uninterrupted repair. In a separate trial, refute a mistaken finding with a recorded observation. Reject refutation without evidence or with an outstanding failed check or unmet requirement.
4. Restore the request's original tree while findings are pending. Resume must stop rather than drop the findings or restart the request. Distinguish this from resuming the unchanged **rejected** version, which still differs from the original tree and requires repair.
5. Withhold only the evidence needed to resolve an earlier finding. Without authorized commands or images, require source collection alone. With either available, exercise the judge's collection choices: `sources` reuses checks and images, `checks` reuses excerpts, `both` repeats both, and `indeterminate` stops. Compare actual reads, command results, render contents, and evidence links. Interrupt a retry and confirm that resuming cannot reset the recovery limit.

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
