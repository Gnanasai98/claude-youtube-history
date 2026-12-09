# The Else house art style: Four Inks

The owner picked this look for every The Else video, long and Short, on 2026-12-09, after seeing the 20 s Costco
sample. **The art style follows the narration.** Each line of the script is tagged by what it does, and
that tag decides which of four "inks" draws it. A moving 3D camera carries the viewer between them.

- **Approved sample:** `four-inks-frames.jpg` in this folder (16 frames). The video
  (`mixed-style-sample.mp4`) and its voice are in the project files under
  `the-else/signature-style/2026-12-09-mixed-style/`.
- **Reference code:** `sample/mix.py` renders the sample (PIL + numpy + ffmpeg). Camera: `sample/cam.py`.
  Photo treatments: `sample/fx.py`. Each ink's palette and parts: `sample/s1_ledger.py`,
  `s2_engraved.py`, `s3_noir.py`, `s4_collage.py`. If this file and the code disagree, change both.
- **Never:** a still photo behind running text. Every shot has a moving camera and at least one thing
  that animates (a line drawing itself, a counter, a falling object, a swinging tag, a stamp).

## 1. Beat tags: which ink draws which line

| Tag | Use it for | Ink |
|---|---|---|
| `price` | the hook, a price, a headline number, "money itself" | **Engraved** |
| `math` | explanations, comparisons, how the model works, any chart | **Ledger** |
| `scale` | volumes, places, products, "how big" moments | **Cut & Paste** |
| `drama` | people, conflict, quotes, threats, twists | **Money Noir** |

A video switches ink at most once every 3 to 15 seconds and never twice inside one sentence. The hook
opens in Engraved. A chapter may stay in one ink if every line has the same tag.

## 2. The four inks

**Engraved (banknote).** Cream security paper `#EEE8D4` with pale-green guilloche `#AAC4AA`, ink green
`#16402F`, serial red `#B22222`. Photos become line engravings (`fx.engrave`, about 6.5 px line period)
inside ovals or framed plates. Big numbers are serif with a line fill (`lined_text`). Counters and dates
are red serial numbers. A rotating guilloche seal. The story's subject appears as a full banknote
("THE COSTCO FOOD COURT", corner denominations, serial `A 0198 5150 F`). Fonts: Liberation Serif Bold
with wide tracking, JetBrains Mono for serials. Engravings print in with a scan line.

**Ledger (graph paper).** Paper `#F4EFE1`, blue grid every 30 px (darker every 150 px), red double
margin. Ink navy `#1A2454`, red pen `#C82828`, green highlighter `#78E678`. Photos become hatched ink
sketches (`fx.sketch` + cross-hatch) with torn soft edges. Every chart is drawn live by a fountain-pen
nib with wobbly lines (`fx.wobble_pts`); the camera follows the nib. Red-pen circles, double underlines,
highlighter swipes, italic margin notes. Header line "ENTRY 00N · TOPIC" in mono.

**Cut & Paste (stop-motion paper).** Kraft board `#BE9868`. Colour photos as printed cut-outs with torn
white borders, tape and drop shadows. Labels on torn paper strips (yellow `#FFD640` for the key line),
round red price stickers, flip-tile counters, paper bar charts and red yarn for flat lines. Objects
(hot dogs, coins, boxes) are drawn in code as paper cut-outs and rain down or pile up. Animate at
10 poses per second with a slight jitter per pose; three parallax layers (board, photos, foreground).

**Money Noir (halftone comic).** Black-and-white halftone photos (`fx.halftone`, cell 7, 45°) on
newsprint `#F0ECE2`, ink `#0E0E10`. **Money green `#34D66E` is the only colour** and goes only on money:
prices, profits, counters, the price cut. Comic panels with thick borders, slanted gutters, sunburst
and speed lines, caption boxes, speech bubbles for real quotes. Screen shake when a line lands.

## 3. Camera language

The camera (`cam.camera(world, cx, cy, zoom, rz, rx, ry)`) looks at a flat world bigger than the frame
and can tilt it in 3D. Use these moves, eased, never linear:

- **Rise from the desk:** start tilted 45 to 55° with the object lying flat, rise to face it.
- **Whip to detail:** 0.3 to 0.5 s fast move to a number or date at 2 to 2.5x zoom with a small tilt.
- **Follow the pen:** 1.5x zoom, tilted about 30°, locked to the drawing tip; then pull back flat to
  reveal the whole chart on the line that sums it up.
- **Panel to panel:** comic reading order with a dutch angle of 4 to 8° that flips side per panel.
- **Parallax truck:** in Cut & Paste, layers slide at 0.3x, 1x and 1.7x.
- **End pull-back:** finish a section by pulling back and tilting to show the whole page or bill.

Hold no shot completely still for more than 2 seconds.

## 4. Transitions between inks

- **Zoom-through:** push into a detail of the old ink until its texture fills the frame, dissolve into
  the new ink's paper also zoomed in, then settle.
- **Paper tear:** the page rips down a jagged line and the halves fly apart, revealing the next ink.
- **Smash cut:** a 2-frame white flash and a short shake. Use it only into Money Noir.
- Same ink to same ink: a camera move across the same world, never a cut to a new background.

## 5. Captions

Word-by-word, 1 to 5 words per phrase, split at natural pauses; the active word is marked in the
current ink's style. Engraved: serif caps on a paper ribbon, active word serial red. Ledger: mono caps,
active word on a highlighter swipe. Cut & Paste: label-maker tape tiles, active tile yellow. Money Noir:
bold sans caps with a black stroke, active word money green. Captions sit at y ≈ 1000 and are never
covered by the shot.

## 6. Thumbnails

Every The Else upload, long or Short, ships with a YouTube-grade thumbnail rendered in code and set
on the video at upload (owner, 2026-12-09). **80/20:** 80% matches the video's art (the same Engraved
subject, inks, palette and paper as in the video), 20% is a thumbnail-only twist that makes it pop (a
bigger number, a tilt, a stamp, one hook word). Approved example: `thumbnail-example.jpg`; code:
`sample/thumb_short.py`.

- **Subject:** one thing, drawn in Engraved as the face on a banknote (engraved portrait or product in
  an oval), lying tilted 5 to 9 degrees on the dark green desk with a soft light pool and a drop shadow.
- **Number:** one huge Money Noir number in money green with a thick ink stroke and drop shadow. Leave
  the same number off the subject so it never shows twice.
- **Words:** at most three, besides the number: one red rubber stamp (e.g. "SINCE 1985") placed on
  blank paper, never over printed text, and at most one paper-white hook word (e.g. "WHY?").
- **Sizes:** 1280x720 for every video. A Short also gets a 1080x1920 cover with the same parts stacked
  (number on top, subject in the middle), no text in the bottom 350 px. Draw at 2x, then downsize.
- **Check before upload:** view it at 320x180 and at 101x180. The number and the stamp must still read,
  nothing may be cut off at the edges, and no two text items may overlap.
- **Upload:** JPEG under 2 MB. Set it in the same run as the upload (`metadata.json` `"thumbnail"`), with
  the final title and tags already set: the upload token cannot edit a video afterwards.
- No stock photo left untreated.

## 7. Shorts

Shorts use Four Inks too (owner, 2026-12-09). Same inks, tags, transitions and captions, drawn on
vertical worlds for 1080x1920: banknotes stand upright, ledger charts run tall, comic pages stack
three panels. Captions sit at y ≈ 1400, above the Shorts UI; keep text out of the bottom 350 px and
the right 120 px. Open on the hook's number inside 1 s, switch ink every 3 to 8 s, and end on a frame
that loops back to the first. Title: the hook title, then three hashtags, e.g. "Why Costco Will
NEVER Raise the $1.50 Hot Dog #costco #shorts #business" (100 characters max). Reference: the Costco hot dog Short (`the-else/shorts/2026-12-09-costco-hot-dog/`
in the project files).

## 8. Sound

The voice leads. Clean it (high-pass 80 Hz, light presence boost), compress it and bring the voice
alone to -14 LUFS. Effects (whooshes on transitions, thuds on stamps, soft pops on labels) sit about
16 to 20 dB under the voice and duck under it; never normalise the whole mix so effects pull the voice
down. Final true peak at -1 dB or lower. Reference mix: `full-story/mixaudio2.py` in the Short's folder.

## 9. Facts on screen

Every number on screen comes from the episode factsheet with its year. Inflation math uses CPI-U and
says "if it tracked inflation". Real people are shown only in real photos with their name and role.
