# Playbooks

Match the task to a playbook below. Read the full steps at `playbooks/<title>.md`, with the title in kebab case, unless the entry names a different file. Put the steps that apply to the request and its stopping point in the existing native todo list. Add the task's specific work there. Do not copy every phase or add skipped steps just to mirror the playbook.

Use `skill:figure-it-out` when no narrower playbook covers how the pieces fit together. Keep each unit's existing verification and landing requirements.

- **Investigation.** Explain, diagnose, compare or summarize existing evidence without changing the product.
- **Design.** Propose a change or implementation plan without implementing it. Use Multi-phase or multi-PR plan for a stack.
- **Bug fix.** Reproduce and fix a defect with runtime evidence.
- **Perf issue.** Trace and improve one measured slowdown.
- **Hillclimb.** Iteratively optimize one metric against a target with logged decisions and isolated commits.
- **Runtime forensics.** Diagnose a live leak, spin, glitch or similar symptom without fixing it.
- **Trace forensics.** Diagnose a captured profile, spindump or trace.
- **Feature.** Implement production behavior. Route runnable previews to Prototype.
- **Refactoring.** Change structure while preserving behavior.
- **Prototype.** Build a runnable preview or experiment. Start without separate layout approval when requested upfront. No production edits.
- **Visual parity.** Match an existing UI across implementations or platforms.
- **Authoring or modifying a skill.** Create or edit a SKILL.md. Use `playbooks/authoring-a-skill.md`.
- **Eval.** Compare agent behavior before promoting skill, structure or prompt changes.
- **Babysit.** Check PR status or drive authorized PRs to merge-ready.
- **Shipping.** Land an authorized contiguous stack after Babysit and independent review.
- **Autonomous run.** Work until the requested outcome or stop condition.
- **Autopilot-full.** Drive independent PRs to merge-ready with one owner each. The operator merges.
- **Autopilot-stack.** Prepare one reviewed linear stack for the operator to land.
- **Session pickup.** Resume prior work from a checkpoint, transcript, cloud URL or branch.
- **Pause safely.** Explicitly suspend work and save a checkpoint. Automatic compaction alone does not request a pause.
- **Multi-phase or multi-PR plan.** Plan work across phases or stacked PRs. Use `playbooks/multi-phase-plan.md`.
- **Opening a PR.** Publish a new PR only when authorized.

**Project playbooks.** Repositories can add one Markdown file per playbook under `.omp/playbooks/` or `.agents/playbooks/`. The frontmatter lists the bundled playbook stems in `extends`. Use a comma-separated list, or leave it empty for a standalone playbook. Write one sentence in `when` to say which requests it serves. Read the project playbook if it extends the selected one or its `when` matches the task. Apply it to the relevant steps in the existing plan and honor its stopping point.

## OMP Drive

In `guided` and `restricted`, the OMP judge selects one bundled playbook by the requested outcome: [Investigation](playbooks/investigation.md), [Design](playbooks/design.md), [Bug fix](playbooks/bug-fix.md), [Feature](playbooks/feature.md), [Refactoring](playbooks/refactoring.md) or [Perf issue](playbooks/perf-issue.md). Selection grants no permission to edit or execute. If the request does not fit one playbook, do not combine steps from several.

Rails reads the `drive` block in the selected file. `when` describes the choice. Each step names its `role`, `skill`, additional `inputs`, the result required to `pass` and the return step `on` a specific problem. The order gives the forward path. Follow only your assigned step. Do not create a second plan or start another worker. Outside managed Drive, use the prose and the host's native workflow. Project playbooks cannot install executable steps.
