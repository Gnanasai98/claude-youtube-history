# Past Pages style guide (long-form)

The voice is drawn from the channel's two best long videos: "7 Disturbing Jobs People Were Paid to Do" and
"The Most Ridiculous Things Prisoners Built to Escape!!" (full text in style_refs/). The story architecture is drawn
from the owner's breakdown of a high-retention shipwreck documentary (see `src/script/references/story-architecture.md`).

## The promise
Big history, simple stories. Weird and dark history told through **real, named people** in **specific moments**,
in words a 12-year-old follows and an adult still enjoys. Never gory for its own sake, never sensational.

## Length and pace
- Length is chosen at the gate (see `src/ideas/SKILL.md`, length menu): 8 min = 1,200, **10 min = 1,500 (default)**, 12 min = 1,800 words, each plus or minus 5%. If no length was chosen, aim for 1,250 to 1,700.
- 5 to 8 story modules for a list title, or 3 to 5 longer stories for a "things people did" title.
- Each module is 150 to 300 words.

## Story architecture (every script; added 12 Dec 2026)
A video is **one investigation, told as many small stories**. It opens one question and every story answers it with a
**different hidden mechanism**. Worked example and fill-in templates: `src/script/references/story-architecture.md`.

**A. Frame (first 100 to 250 words)**
1. **Belief hook.** Sentence one states something the viewer already believes ("Most people think a ship sinks because something tears a hole in it.").
   Sentence two contradicts it ("Some of the deadliest sinkings began with no hole at all."). No scene, date or name before it.
2. **Central question.** The contradiction leaves one question the whole video answers ("Then what sinks them?"). Say it, or make it obvious.
3. **The first module starts at once** and is the first proof of the contradiction. `[TITLE]` lands after its takeaway or its trigger.
4. **Promise** in one line: how many stories and why they matter ("Seven weapons. Seven different reasons an army said yes.").
5. **Open loop.** Before the end of module two, plant one fact-based question that only someone who hears every story can answer,
   marked `[LOOP]` ("Only one of these weapons won its fight. By the end, you'll know which."). The ending answers it.

**B. The story module (all eight steps, every module)**
1. **Scene:** where and when, with a `[STAMP]`, a named person and one filmable image. Put the viewer inside it.
2. **Expectation:** why it seems safe, normal or clever ("She was built for ice, with a strengthened bow.").
3. **Trigger:** the unexpected event.
4. **Escalation:** a line of hope, then the line that breaks it ("Rescue ships race toward her. Then the signal stops.").
5. **Human stakes:** what happens to the people, in specific numbers.
6. **Mystery question,** marked `[MYSTERY]`: "Why didn't her strong bow save her?" This is the switch from feeling to understanding.
7. **Explanation:** the hidden mechanism in plain words, with one everyday, drawable analogy (a knife into bread from the side).
8. **Takeaway:** one line that squeezes the explanation into an image ("Even a ship built for ice can't push aside a mountain.").
Steps 1 to 5 are the emotional half, 6 to 8 the intellectual half. Every module has both, in that order, unless its opening type (C) starts with the mystery.

**C. Variation**
- **One mechanism per module.** Each reveals a different cause or reason; no two neighbours share one. The outline names it in a line.
- **Vary the openings.** Types: "you" in the scene, a named person in the scene, the mystery first, the aftermath first, a number first, an eyewitness, a paradox.
  No two neighbours open the same way, and no type opens more than a third of the modules.
- **Order for escalation:** the strongest proof of the contradiction first, a dip allowed in the middle, the best two last.
- **No countdown narration** ("Number seven, ...") unless the owner asks. Chapters still carry a number in the file.

**D. Transitions.** Each module after the first opens with one or two lines that close the last mechanism and challenge the next assumption:
"So far, the sea did the sinking. Sometimes the crew does it on purpose." · "You might think icebergs belong to the age of steam. This happened in nineteen fifty-nine." · "You'd think a ship is safe from fire. She's surrounded by water."

**E. Retention layer**
- **Selective "you":** one to three sentences that put the viewer in the scene ("You wake up to smoke in the corridor."), in about half the modules. Never two modules in a row that open with "you".
- **Contrast anchor:** set the key number against something the viewer already knows ("The Titanic took almost three hours. The Empress took fourteen minutes."), or shrink it to human size.
- **Plain science:** no jargon left undefined; every hard mechanism gets its analogy (step 7).
- **Subscribe line,** once, after an emotional beat about 60% through: "If you'd like more history told by the people who had to live it, subscribe to Past Pages."
  Next to it, a **re-hook** that makes the rest feel like the best part (it can point back at the open loop).
- **Skits and running gags are optional:** at most one short skit in every other module, only in light stories, never in a module about deaths.

**F. Ending (3 to 6 short sentences)**
1. Ask the open loop again, give a beat, then answer it, marked `[PAYOFF]`.
2. One final fact that changes how the central question looks.
3. One opinion question that invites comments ("Which of these would scare you most?").
No summary of the stories, no moral, no "thanks for watching".

## Voice
- Present tense inside scenes ("She puts a dried pea into a pipe"), past tense for wider context.
- Short sentences. One idea per sentence. Average under 14 words.
- Define every unusual word in the same breath: "a ferret, a small animal that could fit down the narrow passages rats used".
- Dry humour that comes from the facts, never jokes about victims: "30 feet under a German prison camp and you still have to change trains."
- Talk to the viewer occasionally: "Imagine...", "Picture...", "Remember who's paying the electricity bill?"
- Numbers in words a listener can hold: "about 200 men", "more than 300 feet".
- Name a source where it adds trust: "A diary records", "the historian Alison Weir says", "Henry Mayhew saw".

## Honesty rules (non-negotiable)
- Every name, date, number and quote must be in the factsheet with a source.
- Say what's uncertain: "Nobody has established whether...", "Historians still argue...", "One account says..."
- No invented dialogue. Reported speech only when a source records it.
- Legends get labelled as legends.

## Banned
"Welcome back", "In this video", "Let's dive in", "Buckle up", "You won't believe", "Little did they know",
"Fast forward", "Shocking", "Insane" in the narration (fine in titles), rhetorical-question stacks of 3 or more,
listing facts without a person attached, summary endings.

## Script DNA: voice and markup (added 30 Nov 2026, adapted from the friend's documentary skill)
These rules sit on top of everything above. Where they clash, the honesty rules win.

**Voice (tighter than before)**
- Sentence lengths:
  - median about 6 to 8 words;
  - at least 60% of sentences under 10 words;
  - at most 5% over 20, and only when listing dated facts.
- Fragments carry weight: "Thirty-eight minutes." "No backup."
- **One sentence, one picture.** Every sentence names something that can be drawn.
- **Write numbers and years as spoken,** so the voice reads them right: "thirteen twenty-five", "about two thousand men". Put the digits in `[STAMP]` and `[CARD]` tags.
- **Skits** (optional, see E): 2 to 6 deadpan lines, about 4 words each, no speaker tags, punchline last and shortest. Each line starts with "- ".
  **Skit lines are clearly comic and are spoken by generic or unnamed characters** (a Bologna soldier, our peasant, a clerk). Never put invented words in a real named person's mouth. The facts under a skit are real.
- **Real quotes:** under 15 words, speaker named, marked `[QUOTE: Name, role]`, and never mixed into a skit.

**Production markup** (none of it is read aloud, and none of it counts toward the word budget)
- `[SCENE: place; characters; action; object]` before each new visual moment, including the filmable image every module needs.
- `[CARD]` in front of the punch sentence or clause that becomes a dark page card:
  - one on the contradiction (sentence two);
  - 3 to 5 in the first minute;
  - then about one every 20 to 40 seconds, often on a takeaway or contrast anchor.
- `[TITLE]` once.
- `[CHAPTER: 3 to 6 words]` before each module (after the title for the first).
- `[LOOP]` before the open-loop line, `[PAYOFF]` before its answer, `[MYSTERY]` before each module's mystery question.
- `[STAMP: 15 NOV 1325 · MODENA]` for date and place tags.
- `[QUOTE: Name, role]` before a real quote.

**Counterfactual mode** ("What if…") is off unless the owner asks for it. When it is on, the script rests on one declared invention, with a plain switch phrase each time it moves between real history and the invention. The ending must not rewrite real outcomes.
