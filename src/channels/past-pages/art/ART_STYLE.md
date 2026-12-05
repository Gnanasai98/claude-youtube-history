# Past Pages house art style

The house look for every Past Pages video, adopted by the owner on 2026-12-05 from the video
"What Really Happened to Hanged Criminals' Bodies". The engine draws it with
`src/video/engine/src/Paper/World.tsx` (composition `WorldEpisode`, 30 fps), the character rig
`SheetRig.tsx` and the cast list `sheetCast.ts`. If this file and the code disagree, change both together.

- **Character reference:** `character-sheet-georgian.pdf` in this folder (the owner's sheet, one page
  per chapter plus recurring onlookers). `character-sheet-georgian.png` is a one-image overview.
- **Style reference:** the owner's "Stone Age" reference video; frame notes in
  `automation/compare/2026-12-05-stone-age-reference/style-notes.md`.
- **Look in one line:** flat 2D cartoon cut-out characters from the owner's sheet, standing in full-frame
  2.5D low-poly worlds with a real floor to the horizon, long cast shadows, warm firelight or cool
  daylight, and a camera that is always moving.

Everything is drawn in code. There is no AI image generation and no stock footage in the video.

## 1. Characters (from the sheet)

- **Build.** Big round head (about 40% of height), small body, 3/4 view facing right. Ear on the far
  side, eyes and nose on the near side. Sharp vector lines, so they stay crisp at any size.
- **Face.** White oval eyes with dark pupils, short dark brows, a pointed, bulb or small nose, a small
  mouth. Stubble or beard only where the sheet has it.
- **Costume.** Period clothes per character: long coat, waistcoat with buttons, white stock or falling
  collar, breeches, stockings, buckled shoes; women in dress, apron, fichu and coif. Hats per the sheet:
  tricorn, top hat, wide brim, coif, flat cap, baker-boy. Wigs: periwig, judge's wig.
- **New episodes.** The owner supplies a sheet in the same format. Each character becomes one line in a
  cast file (`SLook`: skin, hair, hat, coat colours, nose, held prop, default expression). Real people
  get their signature item and a name, never a realistic likeness.
- **Expressions:** neutral, worried, scheming, angry, shocked, smile, sad, asleep (dead or unconscious).
- **Motion.** Walk cycle with bob, arm swings with elbow follow-through, head turns, blinks every few
  seconds (never on frame 0), talking mouth on their lines, small acts (hop, nod, shake, lean, shiver).
  Bodies lie flat on tables and in coffins.
- **Outlines:** warm near-black `#2A1A12`, never pure black. Default skin `#F1C9A0`, pale (dead) `#C6CBC2`.

## 2. Worlds

- **Full-frame 2.5D sets** in CSS 3D perspective: a floor quad running to the horizon, low-poly faceted
  ridges and hills behind, fog in depth. No book page and no paper frame around the scene.
- **Cast shadows:** every character and prop throws a long soft shadow away from the scene's light.
- **Props are specific objects:** gallows, gibbet cage, coffin, dissection table, lantern, candle, spade,
  sack, skeleton, glass case, galvanic battery. Props can drop in on the beat.
- **Crowds:** wide shots of public places get 20 to 46 extras from the sheet (halve them for fast renders).
- **Scene palettes** (sky, floor, fog, key light) live in `PAL` in `World.tsx`: night graveyard, Tyburn
  at sunset, candlelit anatomy room, cottage, crypt, common, churchyard day, museum, marsh, Newgate,
  Edinburgh, theatre, bedroom, court, wall. Add a palette there for a new location.
- **Particles:** embers indoors by fire or candle, dust or snow outdoors.

## 3. Camera and pace

- Every shot moves: dolly, push-in, pan, high angle over crowds, low eye level, close-ups of head and chest.
- Fast pace by default (about 2.3 to 3 s a shot); the pace menu is in `video_rules.md`.

## 4. Text on screen

- Almost none. Chapter titles are one big orange extruded title (Cinzel 900, `#E0702A`, outline
  `#5A2410`) that pops in, for example "Nº 7 · THE TUG-OF-WAR". Long titles shrink to fit on one line.
- Thought bubbles with icons (lightbulb, question mark and so on) instead of captions.
- Fonts: Cinzel 700/900 for titles, Special Elite for documents, Poppins only for interface.

## 5. Lighting and grade

- Mid-to-dark overall, with warm light sources (lantern, candle, fire, sunset) against cool shadow.
- Vignette and light grain on every frame. Grade changes hard at each cut.

## 6. Thumbnails

Thumbnails do **not** use the video's style. The owner wants a dark, illustrated thumbnail in a
gothic graphic-novel look: deep blacks, crimson and teal grade, one warm light source, a sinister
character, 2 to 4 words of bold text. The owner generates the base image (Gemini works well);
we add or fix the text, remove generator marks, and export 1280x720 under 2 MB.

## 7. Changing the style

Change one thing at a time. Render the same test clip and show a before/after. Update this file and
the engine only after the owner has approved the change.
