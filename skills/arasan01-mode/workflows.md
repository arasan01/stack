# Project workflows

The parent owns the plan, outcome, and native task list when available. Track later decisions with the original requirements. Workers stop at their assigned artifact or verdict. Without a task-tracking tool, follow the playbook directly.

## Project scope

Before editing, identify the entry point and build and verification commands. Verify through the product's actual consumer, such as a browser, native app, service request or library client. Reproduce bugs on that surface per [Bug fix](playbooks/bug-fix.md). Fix defects blocking the agreed outcome within scope and report unrelated findings separately.

## Preparing a change

For your own implementation diff, finish `skill:unslop` code cleanup before verification. When preparing that implementation for review, include `skill:no-comments` in cleanup. Skip code cleanup for read-only or prose-only tasks. An explicit comment audit follows its own brief.

Verify the resulting diff, then obtain any independent correctness review the playbook requires. Reuse existing results for an unchanged diff and context. If either changes, repeat affected verification and required review before relying on the verdict. Run checks required for each new head.

## Select helpers

Load helpers for the next decision. Return to the current step afterward.

- Use `skill:twitter` to read public Twitter/X posts, threads or accounts through FxEmbed.
- For requested restatements use `skill:in-your-own-words`. For empirical choices use [Prototype](playbooks/prototype.md).
- For UI, pass the same task, evidence and constraints to designers and implementers. The design skill owns principles, references and preview approval. The playbook owns delivery.
- Name the data shape before writing logic. Use `skill:architect` for structure, `skill:swarm` for independent work, `skill:arena` for competing candidates and `skill:interrogate` for contested designs.
- Use `skill:technical-writing` for docs and messages, `skill:unslop` for a prose pass. Follow [skill authoring](playbooks/authoring-a-skill.md) for skills.
- Use `skill:nuclear-code-quality-review` for strict structural audits within scope.
- Run `skill:benchmark-checklist` before acting on a measured speedup or regression.
- For PR titles, descriptions, reviewer guidance or commit organization, start with `skill:make-pr-easy-to-review`. Drafting grants no permission to publish, rewrite history or start review.
- Route PR status to [Babysit](playbooks/babysit.md) and bot findings to [Bugbot triage](references/bugbot-triage.md). Opening a PR alone never starts monitoring.
- Before authorized deployment, load the platform skill. Verify on the actual product before shipping.
- Use `skill:show-me-your-work` for long, autonomous or multi-phase runs. Keep the decision log local unless it must accompany the change.

### Writing and research

Use the bundled skills. If a separate installation shadows one, identify the source and select the stack copy through the host. If you cannot distinguish them, report the conflict instead of installing or replacing anything.

- Use `skill:yomiyasu` for requested Japanese writing and editing, including docs and PR descriptions. This explicitly invokes the skill. Skip routine progress and completion reports.
- Use `skill:imozuru` for primary-source searches, prior work and unfamiliar fields. Look up single facts directly and search repositories locally.
- Use `skill:imogui` to test a conclusion against collected sources or connect topics. A collection-only request stops before synthesis.

## Reporting blockers

Say what you tried and what would unblock you. For a conflicting skill or unexpected pause, cite the loaded file and clause. Distinguish its requirement from your interpretation and runtime limits.

## Writing the reply

Give the requested result, evidence and verification gaps, including skipped checks. Explain relevant tradeoffs. Cite principles only if asked, naming the decision each changed. Link only artifacts you used or produced. Link existing PRs when reporting updates or conflicts. Confirm publication before claiming it.
