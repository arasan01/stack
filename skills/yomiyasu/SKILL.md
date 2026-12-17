---
name: yomiyasu
description: "Draft, revise or review Japanese prose for the intended reader and genre. Preserve meaning and check claims against supplied evidence. Use for skill:yomiyasu or requested Japanese writing and editing, not routine status reports."
license: MIT
metadata:
  version: "3.5.1"
---

# Yomiyasu

Work only on the requested text. For a bare invocation, use the last requested draft in this conversation, or ask for the passage. Do not search for a document to edit. For a review, report findings without rewriting. For text alone, return only the text: no files, temporary copies, check records, hooks or commentary. Keep the calling task's output format.

Read the [Japanese guide](guide.md) before writing. Its numbered chapters and steps are the sections called `SKILL.md` in the reference notes and checker messages. Resolve paths from this skill directory, not the project or a separate installation. If a read is truncated, read by heading or range.

1. Read the opening and chapter 1 through the rules on ambiguity. Use chapter 2, Steps 1 and 2 to select the genre, audience and relevant chapter 1 sections. Read the matching genre note before editing. For missing or conflicting facts, follow [fact recovery](references/fact-recovery.md) before adding or correcting anything.
2. Compare each revision with the original for subject, polarity, participants, conditions, certainty, names, dates and quantities. Check the whole passage again with Steps 3 to 5. A script finding is a prompt to inspect the sentence, not a score or permission to change it.
3. Use native tools and existing permissions. Only run the bundled Python 3 helpers as allowed in Step 3. A manual comparison is not a script run. Only edit files the user asked to change. Use chapter 3 for a requested report, outside the deliverable.

[MIT license](LICENSE) and [Unicode notice](UNICODE-LICENSE.txt)
