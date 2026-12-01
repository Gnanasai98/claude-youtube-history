# /publish: metadata, thumbnail brief, private upload (later scope)

Only after the owner approved the final video (`stage == video_approved`). Never publishes publicly.

1. **Metadata:** follow `references/metadata.md` and `references/seo.md` (upstream), but titles follow the
   channel's `title_patterns.md`. Write `scripts/<slug>/metadata.json`:
   `{"title", "description" (with a Sources line), "tags": [...], "hashtags": [...], "chapters": "0:00 ..."}`.
   Chapters come from `beats.json` chapter starts (code: read the first beat of each chapter).
2. **Thumbnail brief:** `references/thumbnail.md` + `thumbnail-ctr-guide.md`, in the channel's art style.
   Add `"thumbnail": "<path>"` to metadata.json if the owner supplies an image.
3. `python pp.py publish <slug>` prints the request body (dry run). Show it to the owner.
4. Only when the owner says upload: `python pp.py publish <slug> --confirm`. It uploads **private**,
   records the Studio link, and sets stage `published`. The owner makes it public in YouTube Studio.

Credentials: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` from `publish/get_token.py`, in `.env`.
Upload costs ~1,600 quota units of the 10,000/day (`python pp.py quota`).
