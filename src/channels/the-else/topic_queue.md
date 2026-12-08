# The Else topic queue

Topics the owner picked for a date. A scheduled run checks this first (`src/auto/SKILL.md` step 1.3):
if a line matches today's date (IST) and its format, it uses that title and skips the topic search;
if its notes start with SKIP, the run stops without making a video (it is being made elsewhere).
One line per video, newest at the bottom. Remove a line once its video is uploaded.

| Date (IST) | Format | Title | Notes |
|---|---|---|---|
| 2026-12-09 | long | Nvidia Fired Jensen Huang. 11 Days Later He Was Back | SKIP: built by hand in the signature-style thread; the scheduled run stops without making a video. |
