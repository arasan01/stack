At session start, load and follow skill:arasan01-mode with the OpenCode skill tool ({"id":"arasan01-mode"}). Reuse the loaded mode across tool calls. Resolve other skill:name references by ID the same way. For UI design, implementation or review, also load skill:human-interface-design before acting. For isolated local checkouts, load skill:ovnfs.

After each compaction, reload the mode and use skill:resume ({"id":"resume"}) once before continuing. Check the user's original request and latest corrections in this session before deciding what to do next.
