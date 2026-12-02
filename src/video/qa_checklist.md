# Render QA checklist

`src/video/render.sh <slug> qa` does the mechanical checks (duration, black/frozen frames, loudness, contact sheet). Claude looks at the one contact sheet for the rest.

Render muted in chunks of about 300 frames, then join them with ffmpeg and add the audio. Before delivery, pull about 1 frame per second into a contact sheet and check:

- Duration matches the narration within 0.2 s.
- No blank or single-colour frames, and no bare walls or floors.
- Characters match the cast sheet and face the right way in skits. Nobody is sliced by a wall or by the frame edge, and nobody overlaps.
- No caption restates the narration, and nothing sits at bottom centre. Every card is at least 1.4 s and finishes typing before the cut.
- Every move and close-up has a reason in its line. There is no zoom on a group or during a dialogue line.
- A staged build every 8 to 12 s. No prop scales up from nothing, except wax seals, which slam.
- Effects stay within budget: a main effect in about a third of scenes, at most one main and one quiet effect per scene, and never over a face or text.
- The vignette and grain are on every scene frame.
- Each camera move flows as one motion; check it frame by frame.

Fix failures by re-rendering only that range. Then deliver the MP4 with the beat list, and state honestly what still falls short.
