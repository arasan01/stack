# stack reference

Start with [arasan01-help](../skills/arasan01-help/SKILL.md) for setup on [OMP](../skills/arasan01-help/references/setup-omp.md), [OpenCode v2](../skills/arasan01-help/references/setup-opencode.md), or [ChatGPT Work / Codex](../skills/arasan01-help/references/setup-chatgpt.md) and [your first request](../skills/arasan01-help/references/recipes.md#最初の相談と作業依頼).

[Choose by situation](../skills/arasan01-help/choose.md) or [find a ready-to-send Japanese request by name](../skills/arasan01-help/references/recipes.md). The [automatic helper guide](../skills/arasan01-help/choose.md#作業中に任せられること) explains when mode selects a skill and when to ask for its result separately.

## Skills

`skill:name` is a logical ID in the shared [skills tree](../skills/), not a command. Oh My Pi (OMP), OpenCode v2, Codex CLI, and Codex in ChatGPT desktop each control discovery, available tools, permissions, and model selection.

| Skill ID | Use it when |
| --- | --- |
| `skill:arasan01-mode` | default entry point; map the current system and check the change boundary before choosing an approach |
| `skill:in-your-own-words` | restate the user's goal and the problem before starting |
| `skill:sharpen` | deepen a prompt without expanding its scope; ask for small prototypes when an experiment can settle a choice |
| `skill:reframe` | find the expert terms for what you are building, check the sources, and rewrite your description |
| [`skill:twitter`](../skills/twitter/SKILL.md) | read public Twitter/X posts, threads, replies, profiles or recent posts via FxEmbed |
| [`skill:imozuru`](../skills/imozuru/SKILL.md) | follow authors and citations, save original sources and check quotes, or watch feeds |
| [`skill:imogui`](../skills/imogui/SKILL.md) | test conclusions against collected sources, reject clipped numbers, or connect topics in a knowledge map. In `insight.html`, follow a citation to the original lines and return to the exact passage. |
| `skill:ketchup` | return to the task in this chat: recover the goal, decisions, last confirmed state and next safe action or no action |
| `skill:ketchup-video` | get the same actionable text first, then a subtitled demonstration when seeing the change helps (Japanese narration by default) |
| [`skill:launch-video`](../skills/launch-video/SKILL.md) | review a product film before production, [recut a storyboard with synced audio](../skills/launch-video/references/board.md#build-a-playable-animatic), prepare a shoot or finish the edit |
| [`skill:three-dimensional-design`](../skills/three-dimensional-design/SKILL.md) | Study or critique images without editing. Create or revise forms and scenes with [Baku](../skills/arasan01-help/references/setup-baku.md). [Compare working studies](../skills/three-dimensional-design/examples/index.md) of growth, sculpture in the round and light passing through air. Reopen and edit the subject. |
| `skill:how` | explain the current system or draw a source-grounded pre-change sketch of the feature, state owners and target region |
| `skill:why` | explain the reasons for a change from commits, PR discussions, and other sources when the record is thin |
| `skill:architect` | design caller interfaces and state ownership, comparing alternatives where the choice is open |
| `skill:arena` | run independent candidates, synthesize the best parts, and use a cross-judge only when a different model family is confirmed |
| `skill:interrogate` | challenge a change with execution-backed findings and report blocked serious risks separately |
| `skill:better-days` | run without arguments to review recent work and propose local skill updates; explicitly request upstream to include a version bump and PR |
| `skill:correct` | find the mistakes agents keep repeating in a repo and make each one impossible, enforced at the highest level that works |
| [`skill:no-prose`](../skills/no-prose/SKILL.md) | audit agent instructions, replace enforceable rules with checks, and compare full, domain-only, and minimal instructions in a [blinded evaluation](../skills/arasan01-mode/playbooks/eval.md) |
| `skill:tdd` | fix a bug by writing the failing test first, then the fix |
| `skill:benchmark-checklist` | vet a measured speedup or regression (limiter, tuning, errors, repeat runs, end-to-end relevance) before you report or act on it |
| `skill:typescript-best-practices` | ground type-system discipline in TypeScript syntax |
| `skill:teach` | explain a concrete case and what changes when one condition differs |
| `skill:swarm` | check independent targets or run a race, accounting for failed or missing results |
| `skill:technical-writing` | write or review docs, RFCs, readmes and commit messages |
| [`skill:yomiyasu`](../skills/yomiyasu/SKILL.md) | edit Japanese for a specific reader and document type, checking claims, conditions and certainty against the original |
| `skill:bro` | restate the last message in plain human language, no jargon |
| `skill:figure-it-out` | design a rigorous, auditable playbook for a task no bundled playbook fits |
| `skill:show-me-your-work` | log decisions to a reviewable tsv decision trail |
| `skill:blast-radius` | find what a change could break beyond the diff and prove safety by running code |
| `skill:recall` | catch up on recent working context from chat history, live state, and the shared record |
| `skill:resume` | recover the goal and next authorized step from the current conversation after compaction |
| `skill:arasan01-help` | answer a question about stack with the prompt to send and the file the answer came from |
| `skill:unslop` | edit prose including Japanese or clean up a code diff before commit |
| `skill:no-comments` | audit source comments on request or before implementation review |
| `skill:create-verification-skill` | generate a project-local verification skill and feature map |
| `skill:maintain-verification-skill` | re-sync a drifted verification skill and its feature map |
| `skill:create-formal-verification-skill` | generate a project-local check for a high-risk property beyond the cases tests reach |
| `skill:maintain-formal-verification-skill` | re-sync formal verification with changed code and distinguish drift from bugs |
| `skill:statechart` | show a TLA+ model's state transitions and shortest violation paths, or a Lean 4 proof's dependencies, proof tree, and gaps |
| [`skill:human-interface-design`](../skills/human-interface-design/SKILL.md) | design, implement, or review app interfaces on mobile, desktop, web, TV, OBS, and DAW hosts |
| `skill:babysit` | monitor an open PR, fix CI/comments, keep it merge-ready |
| `skill:nuclear-code-quality-review` | extremely strict maintainability audit |
| `skill:make-pr-easy-to-review` | draft or revise a PR description from the diff, suggest where to start reviewing, or organize commits on request |
| `skill:fix-ci` | find failing PR checks, inspect logs, apply focused fixes |
| `skill:fix-merge-conflicts` | non-interactively resolve merge conflicts, validate, finalize |
| `skill:get-pr-comments` | fetch and summarize review comments from the active PR |
| `skill:what-did-i-get-done` | summarize authored commits over a user-chosen period |

### Supporting skills

- `skill:human-interface-design` [sets the scope](../skills/human-interface-design/workflows.md#choose-the-outcome) for each part of a screen. Combine **Preserve** for approved constraints, **Adapt** for retained implementation and **Original** for new decisions. Compare [how the app works on each platform](../skills/human-interface-design/designbook/workspace-families.md#design-the-working-surface) or [choose a review workflow](../skills/arasan01-help/choose.md#choose-an-interface-workflow).
  In an [open comparison](../skills/human-interface-design/design.md#converge-on-evidence), distinguish what is ready from which idea merits another trial. For [review without the recommendation](../skills/human-interface-design/evaluation/task-review.md#compare-without-the-pitch), `pair-review.mjs` prepares matched stills in opposite orders. A review alone does not authorize a revision.
  A creative revision keeps its prediction and outcome with the review, or in `forecast.txt` beside the draft if extra files are allowed. A routine repair doesn't need a forecast.
- `skill:arasan01-mode` selects [engineering principles](../skills/arasan01-help/choose.md#engineering-principles) for decisions about design, implementation and verification.

## OpenCode v2

The `arasan01.stack` [server plugin](https://opencode.ai/docs/build/plugins/server/) registers the shared skills under their original IDs and adds `architect` and `comment-sicko` as subagents. By default, it also supplies a read-only `reviewer` subagent. At runtime, stack exposes only `read`, `glob`, `grep`, and `skill` to this reviewer, subject to OpenCode permissions. It blocks edits, shell commands, and delegation even when global settings allow them.

[Set each existing agent ID to `false` in `options`](../skills/arasan01-help/references/setup-opencode.md#同名のエージェントがある場合), for example `{"architect":false,"reviewer":false}`. OpenCode 2.5.1 applies your agent settings after plugin defaults. Without this opt-out, an omitted `mode` can inherit `subagent` instead of `primary`. An existing `reviewer` still receives the extra review criteria.

The plugin reads its own instructions from `opencode/context/` at setup, not from OMP's `rules/` or Codex's `hooks/`. These instructions do not load skill bodies or grant permissions.

| File | When OpenCode receives it |
| --- | --- |
| [common.md](../opencode/context/common.md) | Every agent turn, including delegated work |
| [main.md](../opencode/context/main.md) | Only sessions without a parent, regardless of agent name |
| [reviewer.md](../opencode/context/reviewer.md) | Only the agent named `reviewer`, whether supplied by stack or defined by you |
| [compaction.md](../opencode/context/compaction.md) | Summary requests only |

Mention `@arasan01-help` in a prompt or ask the agent to use the `skill` tool with `{"id":"arasan01-help"}`. Principles and interface design workflows set `autoinvoke` to `false`. OpenCode omits them from the model's advertised list but can still load them by ID if permitted.

[OpenCode setup](../skills/arasan01-help/references/setup-opencode.md) covers the GitHub package, local development, updates, removal, and checks in a session.

## Codex CLI and ChatGPT desktop

The marketplace entry in `.agents/plugins/marketplace.json` points to `./`. The root Agent Plugins 1.0.0 manifest, `plugin.json`, exposes the same `skills/` as OMP. Internal skills use `policy.allow_implicit_invocation: false` in their own `agents/openai.yaml`. This disables implicit selection. It does not hide them.

When trusted and enabled, the `SessionStart` hook in `hooks/hooks.json` asks Codex to read `skill:arasan01-mode` and, for UI work, `skill:human-interface-design`. The hook supplies instructions, not skill bodies. It does not edit settings or `AGENTS.md`. [arasan01-help](../skills/arasan01-help/references/setup-chatgpt.md#codex-で自動で使う場合) describes trust and the optional project-level alternative.

OMP and Codex share [skill:ovnfs](../skills/ovnfs/SKILL.md) for isolated work. Compare alternatives from the same inputs, keep experiments out of the original folder and bring back only verified changes. The Codex hook points to the skill without running or installing ovnfs. After updating, review the changed hook in Codex and start a fresh session.

OMP rules, specialist definitions, and profile settings below apply to OMP only. A workflow that needs session history, independent workers, or a browser depends on what the current host exposes and permits.

## Native Oh My Pi (OMP) architecture

stack installs as a canonical OMP package at the repository root:
- **Skills (`skills/`)**: Discovered natively by OMP. Skills contain procedural guidance and playbooks.
- **[Drive (`/drive`)](../skills/arasan01-help/references/recipes.md#omp-で作業の進め方を選ぶ)**: Opt in on the current OMP branch. `/drive` shows status. `/drive stop` interrupts work without undoing edits. For a resumable request, use `/drive resume` at the original Git root. Submit a new request to change the goals. Drive supports ordinary interactive and RPC text, not print, ACP, Codex or OpenCode.
  - `unbound` runs no Rails workflow. At a Git root, `free` automatically reviews changes at stop but leaves the response to findings up to the agent.
  - In `guided` and `restricted`, Rails takes the request before the main model. The OMP judge selects [one executable playbook](../skills/arasan01-mode/playbooks.md#omp-drive): investigation, design, bug fix, feature, refactoring or performance improvement. Rails runs its steps and handles retries. `guided` leaves methods to the workers within the approved approach. `restricted` specifies skills and keeps prior diagnoses from the implementer. The playbook does not grant permission to edit or run commands.
  - `/drive` shows the saved plan for a pending request. Rails keeps the original observations separate from outcomes, work restrictions and reporting requirements. The planner quotes independent restrictions separately. The judge checks their meaning and coverage, including required command order and repetitions. Rails fixes the goals and required command sequence. Reviewers can flag defects but cannot add goals.
  - Only the selected `choice` label counts. To mark a criterion met, the judge selects the record or group of records supporting it. The answer cannot substantiate its own factual claims. Missing, invalid or indeterminate decisions cannot authorize work.
  - Rails records tool use in order, including repeated calls. Reading a directory listing or diff does not count as reading file contents. On later checks the judge evaluates new actions against settled restrictions. Earlier actions count toward limits across workers, but the judge does not reopen their verdicts.
  - Both managed modes require `modelRoles.smol` to name an available, allowed model. Drive stops rather than substituting the main model. `@smol` gathers evidence in two roles. `verify` can inspect the original workspace read-only. A report may use only the material in your request. `execute` chooses tests, builds, probes, or temporary scripts as needed. The judge checks the collection instructions and each proposed command before execution. It assesses the records against the playbook and fixed goals. Independent review remains separate.
  - You need not list commands. If you require an exact command, Rails needs its actual result. Say "only" to rule out other commands. Your restrictions and OMP permissions still apply. Drive adds no per-command confirmation.
  - If a worker omits a required file read, Rails can ask that worker to finish the inspection in the same session. Another worker's read cannot substitute. If the judge cannot assess a proposed command, `execute` can supply new excerpts from the same checkout. If the worker then finishes without proposing that command again, Rails prompts it once for that decision. The command stays blocked until approved. These corrections do not expand permissions or restart completed checks.
  - Rails runs `execute` in a disposable `ovnfs` checkout of the current workspace, including uncommitted changes. It collects results and requested images before discarding the checkout. It never applies or lands the changes, or falls back to running checks in the original workspace. This protects against accidental local edits, not access to external services or paths outside the checkout.
  - Rails records actual tool results. A test expectation is not an observation of the implementation. A failure in the specified phase still triggers a failure report after a successful repair. Only evidence for the current artifact can establish the fix. If only source evidence is missing, Rails repeats the inspection without rerunning checks. A missing measurement can require a different check in a fresh checkout.
  - If you stop before Rails captures the initial workspace, it retains the request and takes the snapshot on resume. During planning, Rails keeps the submitted candidate, rejection feedback and remaining attempts. After planning, Rails checks the saved contract and workspace before reusing evidence or an edit authorization. If the prerequisite for an edit is false, Rails also retains the decision about whether the report still needs images. Resuming does not grant new permissions.
  - An unresolved command decision, an exhausted command correction limit, a partially executed required sequence or an unvalidated result blocks resume. Check the reason, the changes and what actually ran. Send a new request for the remaining work, restating all restrictions. A new request replaces the pending one.
  - A required repair survives `/drive stop`. On the rejected version, `/drive resume` returns to the playbook's repair steps. A changed version needs fresh verification and independent review. Silence from a later reviewer cannot clear a finding. Resolution or explicit refutation needs supporting records.
  - Missing wording sends work back to drafting. If only the answer remains and the saved evidence and review still apply, `/drive resume` reuses the decision about which reporting conditions apply. It skips repeated checks and review. See [Drive's design](drive-design.md) for the decision paths and limits.
- **[Prompt editing (`/refine <draft>`)](../skills/arasan01-help/references/recipes.md#omp-で送信前に依頼文を推敲する)**: A separate session receives `skill:sharpen skill:reframe <draft>` with the current conversation and tools. Keep typing while it runs. The final reply appears above your draft, separated by a blank line. If OMP shows chips for pastes, attachments or references, copy the reply from the notification instead. Nothing is sent automatically.
- **Specialist agents (`agents/`)**: [architect](../agents/architect.md) uses the architecture skill and lists its native model preferences. [comment-sicko](../agents/comment-sicko.md) audits comments. Project and user agent definitions take native precedence.
- **Rules (`rules/`)**: See [default session rules](#default-session-rules) and [additional review criteria](#additional-review-criteria).
- **Model roles and execution**: Native `modelRoles`, `task.agentModelOverrides`, permissions, delegation, reasoning, fallback, and session lifecycle remain authoritative. stack does not maintain a second runtime or parallel model sheet.
- **Shared workflow guidance**: `skill:arasan01-mode` owns scope, stopping and evidence instructions. Playbook delegates read its [worker brief](../skills/arasan01-mode/worker.md). Native settings and the accepted brief determine agents, models and permissions.

## Default session rules

The [Working together section](../skills/arasan01-mode/SKILL.md#working-together) defines communication and collaboration across hosts. The [arasan01-mode rule](../rules/arasan01-mode.md) asks OMP’s `main` agent to read the full mode at startup and use `skill:resume` once after each compaction. Playbook delegates follow [worker.md](../skills/arasan01-mode/worker.md) to the shared section and keep their assigned role. Directly launched OMP agents without that brief receive no automatic instruction to read the section.

The [tool routing rule](../rules/tool-routing.md) applies to both main sessions and task agents. It selects dedicated tools for file and data operations and tells agents to switch tools when `bash` returns `Blocked:`. It does not change `bashInterceptor`.

The OMP `personality` setting is independent of these instructions. stack does not change `APPEND_SYSTEM.md`.

## Additional review criteria

The bundled [nuclear review rule](../rules/nuclear-review.md) uses `alwaysApply: true` and `agents: [reviewer]`. OMP injects its instructions into the `reviewer` system prompt, including reviewers launched by `/review` and direct task calls. Main sessions and other agent names do not receive this rule.

The rule asks the reviewer to read `skill://nuclear-code-quality-review`; the URI is not an automatic expansion of the skill body. Native skill discovery and same-name overrides remain authoritative. Existing reviewer definitions, models and tools are not replaced. The added criteria cover structural and maintainability regressions and concrete simplification opportunities, while preserving assigned scope, diff evidence, read-only execution and structured output. The skill's standalone report-file workflow does not apply.

[OMP rule controls](../skills/arasan01-help/references/setup-omp.md#omp-のルールと依存ツール) cover individual rules and discovery as a whole.

See [verification](verification.md#check-changed-skill-behavior) for the loading and isolation checks. Prompt inspection proves rule delivery, not that a model followed the rubric or found every issue.

## Configuration and dependencies

[OMP setup](../skills/arasan01-help/references/setup-omp.md) installs or updates stack, updates eligible user plugins and lists optional additions without prompting. All hosts get the writing and research forks with stack. If you previously installed them separately, [check which copy loads](awesome-other-plugins.md) before using them.

Dependencies vary by workflow:

| Dependency | When you need it |
| --- | --- |
| Authenticated GitHub CLI, `gh` | PR monitoring and shipping. |
| Bun | Bundled `watch-pr` scripts under `skills/arasan01-mode/scripts`. |
| Python | `yomiyasu` checks use the standard library (3.9+). `imozuru` and `imogui` require 3.10+. [PDF extraction, OCR and video](../skills/imozuru/references/tools.md) have separate optional dependencies. |
| everystate | `skill:statechart` TLA+ model checking. CI and the mise fallback use everystate 0.4.8. |
| Lean 4 and Lake | [`skill:statechart`](../skills/statechart/SKILL.md) proof charts use Lean v4.34.1. |

## Maintenance

In the Stack checkout only, use [maintain-forks](../.omp/skills/maintain-forks/SKILL.md) to compare upstream changes with [recorded imports](../NOTICE.md#fork-review) and the working tree. For example: "Use maintain-forks to compare imozuru with upstream HEAD, including imogui. Report recommendations only." This OMP project skill is not part of the shared skill catalog.

### Repository layout

```text
package.json                 OMP package manifest and OpenCode server export
opencode/index.js            OpenCode v2 server plugin
omp-config.yml               OMP profile example only
plugin.json                  Agent Plugins 1.0.0 manifest
.agents/plugins/marketplace.json  Codex marketplace pointing to the root
hooks/                       Codex session hook
VERSION                      Canonical version file
skills/                      Shared skills, principles, playbooks, and scripts
agents/                      Semantic specialist agent definitions
rules/                       Always-on and agent-scoped prompt guidance
tools/                       Package validator and verification smoke runners
tests/                       Unit, invariant, and validation test suites
docs/                        Documentation and verification guidance
assets/                      Diagrams and package icons
```

### Checks and verification

[Verification](verification.md) covers package and host checks. [OpenCode setup](../skills/arasan01-help/references/setup-opencode.md#読み込みを確認する) explains how to check an installed plugin.
