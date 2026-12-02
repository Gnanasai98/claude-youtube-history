# How upstream's script and hook skills are merged into our pipeline

Upstream `script.md` (retention-engineered script) and `hook.md` (5 hook variants) are kept verbatim
next to this file. Our `/script` pipeline already covers most of them; this table says where each
upstream rule went, and which one wins when they differ. The channel's `style_guide.md` always wins.

| Upstream rule | In our pipeline | Notes |
|---|---|---|
| Hook 0:00-0:30: Grab, Promise, Stakes; >70% at 0:30 | Cold open + twist by word 40 + question out loud + tease (Script DNA) | Ours is stricter. Stakes = the question said out loud. |
| Intro 0:30-2:00, viewer outcome | Trust line + roadmap, `[TITLE]` at 100-200 words | No "By the end of this video" (banned-phrase spirit). |
| Strongest points first and last, weak middle | Outliner ordering (strong #7, dip allowed mid, best two last) | Same idea. |
| Pattern interrupt every 60-90 s | Skit every 45-75 s, `[CARD]` every 20-40 s | Ours is denser. |
| Block ends with micro-summary + forward hook | Hand-off / open loop at the end of every segment | No micro-summaries: the style guide bans summaries. |
| Soft mid-CTA at ~25% | One subscribe line at ~60%, after an emotional beat | Style guide wins. |
| Re-hook at ~60% | **Added** to `outliner.md` and both retention reviewers | New. Can share the beat with the subscribe line. |
| Outro: hard CTA, end-screen cue, next-video tease; no "thanks for watching" | Callback ending, no summary | **Added:** optional one-line next-video tease after the final image, only if the owner names a video. |
| Retention risk map (3+ zones with mitigation) | **Added** to `outliner.md`; reviewers' `predicted_drop_points` | New. |
| Production tags `[CAMERA CHANGE] [B-ROLL CUE] [GRAPHIC] [SOUND EFFECT] [UNEXPECTED STAT]` | `[SCENE]`, `[CARD]`, `[CHAPTER]`, `[STAMP]`, `[QUOTE]` (`src/core/markup.py`) | Use our markup only; sfx are placed by the storyboard. `[UNEXPECTED STAT]` = a `[CARD]` with the shrunk number. |
| ~150 words/min, +/-10% | Word budget from the length gate, +/-5% (`pp.py stats`) | Ours is stricter. |
| 5 hook variants with drop-off risk and traffic source | `/hook` -> `hooks.md`; the writer uses the one the owner picks | New command. |
