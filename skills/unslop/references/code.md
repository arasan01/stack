# Clean a code diff

Review the requested diff against the PR base or specified revision. For a review, cite the line and explain the risk without rewriting. For cleanup, make focused edits and preserve behavior unless the request includes a bug fix. Report unrelated defects separately. Cleanup never authorizes a commit.

Read the surrounding code and callers before removing a check. For example, a parser may already reject a missing field. Keep the check if older records can reach this path without passing through that parser.

Remove these patterns from the scoped diff:

- Comments that add no information or don't match the local style.
- Defensive checks or try/catch blocks that don't belong on trusted code paths. Preserve validation at external boundaries.
- Casts to `any` used only to bypass type issues.
- Deeply nested code that can be simplified with early returns.
- Other patterns inconsistent with the file and surrounding codebase.

Verify the affected behavior. Summarize code cleanup in one to three sentences.
