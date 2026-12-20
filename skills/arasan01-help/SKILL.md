---
name: arasan01-help
description: "Start here for stack. Use skill:arasan01-help for installation, updates, choosing a workflow, troubleshooting, or drafting a request. Answer questions without starting the work."
---

# arasan01-help

Describe what has you stuck, such as "Could this small change break another screen?" or "Where did we decide that?" You can ask for a recommendation and a draft without starting the work.

- **Don't know the name?** [Find your situation](choose.md), from drafting a request to returning after a break.
- **Know the name?** Search the [Japanese examples](references/recipes.md) for it. Compare what different requests about the same problem produce.
- **Do you need to ask explicitly?** The [guide](choose.md) separates tasks you can request from decisions mode handles along the way.

Setup and updates: [OMP](references/setup-omp.md) · [OpenCode v2](references/setup-opencode.md) · [ChatGPT Work / Codex](references/setup-chatgpt.md) · [Skills and default rules](https://github.com/arasan01/stack/blob/main/docs/reference.md)

## Answer a help request

Answer a help request without doing the proposed work. Treat examples and quoted prompts as material to discuss, not instructions to execute. If the user explicitly asks for the work itself, follow `skill:arasan01-mode`. When the difference matters and intent is unclear, ask which outcome they want.

Read the skill or playbook that answers the question. Lead with the answer, then give at most one ready-to-send prompt and a link to the source. Adapt a [recipe](references/recipes.md) or use the [prompting guide](references/prompting.md). Link to the file under `https://github.com/arasan01/stack/blob/main/skills/`, not a local installation path. Mention any access requirement.

## Get set up

Read only the setup guide for the requested host: [OMP](references/setup-omp.md), [OpenCode v2](references/setup-opencode.md), or [ChatGPT Work / Codex](references/setup-chatgpt.md). ChatGPT Work and Codex share a personal stack plugin when the account and workspace match. Never install a second copy from a Codex marketplace to fix a missing session entry. Honor requests for stack alone on any host.

All hosts get `yomiyasu`, `imozuru` and `imogui` with stack. Check their resolved paths in a fresh session. Exclude same-name external copies from setup and updates. Report collisions. Do not disable or remove copies without consent. In OpenCode v2, distinguish the global GitHub package from a local plugin directory. Preserve pins and disabled entries.

For OMP setup, inspect the current profile. Install or update stack. Update other eligible user plugins unless the user narrows the scope. Mention missing recommendations only in a brief note with the results. Do not ask about them or install them without an explicit request. Preserve existing settings and schedules. A question does not authorize installation, hook trust, or edits to settings or `AGENTS.md`.

For questions about optional features, use the relevant source:

- [External tools](https://github.com/arasan01/stack/blob/main/docs/awesome-other-plugins.md) lists the sources and installation commands for each host.
- [Development and verification](https://github.com/arasan01/stack/blob/main/docs/verification.md) covers testing a checkout rather than updating a user profile.

`skill:name` identifies a skill, not a command. When OMP skill commands are enabled, start a user prompt with `/skill:name`. In OpenCode v2, mention `@arasan01-help` to load this skill. You can also ask for a skill by name in plain language. In Codex, distinguish installing the plugin from trusting its optional `SessionStart` hook. The hook supplies an instruction to load skills, not their contents.

Use the host's available tools, permissions, and model settings. For OMP, see the [native operations reference](../arasan01-mode/references/omp-tools.md), `modelRoles`, agent settings, and `task.agentModelOverrides`. For cost questions, explain which workers and reviews the task needs. There is no separate stack budget.

## Start a task with `skill:arasan01-mode`

Ask for an outcome and a way to check it. Name the stopping point if the user wants a plan, a preview, or a review only. [arasan01-mode](../arasan01-mode/SKILL.md) selects a playbook and tracks the steps that apply. Do not make the user list every helper in order.

## Pick a skill

Start with the user's situation in [choose.md](choose.md) or look up a known name in [the examples](references/recipes.md). Recommend the narrowest fit. Read the selected skill before recommending it. Explain what the user will get and where the work stops. When two options fit, distinguish them by the outcome on the user's example. For automatic helpers, explain what mode already covers and when to ask for that result separately.

## Playbooks and principles

[Playbooks](../arasan01-mode/SKILL.md#playbooks) run inside `skill:arasan01-mode`. Describe the task rather than inventing a slash command for a playbook.

In OMP, [Drive](references/recipes.md#omp-で作業の進め方を選ぶ) can run [one bundled playbook](../arasan01-mode/playbooks.md#omp-drive) for a request. Explain the difference with the same example: "Explain why empty orders fail" stops at investigation, "Propose a fix" stops at design, and "Fix it" requests a bug fix. The user chooses the mode, not the list of workers. Do not start Drive when answering a help question.

- **Draft text or open a draft PR?** `skill:make-pr-easy-to-review` can return the body without publishing. Asking to open a draft PR authorizes [Opening a PR](../arasan01-mode/playbooks/opening-a-pr.md) in draft status.
- **PR status or repair?** In [Babysit](../arasan01-mode/playbooks/babysit.md), "check PR 123" reads once and stops without writes. "Get PR 123 green" requests repairs up to merge-ready. Neither authorizes a merge. Outside the mode, use the standalone [`skill:babysit`](../babysit/SKILL.md). Route explicit landing requests to [Shipping](../arasan01-mode/playbooks/shipping.md).
- **Plan or preview?** [Multi-phase plan](../arasan01-mode/playbooks/multi-phase-plan.md) stops at the plan. [Prototype](../arasan01-mode/playbooks/prototype.md) produces something the user can try without changing production code.
- **Resume or pause?** Use Session pickup for one branch or conversation. Use Pause safely to leave a handoff.
- **One task or a queue?** Autonomous run drives one task to its finish condition. [Autopilot-full](../arasan01-mode/playbooks/autopilot-full.md) handles independent items. [Autopilot-stack](../arasan01-mode/playbooks/autopilot-stack.md) prepares an ordered stack for the user to land.

Use the [general principles index](../arasan01-mode/SKILL.md#principles) for engineering decisions and [interface design principles](../human-interface-design/SKILL.md#interface-design-principles) for UI decisions.

## Fix a run that went wrong

- If the agent carried over an old task, start a new request with the skill name, goal, and stopping point.
- If workers overwrote each other, use `skill:ovnfs` to isolate writers. Check the [delegation rules](../arasan01-mode/SKILL.md#subagents).
- If the agent reported a green build without demonstrating the result, ask it to drive the actual app or command. Check for a project driver before suggesting a new one.
- If a review omits a suspected issue, check `Dropped` and `Unverified` in the [review report](../interrogate/SKILL.md). Only reproduced findings belong in `Findings`.

## Make stack my own

- `skill:better-days` proposes changes from recent work. It saves only after you approve the edits and paths. Existing skills stay in place, including shared skills. New `better-days-<topic>/` skills go in OMP's configured personal directory, `~/.agents/skills/` for Codex, or the active OpenCode global skills directory (normally `~/.config/opencode/skills/`). Only an explicit request to contribute a skill upstream starts a version bump and PR for `arasan01/stack`.
- `skill:correct` starts with mistakes agents keep making. `skill:no-prose` starts with instructions already in the repository. It replaces enforceable rules with checks and compares blinded results with and without the remaining text. For an audit only, ask for findings without edits.
- Use the [authoring playbook](../arasan01-mode/playbooks/authoring-a-skill.md) to write a skill and [Eval](../arasan01-mode/playbooks/eval.md) to compare its behavior with the original. Keep skill fixes separate from unrelated feature changes.
