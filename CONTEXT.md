# CONTEXT — domain glossary

stack shares one `skills/` tree across Oh My Pi (OMP), OpenCode v2, Codex CLI, and Codex in ChatGPT desktop.

- **Agent Skill** — A directory under `skills/` containing a `SKILL.md` with YAML frontmatter specifying `name` and `description`. `skill:name` is the shared logical ID. The host determines how to discover and read the skill.
- **Package** — OMP reads `package.json`. OpenCode v2 loads the `.` export of the same file as a server plugin (`arasan01.stack`). The Agent Plugins 1.0.0 manifest is `plugin.json`. The Codex marketplace at `.agents/plugins/marketplace.json` points to `./`, the same package root.
- **Principle** — A reference skill in `skills/principle-*/` embodying a single engineering rule. OMP lists principles and interface design workflows so `skill://` can resolve them by name. In Codex, `allow_implicit_invocation: false` in a skill's `agents/openai.yaml` prevents automatic selection, not visibility.
- **SessionStart** — The trusted Codex hook declared in `hooks/hooks.json` supplies an instruction to load `skill:arasan01-mode` and, for UI work, `skill:human-interface-design`. It does not edit settings.
- **Semantic Specialist Agent** — A subagent with a targeted prompt. `architect` uses `skill:architect` within the caller's scope. `comment-sicko` audits comments. OMP discovers Markdown definitions under `agents/`. OpenCode v2 uses server plugin registrations.
- **OpenCode reviewer** — stack's default `reviewer` subagent can use only `read`, `glob`, `grep`, and `skill` at runtime, subject to native permissions. A custom `system` replaces the default prompt and uses native permissions. Set `options.reviewer` to `false` for an existing agent so omitted fields such as `mode` do not inherit stack defaults. Both reviewers receive `skill:nuclear-code-quality-review` guidance.
- **Model Roles** — OMP's native model selections through `modelRoles` and `task.agentModelOverrides`. stack uses them instead of maintaining a parallel model sheet.
- **Package Validator** — `tools/validate-package.mjs` checks package declarations, skill frontmatter, and links. Static checks do not establish that a host loaded the plugin.
- **VERSION** — The root file recording the canonical package release version (e.g., `0.10.0`).

## Native boundaries and verification

`skill:arasan01-mode` owns shared workflow instructions. Each host controls tools, permissions, delegation, and model selection. OMP's `omp://` documentation and effective settings describe OMP only.

| Boundary | Verification |
| --- | --- |
| OMP skill identity and discovery remain authoritative. | Real OMP skill reads and a same-name project override, following `omp://skills.md`. |
| OpenCode v2 registers skills and subagents separately from instructions for context and compaction. | Check [plugin and agent lists](skills/arasan01-help/references/setup-opencode.md#読み込みを確認する), a session skill load, and the instructions delivered at each stage separately. |
| Codex discovery, hook delivery, and skill use are distinct. | Separate CLI and desktop evidence for plugin registration, the trusted hook's session instruction, and actual reads of the selected skills. |
| OMP model and agent selection remain native. | `ctx.models.resolve`, native effective settings, and task result model metadata, following `omp://tools/task.md` and `omp://task-agent-discovery.md`. |
