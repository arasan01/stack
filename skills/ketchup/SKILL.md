---
name: ketchup
description: "Help the user return to work in this chat after a break. Recover the goal, last confirmed state and next safe move in text, even if nothing changed. Use for skill:ketchup. Do not resume the work yourself."
---

# Ketchup

Help someone who has forgotten the conversation pick up the right task. A good reply lets them act correctly, or know to do nothing, without scrolling back. Stay read-only. Don't restart a job, change files, publish, send a suggested reply or treat this request as approval. Use only this conversation and read-only checks of work it identifies. Don't create a checkpoint.

## Find the work, not a message boundary

Start with the task the user names, otherwise the active or most recently finished work. Trace the latest event back to the outcome the user wanted. A short reply, a failed check, an interruption or another ketchup request doesn't start a new task. Keep independent threads separate. Include every outstanding user decision, even on an older thread, and preserve required details from a calling workflow.

Recover what the user chose and why, their latest correction, the last confirmed effect and the first unfinished step. Distinguish an obstacle from the goal. Check later messages for work already done, rolled back, superseded or stopped. A plan isn't a result. A successful retry of a subset isn't a full check. Preserve the scope of permission: approval of a preview doesn't grant publication. Never turn a conditional request about this task into a standing rule for future work.

Use visible evidence first. If context was shortened, recover only the missing parts from this session. Give a useful partial answer if possible; identify gaps instead of guessing. If the task itself is unclear, ask the smallest question that distinguishes the possibilities. In an empty chat say there's no work here to pick up and stop.

## Give the user a way back immediately

Before any remote lookup, long history search or media work, send the useful part you already know as a visible message, not a promise to investigate. Name the goal, where it stood and what the user should do or avoid. Mark volatile facts as last known and name any check needed before acting. Don't recommend execution on stale evidence. If the answer is already sufficient, make it the final reply.

Check the opening sentence against the evidence. Report checks, readiness, permission and execution separately when they differ. “No checks failed” proves neither “ready to merge” nor “awaiting only approval”, even at the time of the check. If readiness wasn't established, say so up front.

Then check only facts that could change the next move, such as whether a job ended or a PR already merged. Use the owning source. Don't wait for a running job to finish. If unavailable, say what remains unknown and give the safe next check. Correct the earlier message explicitly if needed. Keep the final answer usable on its own. On hosts with only one delivery, give the safe text answer without blocking on slow checks; never claim an early delivery that the host can't make.

## Choose the next move

Use the distinction that matters for each thread, not a checklist of labels:

| Situation | What the user needs |
| --- | --- |
| Work is running | Who or what is still working, what result to watch for, and that no reply or duplicate launch is needed. Silence alone doesn't prove it's running. |
| Finished | The confirmed outcome and where to use it. Say no action is needed. Don't invent another assignment. |
| A choice is open | The question, recommendation and consequence of each live alternative that could change the choice. Don't reopen settled options. |
| Execution needs approval | The exact action, target, prerequisites, effects and any irreversible consequence. Separate readiness from permission. Offer a way to hold off. |
| Stopped or failed | What blocked progress, what survived, who can unblock it and the first safe recovery step. Distinguish a stopped attempt from a retry already underway. |

**Decide who owns the next step before drafting a reply.** If a job or monitor was already handling it, an unavailable live result does not transfer that work to the user. Say “No reply needed. Last seen watching the existing run; the result is unknown.” Don't ask them to check, send a message or restart anything unless there's evidence they must intervene. For finished work, name the user's original purpose and what they can now do with the result. Say no reply is needed. In either case omit suggested commands for that thread.

When input is needed, offer a natural reply the user can send as written. Name the target. **Stop the suggestion at the first unmet prerequisite.** If current status is unknown, suggest checking it, never “check and merge if green”. If review found a defect, suggest fixing and verifying it, not shipping. “I want to merge” states a goal, not approval. Don't ask again for approval already given. If the next step belongs to the agent but nothing is running, offer a continuation request rather than implying automatic progress.

## Make the answer easy to scan

Write in the user's language. Open with a concrete sentence they could act on if they stopped reading there. Skip generic headings, progress inventories and closing disclaimers. Don't list brainstormed alternatives unless they are still contenders. Keep all unresolved issues and decision-critical evidence in view. Put optional history or checks behind a link or in expandable detail. Use a capture or diagram only if it helps recognition. Don't fabricate a screen. Repeat a critical fact where forgetting it would cause a mistake.

For example, after “retry those”, a complete answer might be: “You wanted all contacts imported. The three rejected files loaded on retry, but the total hasn't been reconciled. To continue: ‘Compare the imported contacts with the source list without importing again.’”
