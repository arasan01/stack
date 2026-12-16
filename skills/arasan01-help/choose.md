# Pick a skill

Recommend the narrowest skill that fits. Read the selected skill before recommending it. For questions about supporting skills, see [interface workflows](#choose-an-interface-workflow) and [engineering principles](#engineering-principles).

| Goal | Start here |
| --- | --- |
| Ask about setup, choose a workflow, or draft a request without starting it | `skill:arasan01-help` |
| Carry a task through the applicable playbook and verification steps | `skill:arasan01-mode` |
| Check what the agent understood | `skill:in-your-own-words` |
| Revise a draft in the OMP terminal before sending it | [`/polish <draft>`](references/recipes.md#omp-で送信前に依頼文を推敲する) |
| Improve a prompt without doing the work | `skill:sharpen` |
| Learn the field's terms and rewrite a description | `skill:reframe` |
| Trace current code, explain a decision, or teach both together | `skill:how`, `skill:why`, or `skill:teach` |
| Read public Twitter/X posts, threads, replies or profiles | `skill:twitter` |
| Resume a topic across sessions | `skill:recall` |
| Continue the current conversation after compaction | `skill:resume` |
| Catch up on this chat in text or a subtitled video (narrated in Japanese) | `skill:ketchup` or `skill:ketchup-video` |
| Script, storyboard, or render a product introduction or release demo | [`skill:launch-video`](../launch-video/SKILL.md) |
| Compare designs before implementation | `skill:architect` |
| Design, implement, or review an interface | [Choose an interface workflow](#choose-an-interface-workflow) |
| Choose and integrate solutions to the same task | `skill:arena` |
| Divide work into independent assignments or run a race | `skill:swarm` |
| Isolate local edits, compare snapshots or recover a checkout | `skill:ovnfs` |
| Draft a PR title or description, guide reviewers, or organize commits | `skill:make-pr-easy-to-review` |
| Read review threads without changing the PR | `skill:get-pr-comments` |
| Repair a failing check or resolve a merge conflict | `skill:fix-ci` or `skill:fix-merge-conflicts` |
| Maintain a single PR outside arasan01-mode | `skill:babysit` |
| Summarize authored commits over a period | `skill:what-did-i-get-done` |
| Challenge a diff with several reviewers | `skill:interrogate` |
| Check what could break outside the diff | `skill:blast-radius` |
| Audit structure and maintainability | `skill:nuclear-code-quality-review` |
| Fix a bug with a failing test first | `skill:tdd` |
| Work on TypeScript | `skill:typescript-best-practices` |
| Review comments in source code | `skill:no-comments` |
| Edit prose, clean a diff, or edit Japanese | `skill:unslop` |
| Write docs or commit messages | `skill:technical-writing` |
| Restate the last answer in plain language | `skill:bro` |
| Build or update a project driver and feature map | `skill:create-verification-skill` or `skill:maintain-verification-skill` |
| Prove an invariant or check whether a proof still matches the code | `skill:create-formal-verification-skill` or `skill:maintain-formal-verification-skill` |
| Diagram a TLA+ violation path or a Lean 4 proof | `skill:statechart` |
| Check a performance claim | `skill:benchmark-checklist` |
| Design a workflow when no playbook fits | `skill:figure-it-out` |
| Keep a decision log | `skill:show-me-your-work` |
| Learn from a session and propose personal skill edits | `skill:better-days` |
| Prevent a recurring mistake | [`skill:correct`](../correct/SKILL.md) |
| Audit existing instructions and measure which ones to keep | [`skill:no-prose`](../no-prose/SKILL.md) |

## Choose an interface workflow

Start focused UI requests with [`skill:human-interface-design`](../human-interface-design/SKILL.md). Read the matching workflow and adapt an [interface prompt](references/recipes.md#設計と計画). Name the operation and what must stay unchanged.

| Goal | Workflow |
| --- | --- |
| Try a comparable example and inspect its source before designing | `skill:interface-design-workflow-study-reference` |
| Create or check a `DESIGN.md` against rendered components | `skill:interface-design-workflow-visual-specification` |
| Build a runnable example that teaches a design decision without changing live services | `skill:interface-design-workflow-build-example` |
| Compare the rendered layout, typography and visual priorities with a reference | `skill:interface-design-workflow-review-appearance` |
| Verify and share a working HTML preview for approval before changing production UI | `skill:interface-design-workflow-review-preview` |
| Check whether users can complete a task, recover from errors and use the interface in its intended host | `skill:interface-design-workflow-evaluate` |

## Engineering principles

`skill:arasan01-mode` selects [principles](../arasan01-mode/principles.md) as needed. Users can describe the problem without naming a principle. When asked about one, explain the decision it changes.

| Decision | Principle |
| --- | --- |
| Choose data owners, representations and the order of work | `skill:principle-foundational-thinking` |
| Reconsider an existing design when a new requirement strains it | `skill:principle-redesign-from-first-principles` |
| Compare product choices by what users can accomplish | `skill:principle-experience-first` |
| Try competing designs when precedent cannot settle a choice | `skill:principle-exhaust-the-design-space` |
| Choose the smallest change that solves the whole problem | `skill:principle-laziness-protocol` |
| Remove obsolete code before adding its replacement | `skill:principle-subtract-before-you-add` |
| Make values and state changes easier to trace | `skill:principle-minimize-reader-load` |
| Represent state transitions instead of repeating branch conditions | `skill:principle-model-the-domain` |
| Prevent invalid states and swapped arguments with types | `skill:principle-type-system-discipline` |
| Validate external input at the boundary and trust parsed values inside | `skill:principle-boundary-discipline` |
| Make retries converge on the same result after interruption | `skill:principle-make-operations-idempotent` |
| Isolate concurrent writers before adding locks | `skill:principle-separate-before-serializing-shared-state` |
| Migrate callers and remove the old internal API together | `skill:principle-migrate-callers-then-delete-legacy-apis` |
| Avoid temporary compatibility layers during a planned rewrite | `skill:principle-outcome-oriented-execution` |
| Split a migration into independently verifiable changes | `skill:principle-sequence-verifiable-units` |
| Trace a symptom to the first incorrect state | `skill:principle-fix-root-causes` |
| Test a shared assumption after two fixes fail the same check | `skill:principle-attack-the-premise` |
| Give reviewers a repeatable way to verify a result | `skill:principle-build-the-lever` |
| Test observable behavior without pinning implementation details | `skill:principle-test-behavior-not-implementation` |
| Check the actual result rather than relying on a build or report | `skill:principle-prove-it-works` |
| Identify what limits a measurement before trusting it | `skill:principle-explain-the-number` |
| Keep large outputs from displacing evidence needed for the next decision | `skill:principle-guard-the-context-window` |
| Proceed with reversible work within the agreed scope | `skill:principle-never-block-on-the-human` |
| Turn recurring corrections into checks instead of more instructions | `skill:principle-encode-lessons-in-structure` |
