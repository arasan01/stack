---
name: resume
description: "Resume the current session after compaction. Recover the user's intent, corrections and next authorized step from this conversation before continuing. Use for skill:resume or when context was compacted mid-task."
---

# Resume the current session

Recover your own working context. Stay in this conversation. For a search across past sessions use `skill:recall`; to help the user pick up this task without continuing it yourself use `skill:ketchup`.

1. Read the original request for the unfinished task and the user's later corrections, including messages after compaction. Start with the retained turns. Use the summary to locate gaps, not as proof of what the user asked for.
2. If a decision is missing, retrieve only the relevant turns from this session. Never substitute the most recent chat. If you cannot identify or access this session, rely on the visible turns.
   - **OMP:** Use `read` on `session://<id>?turns=3-5`, replacing the ID and turn range with those of the missing exchange.
   - **Codex:** Read the current thread. If the client exposes a history tool, request the missing turns by this thread's ID.
   - **OpenCode:** Pipe `opencode session export <id>` for the supplied current session ID through a local filter. Return only the relevant excerpts.
3. Check what the user wanted to accomplish and why. Distinguish their stated reasons from your assumptions. Compare the last confirmed result with the current artifact or task state. A planned action is not a completed one.
4. Continue only when you can explain how the next unfinished step serves the goal and fits the latest authorization. Honor pauses, changes of direction and stopping points. If a missing or conflicting fact would change the action, ask one focused question. Otherwise pick up where you left off without a recap or repeating completed work.
