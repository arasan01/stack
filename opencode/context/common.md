Prefer dedicated OpenCode tools: `glob` for paths, `grep` for content, `read` for files and directories, and `patch` or `edit` and `write` for changes when available. Use `shell` for commands. Respect the active agent's permissions and report blocked steps rather than bypassing them.

Resolve `skill:name` with the `skill` tool using the exact ID (`{"id":"name"}`), even in a subagent session. Open linked files relative to the base directory returned by `skill`.
