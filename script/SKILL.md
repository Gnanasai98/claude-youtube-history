# /script and /revise: researched, reviewed script

Folder: `DIR = $PP_WORKSPACE/scripts/<slug>/` (from `python pp.py status`). Placeholders in
`roles/*.md`: `{DIR}`, `{TITLE}`, `{N}`, `{CHANNEL}` = `channels/<ch>/`, `{CHANNEL_NAME}`.

## /script (cheap mode, default)
1. `python pp.py status` -> must be at `picked`. Read `brief.md` for title, length, word budget.
2. **Research:** one sub-agent runs `roles/researcher.md` -> `factsheet.md` (keep it under ~1,500 words
   of facts plus sources). The main session reads only its 5-line summary.
3. **Outline:** `roles/outliner.md` -> `outline.md`.
4. **Write:** `roles/writer.md` -> `draft_v1.md`. Then run `python pp.py stats` (writes `stats_v1.json`:
   word count, sentence lengths, Script DNA positions, banned phrases). Fix any flag that is purely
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

## /revise <notes>
Writer pass on `script.md` with the owner's notes -> `draft_v{N+1}.md`, `pp.py stats`, combined review
(fact checks at least), then deliver as in step 7.

## Rules
- The channel's `style_guide.md` (Script DNA, honesty rules, banned list) is the voice. It wins.
- `references/retention-scripting-guide.md`, `hook.md`, `script.md` are upstream's generic guides; use
  them only for ideas the style guide does not cover.
- Every date, number, name and quote is sourced this session; the source list goes under the script.
  When sources disagree, use the majority figure and tell the owner.
- Real quotes under 15 words with the speaker named. Skit lines are clearly comic and spoken by generic
  characters, never invented words for a real named person.
- Counterfactual ("What if...") mode is off unless the owner asks.

## Production markup (not read aloud; `core/markup.py` strips it)
- `[SCENE: …]`
- `[CARD]`, the punch line, shown on a dark page card.
- `[CHAPTER: 3 to 6 words]`
- `[TITLE]`
- `[STAMP: 1325 · Modena]`
- `[QUOTE: Name, role]`
- Skit lines start with "- ".

**Facts.**
- Every date, number, name and quote is sourced this session, and the source list is delivered under the script.
- When sources disagree, use the figure most of them share and tell the owner.
- Real quotes are under 15 words, with the speaker named.
- **Skits are clearly comic.** Their lines are spoken by generic or unnamed characters, such as "a Bologna soldier" or our peasant. Never put invented words in a real named person's mouth.
- **Counterfactual mode** ("What if…") is off unless the owner asks. When it is on, there is one declared invention, with switch phrases each time the script moves between real history and the invention.
