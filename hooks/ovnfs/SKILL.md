---
name: ovnfs
description: Use ovnfs for independent local Codex workspaces and recover only this task's changes.
---

# Local Codex checkouts

Use the current folder for ordinary edits and read-only work. Honor explicit requests for a Git worktree or another backend. For parallel writers or a disposable experiment, prefer one ovnfs checkout per independent writer.

## When ovnfs is missing

Check PATH again before asking. Reuse a working install, including one installed since the hook ran. Respect explicit backend choices, previous refusals and environments that cannot install software.

When parallel edits first require separate local workspaces, ask once in the user's language. Lead with independent source checkouts like Git worktrees. Explain that a Copy-on-Write virtual filesystem can also reuse dependencies and build caches, then name the tool and explain what accepting installs. For Japanese, ask “Git worktree のように、並列作業ごとにソースコードを含む独立した作業ディレクトリを作りますか？ Copy-on-Write 対応の仮想ファイルシステムで、変更を作業ごとに分けながら、依存パッケージやビルドキャッシュも再利用できます。 使う場合は、この環境に ovnfs をインストールして動作を確認します。” Treat this as one decision covering both installation and use. If the user already requested installation, proceed without asking twice. While awaiting a decision, continue independent work.

- On approval, check the host OS and the [official install instructions](https://github.com/stencil-hq/ovnfs#install). Use the official user-level installer for that OS. Verify `ovnfs version` and `ovnfs status` before assigning writers. Refresh command lookup or use the installed absolute path if PATH is stale. Do not install system drivers or change services without separate authorization.
- On refusal, do not ask again in this conversation. On refusal or setup failure, continue with a permitted Git worktree or serialize edits. Report any setup failure briefly.

## Before editing

- Reuse the workspace already assigned to this task. Check `OVNFS_CHECKOUT`, `git config --get ovnfs.checkout` or `ovnfs source` for an existing checkout. Avoid nesting checkouts or duplicating a Codex-managed worktree.
- From the original project root run `ovnfs --json new --name codex-<task>-<unique-suffix>`. Keep the returned checkout name, id, path and source root with the task. Never adopt another session's checkout on a name collision. The default includes local edits. Use `--rev HEAD` only for a clean committed baseline.
- Pass the returned path explicitly to each command, editor and delegated writer. Verify the working directory and write permissions first. A hook cannot relocate a Codex session or expand its sandbox. If the mount is unavailable, use a permitted Git worktree or serialize the edits. Never silently run parallel writers in the same folder.
- Check `ovnfs explain target/` when Rust cache reuse matters. Keep build outputs inside the checkout. Avoid rebuilding shared inputs in the source during parallel builds. Filesystem isolation does not contain processes or absolute paths.

## Return and release

1. Wait for writers to finish. Test in the checkout and review `ovnfs diff NAME -p`. Check private Git status and commits separately. Return to the original folder before integrating.
2. For requested edits, preview `ovnfs apply NAME --dry-run`, then use `ovnfs apply NAME --atomic` for a clean merge. Use `ovnfs land NAME` only when asked to integrate commits. Integrate one writer at a time and verify the resulting source changes and tests. On conflicts or failed recovery, retain the checkout and report its name and path.
3. Remove only a checkout created by this task after confirming its work is recovered or explicitly disposable, including private commits and any needed local files. Match its id with `ovnfs --json ls` and run `ovnfs rm NAME --if-id ID`. If identity is uncertain or removal fails, report what remains. Never force removal or delete mount directories directly.

For a cleanup request, preview `ovnfs ls .` and `ovnfs prune . --idle 7d --no-diff --dry-run`. An empty diff does not protect private commits. Leave other sessions' checkouts, including OMP sessions, alone unless explicitly asked to clean those up. Never run a bulk prune as routine task cleanup.
