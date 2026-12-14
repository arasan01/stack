# OpenCode v2 native operations

Use the active session's [tools](https://opencode.ai/docs/tools/), agent permissions, and approval prompts. Loading stack does not grant access. If a required action is denied, report the blocked step. Do not change settings, switch agents, or use another tool to bypass a denial.

## Installed skills and files

Resolve `skill:name` with the `skill` tool and the exact ID. For example, call `skill` with `{"id":"arasan01-mode"}`. Users can mention `@arasan01-mode` in a prompt. Load internal principles and interface workflows explicitly by ID even when `autoinvoke: false` omits them from the advertised list. A missing or denied [skill](https://opencode.ai/docs/skills/) is not permission to read another copy.

Use the base directory returned by `skill` for that skill's references, scripts, and templates. The file list is a sample. Read the linked files separately. In playbooks, `skills/arasan01-mode/` means the installed mode directory, not the target checkout. Run helpers by absolute path with the target project as `shell`'s `workdir`. Respect `read`, `shell`, and `external_directory` checks even for bundled files. Report inaccessible files rather than guessing cache paths.

## Tools and verification

- Use `glob` for paths, `grep` for content, and `read` for files and directories. Page long reads with `offset` and `limit`. Use `patch` or `edit` and `write` as exposed by the model.
- Use `shell` for commands and project verification drivers. Set `background: true` for a long-running process. A launch result does not establish readiness or success.
- Use `webfetch` for URLs and `websearch` for queries when available. Use `execute` for tools in the Code Mode catalog, including the desktop `browser` when attached. Otherwise use exposed direct tools. Verify the result on the requested surface and report any missing driver.
- Ask in plain text or use `question` when the client supports it. Use a native todo tool only if exposed. Without one, follow the playbook directly.

## Delegation and models

Follow the [assignment rules](../subagents.md). Call `subagent` with an available agent ID, a short `description`, and a complete `prompt`. Children start with fresh context. Begin the prompt with the absolute `worker.md` instruction from the installed mode directory. Give the worker its assigned checkout path. Use `skill:ovnfs` for separate checkouts.

Use `explore` for read-only discovery and `general` for multi-step work. Use stack's `architect` for structural design and `comment-sicko` for comment audits when available. The parent's `subagent` permission controls dispatch. Check the child's own permissions for its assignment. Nesting defaults to one level.

For independent review, check that `reviewer` is available for delegation. A user-defined `reviewer` may be a primary agent. Start a fresh `reviewer` session with a read-only brief. Give it the review scope, the diff or before-and-after evidence, and any verification results. Ask for findings first, with file locations, triggering conditions, and impact.

At runtime, stack's default `reviewer` can use only `read`, `glob`, `grep`, and `skill` subject to native permissions. It cannot edit, run `git diff` or other shell commands, or delegate even when global settings allow those actions. If the user supplies a custom `system` or sets `options.reviewer` to `false`, check the agent's native permissions rather than assuming it is read-only. Both reviewers receive the `skill:nuclear-code-quality-review` guidance.

Each call returns a `sessionID` immediately. Continue independent work. Collect the `<subagent>` report when the child goes idle. Pass the same `sessionID` for corrections to that assignment. Confirm the writer has stopped before reassigning files or integrating its work.

Respect [agent model settings](https://opencode.ai/docs/agents/#model). A child uses its configured `provider/model#variant` or inherits the parent session's model when none is configured. Different agent IDs do not establish different models. For a requested comparison, report which models you could confirm and any gaps.

## Session pickup

Follow [Session pickup](../playbooks/session-pickup.md) from the project checkpoint. Use `skill:recall` for authorized session history. The user can reopen a session with `/sessions` in the [TUI](https://opencode.ai/docs/cli/tui/). After compaction, recover the brief and current evidence before continuing. A summary does not authorize new work.
