---
name: ovnfs
description: Use ovnfs to isolate parallel writers, compare alternatives from the same starting state, reproduce a revision, or recover and clean up a task's checkout in OMP, Codex or OpenCode.
---

# Isolated work with ovnfs

Use ovnfs when a task needs another working directory. Keep ordinary edits and read-only investigations in the assigned workspace. Reuse an existing checkout rather than nesting another inside it.

Read `ovnfs --help` and the relevant command's `--help` on the current host. Use the installed version's instructions for creating, comparing, integrating and releasing checkouts. Respect host permissions and the user's choice of workspace. If ovnfs is unavailable, ask before [installing it](https://github.com/stencil-hq/ovnfs#install). Respect a previous refusal. If isolation is unavailable, serialize the work or use a permitted alternative. Never silently send two writers into the same directory.

## Choose the starting state

| Goal | Starting point | What comes back |
| --- | --- | --- |
| Try a risky change without disturbing work in progress | The current folder, including local edits | Only the verified change, not a replacement of the folder |
| Compare competing solutions | One frozen baseline for all candidates, including any shared preparation | The chosen result and evidence for the decision |
| Divide work among writers | Independent checkouts from a common baseline; start dependent work from the verified prerequisite | Each accepted change in dependency order |
| Reproduce a CI failure or a regression | The exact revision under test, separate from the current work | Evidence from the same check on both sides, never the old tree |

Check that each workspace contains the intended inputs. Reused dependencies and build outputs can invalidate a comparison. A separate filesystem does not isolate external services, ports, databases or absolute paths back into the source.

## Give each change one owner

The coordinator records the source, checkout identity, starting state, owner and intended result. Give each writer its actual workspace path, allowed changes, acceptance check and stopping point. Verify that its tools can work there. If access fails, stop that writer rather than redirecting it to the original folder.

Writers verify their own result and hand back evidence. The coordinator stops writers before integration, checks the changes against their starting state and previews their effect on the current destination. Return edits as uncommitted changes unless the user requested commits. Integrate one result at a time, preserving unrelated work. Resolve conflicts in isolation and verify the combined behavior in the destination.

## Keep recovery possible

Before releasing a checkout, confirm its identity and ownership, that no writer still uses it, and that its edits, private commits, snapshots and required artifacts are recovered or intentionally disposable. An empty diff is not enough. If recovery fails or ownership is uncertain, keep the checkout and report its location and the unresolved work. Never prune other sessions as routine cleanup. Remote transfer, publication and deletion of user work each require their own authorization.
