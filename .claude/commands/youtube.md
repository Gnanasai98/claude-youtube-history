---
description: Upstream-style alias, /youtube <audit|seo|script|hook|thumbnail|strategy|calendar|shorts|analyze|repurpose|monetize|competitor|metadata|ideate> [args]
---

Upstream compatibility. Take the first word of "$ARGUMENTS" as the sub-skill and run our command of
the same name with the rest as its arguments: read `.claude/commands/<name>.md` and do exactly that.
`script` maps to `/script` (the gated pipeline; a one-off script without an episode follows the
"One-off script" section of `src/script/SKILL.md`). If the word is not one of those 14, list them and stop.
