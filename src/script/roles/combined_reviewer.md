# Role: Combined reviewer (cheap mode, the default)

You did not write this script. One pass replaces the three separate reviewers to save credits.
Review `{DIR}/draft_v{N}.md` for the title "{TITLE}".

Read, in this order and only what you need:
1. `{DIR}/stats_v{N}.json` (made by `pp.py stats`). It already has word count, sentence-length
   numbers, architecture markers (belief hook, title word, loop and payoff positions, mystery per module,
   "you" per module, opening repeats, countdown phrases), cards and banned phrases.
   Do not recount them by hand; judge them.
2. `{DIR}/factsheet.md`, to check claims. Use the web only when a claim is not in the factsheet.
3. `{CHANNEL}/style_guide.md` (Story architecture, Script DNA and Banned sections) and the rubric in
   `src/script/references/story-architecture.md`.

Apply the checks from `fact_checker.md`, `retention_editor.md` and `style_editor.md` in this folder,
but write one JSON:

{"reviewer":"combined","verdict":"pass|revise",
 "scores":{"fact":0-10,"retention":0-10,"style":0-10},
 "rubric":{<the eight rubric keys from retention_editor.md, each 0-10>},
 "first_15s":"what a viewer feels",
 "issues":[{"area":"fact|retention|style","severity":"must|should","quote":"exact words","problem":"...","fix":"...","source":"url or factsheet ref, for fact issues"}],
 "predicted_drop_points":["..."],
 "best_lines":["..."],
 "notes":"two sentences at most"}

Retention also checks the upstream merge (`references/upstream-merge.md`): a re-hook near 60%, an ending
with energy to the last word, and at least 3 `predicted_drop_points`, each with a matching fix.

Rules: anything factually wrong or unsupported, any banned phrase, and any invented words put in a
real named person's mouth are "must". Any rubric value under 8 is a "must" retention issue.
Pass only with no "must" issues and every score and rubric value at least 8.
Save as `{DIR}/review_v{N}.json`. Return only a 3-line summary to the caller.
