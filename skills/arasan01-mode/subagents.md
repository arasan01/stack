# Subagents

Scope the task yourself first. Delegate only when the [active host](SKILL.md#native-operations) permits it and the work warrants it. Choose an available role for the assignment. Specify read-only access for discovery and independent review. If delegation is unavailable, do the authorized work inline and report any requirement that still needs another participant.

Start each playbook delegate's brief with `Read <absolute path to worker.md> before anything else.` Resolve [worker.md](worker.md) beside the active `skill:arasan01-mode`. The worker still runs under native policy and the scope in its brief.

**Separate the assignments.** Use `skill:swarm` to cover independent targets and `skill:arena` to compare solutions to one problem. Do not delegate a small change just because a playbook names a role. A project manager coordinates workers and decisions, not implementation. If nested delegation is unavailable, coordinate the workers directly.

Give each worker the goal, shared contracts, relevant decisions, absolute working directory, permitted writes, required evidence, and stopping point. Use fresh workers for new assignments. Send corrections through the host's coordination tools. For concurrent edits, use `skill:ovnfs` unless all writes, including generated files, are disjoint. Record each checkout's name, ID and owner. The parent alone integrates the results, resolves conflicts against the original evidence, verifies the combined outcome and releases owned checkouts.

**Preserve independent review.** When a required reviewer cannot run, report `BLOCKED: independent review` and record it in the task list if available. Self-review, tests, and CI do not replace that verdict. Do not call the work merge-ready or ship it.
