# Principles

Read each applicable general principle's leaf skill in full. Use `skill:principle-<title>` in kebab case unless an entry specifies a name. For interface work, `skill:human-interface-design` gives the shared requirements and routes to topic guides.

**Core**

- **Laziness Protocol.** Refactoring, sizing diffs or adding layers and abstractions.
- **Foundational Thinking.** Choosing core types, scaffolding, sequencing or shared data before logic.
- **Redesign from First Principles.** A requirement strains the current design.
- **Attack the Premise.** Two fixes sharing a premise failed the same check.
- **Subtract Before You Add.** Sequencing additions, refactors or rewrites.
- **Minimize Reader Load.** Readers must trace ownership or hidden state across layers.
- **Outcome-Oriented Execution.** Planning migrations and retiring compatibility measures.
- **Experience First.** Comparing user effort, mistakes and recovery.
- **Exhaust the Design Space.** A consequential choice has competing approaches.
- **Build the Lever.** Repeating work or struggling to verify it.

**Architecture**

- **Model the Domain.** Stateful logic, branching or repeated shape assumptions.
- **Boundary Discipline.** Validation, error handling and framework adapters.
- **Type System Discipline.** Type and signature design.
- **Make Operations Idempotent.** Commands and loops exposed to retries or crashes.
- **Migrate Callers Then Delete Legacy APIs.** Replacing internal or independently deployed contracts.
- **Separate Before Serializing Shared State.** Concurrent writers sharing files, branches, keys or objects.

**Verification**

- **Prove It Works.** Before completion, verify the actual result.
- **Fix Root Causes.** Tracing a defect to its source.
- **Sequence Work into Verifiable Units** (**principle-sequence-verifiable-units**). Splitting sweeps, migrations or stacked changes.
- **Test Behavior, Not Implementation** (**principle-test-behavior-not-implementation**). Writing, changing or retaining tests.
- **Explain the Number** (**principle-explain-the-number**). Before measuring, trusting, reporting or acting on performance or evaluation results.

**Delegation**

- **Guard the Context Window.** Large outputs, long files, repeated reads or parallel work could crowd out evidence.
- **Never Block on the Human.** Waiting for decisions while reversible work remains.

**Meta**

- **Encode Lessons in Structure.** Repeating an instruction that a check could enforce.
