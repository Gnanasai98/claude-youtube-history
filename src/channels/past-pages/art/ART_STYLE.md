# Past Pages house art style

This is the house art style for every Past Pages video. The engine reads its tokens from `src/video/engine/src/Paper/style.ts`, which mirrors this file, and its rig from `src/video/engine/src/Paper/Peasant.tsx`. If this file and the code disagree, change both together.

- **Reference:** `character-sheet-peasant.png` in this folder.
- **Comparison:** `sheet-vs-rig.png` shows the sheet beside the engine rig.
- **Look in one line:** chunky papercraft cartoon characters with huge white eyes, standing in low-poly pop-up dioramas that fold up out of an old book, lit warm by lanterns and sunsets, with a soft amber rim glow on everything.

Everything is drawn in code. There is no AI image generation and no stock footage.

## 1. Palette

### Sheet swatches (sampled from the sheet, left to right)

| # | Name | Hex | Used for |
|---|---|---|---|
| 1 | skin | `#FDB46F` | Lit skin |
| 2 | tan | `#D28E56` | Skin shade, tunic shade |
| 3 | brown | `#67351C` | Leather: strap, satchel flap, boot shadow, lacing |
| 4 | dark | `#422214` | Hair, deep shadows |
| 5 | red | `#8B2012` | Cape: the brand red |
| 6 | glow | `#FDC265` | Rim light, lanterns, the hero-object halo, emphasis marks |

### Working shades

| Token | Hex | Token | Hex |
|---|---|---|---|
| line (outline ink) | `#2A140A` | tunic | `#E8B47E` |
| skinShade | `#E39A5C` | tunicShade | `#CC9160` |
| eyeWhite | `#FFF3DF` | tunicCuff | `#F2C691` |
| pupil | `#1E0F07` | capeLight | `#A9361D` |
| brow | `#3A1C0E` | capeShade | `#661408` |
| blush | `#F28A6A` | shorts | `#4E2B18` |
| mouth | `#5A1A10` | boots | `#8E5733` |
| tongue | `#E0675A` | bootsCuff | `#A8693E` |
| hairMid | `#5A2E19` | belt | `#55290F` |
| hairRim | `#E0954E` | brass (buckle) | `#E9A85A` |
| bg (sheet black) | `#0F0D0F` | | |

### Rules

- Outlines are warm near-black `#2A140A`, never pure black.
- Line weight is 3.5 units at a character height of 825, about 4 px at 1080p. Keep it constant at every distance.
- There is one accent, the glow `#FDC265`. Only the hero object, key numbers and rim light get it. Red `#8B2012` is the second colour, for capes, banners and wax seals.

## 2. Characters

The main character is **the Past Pages peasant**, built to the approved sheet.

- **Proportions.** The head is about 40% of total height, with the face as wide as the shoulders. The legs are short and the boots chunky.
- **Hair.** Messy and spiky, in layers:
  - a back mass behind the ears;
  - spiky locks out to the sides;
  - bangs falling over the forehead;
  - two-tone strands and an amber rim highlight on the top locks.
- **Face.**
  - Huge white oval eyes that nearly touch, with small dark pupils sitting slightly inward.
  - Thick dark short brows.
  - Round ears on both sides.
  - A tiny nose tick and a small mouth.
  - Blush only when the character is happy or shocked.
- **Clothes.**
  - A tan tunic with a V-neck and cross lacing.
  - Short sleeves with a rolled cuff.
  - A dark belt with a square brass buckle.
  - A strap running from his left shoulder to the satchel on his right hip.
  - Dark brown shorts and chunky brown boots with a cuff.
- **Cape.** A red cowl wraps the shoulders and is knotted on his left. Behind him it falls in a jagged, torn hem to below the knee, lit on the left edge and shaded on the right.
- **Rim light.** A warm amber glow outlines the whole figure: `ART.rimCss`. Turn it off only for small background extras.
- **Expressions.** Each one changes the brows, eyes and mouth together:
  - **neutral:** the default.
  - **angry:** brows in a hard V, lids cutting into the eyes, a small frown.
  - **shocked:** bigger eyes with tiny pupils, raised brows, an O mouth with a tongue, blush, and three glow "surprise" ticks.
  - **smug:** heavy flat lids, pupils low, one brow up, a sideways smirk.
  - **happy:** eyes closed as arcs, an open smile, blush.
- **Supporting cast.** Use the same rig and swap the `look`: tunic, cape colour and helmet. Bologna and Modena soldiers already exist. Real historical people get one signature item plus a name plate, never a realistic likeness.
- **Idle life.**
  - Blink about every 3.2 s, and never on frame 0.
  - A slight cape sway.
  - Each line of a character's dialogue gets one small arm gesture.

### Still to build (needed before skits with characters facing each other)

- 3/4, side and back views of the rig.
- Extra expressions: thinking, sad, deadpan and panic, plus symbol marks (sweat drop, anger mark, sparkles).
- Poses: pointing, holding, walking, shrugging.

## 3. Sets

- **Pop-up diorama on a book page.** Every location stands on an open book. The page surface is the ground, and the set layers fold up out of the page as paper standees.
- **Low-poly papercraft.** Mountains, towers, walls, pines and houses are built from flat polygons:
  - every shape has two tones, a lit facet and a shaded facet;
  - every shape has an ink outline;
  - snow caps and roofs are separate cut pieces.
- **No bare surfaces.** Every wall or floor gets a drawn pattern, such as stone courses, planks, ruled page lines or brick, in lines one tone darker than the fill.
- **Props are specific objects,** never boxes: a wooden bucket with iron bands, a stone well, a wax-sealed letter.
- **Lettering lives in the world.** Hanging paper tags in Special Elite, chapter pages in Cinzel, and signs on posts. There are no running captions.
- **Fonts:**
  - Cinzel 700/900 for titles and chapter pages;
  - Special Elite for tags and documents;
  - Poppins only for interface elements.

## 4. Lighting and grade

- **Mid-to-dark overall,** lit by drawn light shapes:
  - a lantern radial glow;
  - a sunset sun disc with a halo;
  - a warm pool behind the subject.
- **Every frame** gets a vignette and a light paper grain.
- **Grade by location:**

| Location | Grade |
|---|---|
| Sunset or triumph | `#2B1E3F` to `#7A3A4E` to `#E2763A` to `#F3B45A` |
| Dusk or calm | `#22344A` to `#4E6378` to `#D98A55` |
| Night or secrecy | `#13192B`, `#1A2751` |
| Interior or crypt | `#2A211C` stone with a lantern |
| Desk (the book) | `#24140C` to `#3A2214` wood |

- **Hero object.** The one object the episode is about (the bucket, for example) gets a glow halo whenever it is on screen.

## 5. Brand signatures

These are what make Past Pages look like no other channel:

1. **The book.** Every video opens on an old book on a desk, and the cover reads PAST PAGES. It closes the same book at the end.
2. **Pop-up scenes.** Each scene folds up out of the page.
3. **Page-turn transitions** for chapter changes and list items. Plain cuts happen inside a chapter.
4. **Red wax seals** for dates, list numbers and verdicts. They slam in from 1.7 times their size to full size, with no bounce.
5. **Hanging paper tags** for places and names. Each drops on a string and swings like a damped pendulum.
6. **Amber rim glow and floating dust sparks,** used as an effect in about a third of scenes, not every scene.

## 6. Changing the style

Change one thing at a time. Render the same test clip and show a before/after. Update this file and `style.ts` only after the owner has approved the change.

## 7. Borrowed from the friend's documentary skill (art rules the owner marked optional)

These rules are adopted because they suit the papercraft look. The skill's stick-figure characters, no-ears heads, flat-colour heads and yellow-green accent are **not** used.

- **Every beat is a complete place:** a floor (the page), a backdrop and 3 to 6 story props. A character never stands in empty space.
- **Sets:** at least 4 layers (back, mid, cast line, foreground), so push-ins spread them. Blur the foreground layer 4 to 8 px.
- **Ground:** outdoor ground gets detail: paths, grass tufts, page lines, shadows.
- **Light is drawn as shapes:**
  - a lamp disc 20 to 25% of frame width;
  - a warm floor pool 30 to 35% wide;
  - diagonal window bands;
  - hard-edged beams.
- **Brightness:** mean frame brightness of 90 to 110 out of 255.
- **Vignette strength:** 15% at the corners in bright scenes, 35% in mid scenes, 60% in dark scenes.
- **Dark scenes:** background between `#0A0C18` and `#2A1D15`, with faces kept bright.
- **Grade changes hard at each cut.** It applies to the characters too.
- **Contact shadow:** a flat ellipse under each character, 1 to 1.5 body widths wide, offset away from the key light (25% black outdoors, 40% indoors).
- **Lettering:** at least 4 in-world signs, tags or documents per minute.
- **Living details:** drifting clouds, flickering windows, swaying banners.
- **Maps:** parchment land with an ink outline. The one relevant region is in a flat saturated colour. A pin drops and an inked route draws in about 1 s.
