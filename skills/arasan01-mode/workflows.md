# Project workflows

The parent owns the plan, the session's task list, and the final result. Track the original requirements and the user's later decisions together. If no task tool is available, follow the playbook without creating another tracking system. Workers reuse the plan and stop at their assigned artifact or verdict.

Fix defects that prevent an agreed outcome. Report unrelated discoveries separately. Before claiming completion, show evidence for each requirement. Identify skipped, blocked, and unverified items explicitly.

## Project scope

Read the project's instructions. Before editing, identify the affected entry point and the project's build and verification commands. Choose tools for the product, not the editor running the agent. Drive a web app in a browser, a native app with platform tools, a service with requests, and a library through a consumer. If the required tool is unavailable, say what you could not verify.

## Select helpers

Explain tradeoffs that help the user act. Do not append a principles list. If asked, cite only principles you read and the decision each changed.

Load the skills that affect the next decision:

- Use `skill:in-your-own-words` for requested restatements. Preserve constraints in handoffs. Skip recaps of clear requests.
- Once the goal is clear, follow [the grounding steps](SKILL.md#before-choosing-a-change). Use `skill:why` for history and the [Prototype playbook](playbooks/prototype.md) for empirical choices. Ask only about decisions the user owns.
- For interface work, start with `skill:human-interface-design`. It owns the design principles, reference study, and preview approval. The playbook owns delivery. Pass the same task, evidence, and constraints to each designer and implementer. Resume the calling step rather than starting a second plan.
- Name the data shape before writing logic. Use `skill:architect` for structural design, `skill:swarm` for independent slices, `skill:arena` for competing candidates, and `skill:interrogate` for contested designs.
- Use `skill:unslop` for prose, `skill:technical-writing` for docs, PRs, and messages drafted for others, and the [authoring playbook](playbooks/authoring-a-skill.md) for skills. Use `skill:deslop` before committing and `skill:no-comments` before review.
- To open a new PR, follow [Opening a PR](playbooks/opening-a-pr.md). To draft or revise the description, guide reviewers, or organize commits, use `skill:make-pr-easy-to-review`. Writing text does not authorize publishing it, changing history, or starting a review.
- For a strict structural audit, use `skill:nuclear-code-quality-review`. Its rubric does not replace independent correctness review or authorize repairs.
- Run `skill:benchmark-checklist` before acting on a measured speedup or regression. Use the project's real verification driver before shipping, and reproduce a bug on the actual surface subject to the [Bug fix playbook](playbooks/bug-fix.md).
- Route PR-status requests in this mode to [Babysit](playbooks/babysit.md). Declare its mode before polling. Opening a PR alone does not trigger Babysit. Triage review-bot findings with [Bugbot triage](references/bugbot-triage.md); don't fix noise.
- Use [Shipping](playbooks/shipping.md) for an authorized stack landing. Green CI does not replace an independent verdict, and only the contiguous verified run from the root lands.
- For an authorized deployment, load the relevant platform skill before running its CLI.
- Use `skill:show-me-your-work` for long, autonomous, or multi-phase work. Keep the decision trail local unless it needs to travel with the change.

### External helpers

These optional helpers come from other plugins. Use them when available and applicable without waiting for the user to name them.

- Use `skill:yomiyasu` when drafting or editing Japanese prose that the user asked for, including documents and PR descriptions. This rule explicitly invokes the skill. Do not invoke it for routine progress or completion reports.
- Use `skill:imozuru` before searching for primary sources, surveying prior work, or exploring an unfamiliar field. Use a direct lookup for a single fact and local tools for repository searches.

If the host cannot load an applicable helper, tell the user and continue with the existing writing or search workflow. Do not install or update plugins as part of the task.

## Reporting blockers

If work remains blocked, say what you tried and what would unblock it. If a skill unexpectedly calls for a pause or conflicts with the request, cite the file you actually loaded and the relevant clause. Distinguish what it requires from your interpretation and from any runtime restriction.

## Writing the reply

Apply `skill:unslop` to the reply. Give the requested artifact, the evidence for the outcome, and any verification gaps. Respect the requested format and stopping point. Link only artifacts you used or produced. For an existing PR, give its URL when reporting an update or conflict. Distinguish a proposed edit from a published one. Claim a new PR only after confirming creation.
