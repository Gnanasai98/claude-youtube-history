# Past Pages video rules

Channel-specific look and motion rules used by `src/storyboard/` and `src/video/`. The art itself is specified in `art/ART_STYLE.md`.

## Pace menu

Per the friend's skill, which the owner adopted for camera and animation. The default is **Fast**.

| Pace | Average shot | Camera |
|---|---|---|
| **Fast (default)** | 2.3 to 2.9 s; 27 to 40 cuts a minute in the first 30 s, then 20 to 22 | Push-ins, pans, punch-ins, a few whip-pans |
| Standard | about 3 s | A mix of floating moves and cuts |
| Calm | 4 to 5 s | Long floating moves |

## 5a. Cast sheet

List every recurring character and the extras each chapter needs, and build them as `look` variants of the house rig. Render one sheet with:
- each main character large;
- the expressions;
- extras in a line-up;
- the hero object.

Check that every face has its eyes open and a mouth.

## 5b. Beat table and storyboard

The beat table has one row per beat:
- start and end time;
- the words covered;
- shot type;
- set and grade;
- cast, with expression, pose and facing;
- hero prop or metaphor;
- on-screen text;
- motion or build;
- effect, or "none", with its purpose;
- camera move and the word it lands on;
- transition out.

**Shot vocabulary:**
- story scene;
- skit (2 to 3 characters facing each other);
- literal metaphor (the idea built as an object);
- hero-object shot;
- chapter title (big orange title over the chapter's first shot);
- crowd wide (20 to 46 extras, high angle);
- insert (one object on a patterned wall, or a top-down document);
- map (parchment style, a pin drop and an inked route);
- triptych.

**On-screen text:**
- Never restate the narration.
- Almost none: chapter titles and thought-bubble icons only (`art/ART_STYLE.md` §4).
- Never at bottom centre.

**Rhythm (adopted from the skill, section 5.3):**
- Something new about every 1 to 1.5 s.
- A staged object build every 8 to 12 s, finishing on its word. Builds include props dropping in, a crowd gathering, and characters walking into frame.
- Black or dark cards: 3 to 5 in the first minute, then one every 20 to 40 s.
- Holds over 5 s must contain 2 staged events.
- Holds are never back to back.

## Camera and animation rules (adopted)

the owner decided on 30 Nov 2026 that we follow the friend's skill for camera and animation. These sections of the reference documentary skill (kept outside this repo; set `PP_CAMERA_REF` to its path) are our rules, word for word:

- **5.3 Rhythm:** shot-length budget, intro recipe, shot vocabulary, earned close-ups, cards.
- **5.4 Motion:** idle life, talking mouths, walking, prop entries, staged builds, repeats and counters, impact shake.
- **5.4a Effects:** creative rules, budgets, choosing by tone.
- **5.5 Camera:** default view, move menu, three timings rotated, WIDE/HERO/FOLLOW/STILL, one continuous move with no stop-and-go, cuts in dialogue, groups stay wide, dolly-throughs, the Fast pace toolkit, the approved angle list, framing rules.

**Our adaptations (the only differences):**

| Skill rule | Past Pages version |
|---|---|
| Designed transitions: 4 to 6 per 2 min, otherwise hard cuts, no cross-fades | Same: whips, zoom-throughs and dolly-throughs inside the 2.5D world, 4 to 6 per 2 min. Everything else is a hard cut. No page turns. |
| Prop entries: slide, drop, grow, slam or switch on; never scale up from nothing | Same list. Props drop in on the beat in the world (`drop` in `World.tsx`). |
| Black text cards in Caveat | Not used. Ideas go in thought bubbles with icons; facts are spoken, not captioned. |
| Date or place stamp on a yellow tag | Not used. A date or place goes in the chapter title or the narration. |
| Title card in cream brushed caps over a live scene | The big orange extruded Cinzel title over a live scene (`art/ART_STYLE.md` §4). |
| Chapter card: silent black, 2.1 s | **Chapter title:** a big orange extruded title such as "Nº 7 · THE TUG-OF-WAR" popping in over the opening shot of the chapter. |
| Showpiece 3D: at most 2 per video (Three.js) | Not used (no GPU here). The 2.5D CSS world with a moving camera carries the depth. |
| Hero object with an accent colour halo | The hero object sits in the warm key light (lantern, candle or fire) of its scene. |
| Elevation set framing, floor line at 58 to 68% | Same: the world's floor runs to the horizon, with the horizon at 58 to 68% in eye-level shots. |
| Characters: 4 views, facing, staging clearance | Adopted. The sheet rig is 3/4 view and flips to face left; side and back views are still to build. |
| Music only if the user supplies it | We use our own music bed, mixed at least 18 dB under the voice. |

## Improving the look

Change one major thing at a time. Render it on the same test clip and show a before/after. Update `art/ART_STYLE.md` only after the owner confirms the change.
