# /script and /revise: researched, reviewed script

Folder: `DIR = $PP_WORKSPACE/scripts/<slug>/` (from `python pp.py status`). Placeholders in
`roles/*.md`: `{DIR}`, `{TITLE}`, `{N}`, `{CHANNEL}` = `src/channels/<ch>/`, `{CHANNEL_NAME}`.

## /script (cheap mode, default)
1. `python pp.py status` -> must be at `picked`. Read `brief.md` for title, length, word budget, and
   `hooks.md` if `/hook` was run (use the variant the owner picked).
2. **Research:** one sub-agent runs `roles/researcher.md` -> `factsheet.md` (keep it under ~1,500 words
   of facts plus sources). The main session reads only its 5-line summary.
3. **Outline:** `roles/outliner.md` -> `outline.md`.
4. **Write:** `roles/writer.md` -> `draft_v1.md`. Then run `python pp.py stats` (writes `stats_v1.json`:
   word count, sentence lengths, architecture markers, banned phrases). Fix any flag that is purely
   mechanical (length, banned phrase) before review.
5. **Review:** one fresh sub-agent runs `roles/combined_reviewer.md` -> `review_v1.json`.
   (Full review, only if the owner asks: `fact_checker.md`, `retention_editor.md`, `style_editor.md` in
   parallel, merged into `review_v1.json`.)
6. **Revise once** if the verdict is "revise": writer makes `draft_v2.md`, `pp.py stats`, review again.
   Stop after one round unless the owner asks for more.
7. **Deliver:** copy the last draft to `script.md` with a header table (Version, Length, Lineup, Reviews,
   Open issues, Pronunciation), then the body after a `---` line, then `## Sources`.
   Run `python pp.py stage <slug> script_review`. Send the path, the scorecard line and open issues.
   Do not paste the script. Stop (gate 3).

## /hook [title]
Upstream's hook writer, for the picked episode. Read `references/hook.md` and the cold-open rules in the
channel's `style_guide.md` (its Story architecture wins: belief hook, contradiction in sentence two, the central
question, no banned phrases, only facts from `factsheet.md` if it exists). Write 5 variants to
`{DIR}/hooks.md` with upstream's ratings (drop-off risk, traffic source) and your pick. No stage change.
The owner replies with a number; the next writer pass (`/script` or `/revise`) uses that hook as the opening frame (belief and contradiction).

## One-off script (no episode)
If the owner asks for a script outside the pipeline (another channel, a test), follow
`references/script.md` with `references/retention-scripting-guide.md`, still applying the channel's
honesty rules. Write `$PP_WORKSPACE/growth/<date>-script-<topic>.md`. It is not an episode: to make it
a video, `/pick` the title and run `/script`.

## /revise <notes>
Writer pass on `script.md` with the owner's notes -> `draft_v{N+1}.md`, `pp.py stats`, combined review
(fact checks at least), then deliver as in step 7.

## Rules
- The channel's `style_guide.md` (Story architecture, Script DNA, honesty rules, banned list) is the structure and the
  voice. It wins. Every script is built on its Story architecture; `references/story-architecture.md` has the worked example.
- Upstream's `references/script.md`, `hook.md` and `retention-scripting-guide.md` are merged into the roles
  as listed in `references/upstream-merge.md` (60% re-hook, retention risk map, hook variants). Read that
  table, not the long guides, unless a role asks for them. The style guide wins where they differ.
- Every date, number, name and quote is sourced this session; the source list goes under the script.
  When sources disagree, use the majority figure and tell the owner.
- Real quotes under 15 words with the speaker named. Skit lines are clearly comic and spoken by generic
  characters, never invented words for a real named person.
- Counterfactual ("What if...") mode is off unless the owner asks.

## Production markup (not read aloud; `src/core/markup.py` strips it)
- `[SCENE: …]`
- `[CARD]`, the punch line, shown on a dark page card.
- `[CHAPTER: 3 to 6 words]`
- `[TITLE]`
- `[STAMP: 1325 · Modena]`
- `[QUOTE: Name, role]`
- `[LOOP]`, `[PAYOFF]`, `[MYSTERY]`: the open loop, its answer, and each module's mystery question.
- Skit lines start with "- ".

**Facts.**
- Every date, number, name and quote is sourced this session, and the source list is delivered under the script.
- When sources disagree, use the figure most of them share and tell the owner.
- Real quotes are under 15 words, with the speaker named.
- **Skits are clearly comic.** Their lines are spoken by generic or unnamed characters, such as "a Bologna soldier" or our peasant. Never put invented words in a real named person's mouth.
- **Counterfactual mode** ("What if…") is off unless the owner asks. When it is on, there is one declared invention, with switch phrases each time the script moves between real history and the invention.
