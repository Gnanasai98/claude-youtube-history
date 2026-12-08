# Motion engine elements (`src/auto/motion/engine.py`)

Every element takes `at` and `until` (0 to 1, share of the scene), `pos=(x, y)` (centre, pixels) and `anim`.
Colours: WHITE, GRAY, PINK, ORANGE, RED, GREEN, YELLOW. Fonts (`kind`): black, bold, semi, reg, italic, serif, mono.

| Element | Signature | Use |
|---|---|---|
| Text | `Text(txt, size=80, color=WHITE, kind="black", maxw=1600)` | one line or a short block; `anim="pop"` for punch |
| Rich | `Rich("plain *accent words* plain", size=72, accent=PINK)` | a sentence with one highlighted phrase |
| Counter | `Counter(start, end, fmt="{:,.0f}", prefix="$", suffix="", size=170, spin=1.6)` | numbers counting up; `fmt="{:.2f}"` for cents |
| Strike | `Strike("NOT A MOVIE", size=70, delay=0.6)` | text that gets crossed out |
| Stamp | `Stamp("LEAKED", RED, size=64, angle=-8)` | rubber-stamp event label |
| Card | `Card(title, sub="", w=520, accent=PINK)` | a fact box; 2 to 4 side by side |
| Person | `Person(name, role, photo=None, w=560)` | named person; photo path optional |
| Bars | `Bars([(label, value, colour, value_text), ...], w=1400)` | 2 to 4 numbers compared |
| Timeline | `Timeline([(year, label), ...], w=1700, hi=index)` | dates in order |
| Headline | `Headline(source, title, hl=("words",), w=1300)` | a news headline with highlighted words |
| Photo | `Photo(path, full=True, darken=0.45)` | background or boxed image with slow zoom |
| Calendar | `Calendar("SEPT", "2013", color, crossed_at=None)` | a date; `crossed_at` crosses it out (delay) |
| Arrow | `Arrow(down=True, w=900, h=420, color=RED)` | trend up or down |
| Progress | `Progress(label, w=1100, fill_t=2.5)` | a loading or progress bar |
| Tiles | `Tiles(n=40)` | a grid of squares (counts, copies, users) |
| Subscribe | `Subscribe()` | the subscribe button, once per long video |
| ChapterCard | `ChapterCard("CHAPTER 2", "THE LEAK", until=0.22)` | chapter title; scene also gets `chapter=2` |
| Reel | `Reel([img, ("clip", path, start_s), ...], beat=2.8)` | fast-cut background of images or stock clips (cover-cropped) |
| Captions | added by the build from the voice timings | word-by-word captions; `CAPTIONS = True/False` in scenes.py overrides the default (on for Shorts) |

`Scene(els, accent=PINK, glitch=False, zoom=0.035, chapter=None)`: `glitch=True` for hacks and crashes.
`C, M = W // 2, H // 2` are the usual centre helpers.
