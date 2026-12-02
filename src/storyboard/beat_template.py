"""Episode builder template. Copy to scripts/<slug>/build_episode.py and fill one line per beat.

  cp src/storyboard/beat_template.py $PP_WORKSPACE/scripts/<slug>/build_episode.py
  python $PP_WORKSPACE/scripts/<slug>/build_episode.py

Write the whole file in ONE edit from the approved beat table. Do not iterate beat by beat
in chat; that is what burns credits. Look at src/storyboard/examples/siege_food_builder.py for
a full 200-beat example (sets, cast looks, tags, seals, compare bars, skits).
"""
import sys
from pathlib import Path

REPO = Path("__REPO__")  # src/ folder; set by `pp.py beats`, or edit to your clone's src/ path
sys.path.insert(0, str(REPO))
from storyboard.beatkit import A, L1, R1, WIDE, Builder  # noqa: E402,F401

b = Builder("__SLUG__")
bt, card, chap, skit = b.bt, b.card, b.chap, b.skit

# ---- cold open ----
# bt(1, set="jerusalem", enter="popup", cast=[A("starving", .5, expr="sad")], tag=dict(text="70 AD · JERUSALEM", at=1.7))
# card(3)
# ---- chapter 1 ----
# chap(12, "Nº 8 · Mule and Rat")
# skit(14, "vicksburg", A("peasant", .22, expr="happy"), A("confederate", .82, expr="smug", flip=True), 'L', 'W')

b.book_close()
b.save()
