# Shorts and repurposing: /shorts /repurpose (secondary format)

Shorts are cut-downs of long videos. Read `src/core/references/upstream-map.md` first, then only the
reference the command names. Nothing here changes the long video's stage or uploads anything.

| Command | Follow | Writes |
|---|---|---|
| `/shorts [slug or topic]` | `references/shorts.md` + `references/shorts-playbook.md` | `scripts/<slug>/shorts_plan.md` |
| `/repurpose [slug]` | `references/repurpose.md` + `references/repurposing-guide.md` | `scripts/<slug>/repurpose_plan.md` |

Rules:
- Pull lines and facts only from the approved `script.md` and its `factsheet.md`; the channel's
  honesty rules and `style_guide.md` still apply. A Short script is 150 words or less.
- `/repurpose` plans cuts from the long video (timestamps from `timings_sentences.json` when it exists);
  cross-platform posting is the owner's job, never automatic.
- A Short that should be made for real goes through the normal pipeline: `python pp.py pick "<title>" --min 1`,
  then `/script`. The engine's `Short` composition (1080x1920, `src/storyboard/examples/short-episode.json`)
  renders vertical videos.
- Send the path and a 3-line summary. Stop.
