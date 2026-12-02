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
- dark page card;
- chapter page-turn;
- insert (one object on a patterned wall, or a top-down document);
- map (parchment style, a pin drop and an inked route);
- triptych.

**On-screen text:**
- Never restate the narration.
- Only a place, date, name or number, in at most 3 words.
- About 8 per minute.
- Never at bottom centre.
- Prefer text inside the world: tags, signs, documents.

**Rhythm (adopted from the skill, section 5.3):**
- Something new about every 1 to 1.5 s.
- A staged object build every 8 to 12 s, finishing on its word. Builds include stack, slam seal, counter, comparison bars and drop-and-puff.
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
| Designed transitions: 4 to 6 per 2 min, otherwise hard cuts, no cross-fades | Our designed transitions are the **page turn**, used between countdown items and chapters, plus the skill's whips, zoom-throughs and dolly-throughs. They share the same 4 to 6 per 2 min budget. Everything else is a hard cut. |
| Prop entries: slide, drop, grow, slam or switch on; never scale up from nothing | Same list. Our "grow from the ground" is the **pop-up fold** (a layer folds up from the page in 10 to 20 frames), and **wax seals** use the slam (1.7 to 1.0 times size, tilted 5 to 8°, no rebound). |
| Black text cards in Caveat | **Dark page card:** near-black aged page, cream Special Elite typed on at about 19 characters per second, same timing rules. |
| Date or place stamp on a yellow tag | **Hanging paper tag** in Special Elite, which drops and swings as a damped pendulum, or a **red wax seal** for dates and numbers. |
| Title card in cream brushed caps over a live scene | Cinzel caps in cream and glow over a live scene containing the glowing hero object, then a chapter page. |
| Chapter card: silent black, 2.1 s | **Chapter page:** a page turn onto a book page with the chapter name in Cinzel, held 2.1 s. |
| Showpiece 3D: at most 2 per video (Three.js) | Not used for now, because there is no GPU in this workspace. Our "showpiece" is the **book opening and the pop-up diorama fly-in**, built in 2.5D layers with parallax. |
| Hero object with an accent colour halo | Hero object with the **amber glow `#FDC265`** halo. Glow particles appear only around it. |
| Elevation set framing, floor line at 58 to 68% | Same, applied to our pop-up sets: the book page is the floor band, and there are at least 4 layers so push-ins spread them. |
| Characters: 4 views, facing, staging clearance | Adopted. The house rig needs its 3/4, side and back views built before the first skit with two characters facing each other. |
| Music only if the user supplies it | We use our own music bed, mixed at least 18 dB under the voice. |

## Improving the look

Change one major thing at a time. Render it on the same test clip and show a before/after. Update `art/ART_STYLE.md` only after the owner confirms the change.
