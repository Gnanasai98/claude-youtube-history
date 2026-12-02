# Coding practices

**Summary:** rules for changing this repo, written as do / don't lines with the reason for each. They
keep every Claude session cheap and the pipeline safe (gates, private uploads, no secrets). How the
pieces fit: [ARCHITECTURE.md](ARCHITECTURE.md).

**Check your work (from the repo root):**

```bash
python3 -m py_compile pp.py $(git ls-files 'src/*.py')
python pp.py --help && python pp.py status
bash -n src/video/render.sh
```

## Where things go

- **Do** put configs at the root and every feature under `src/<feature>/`.
  *Why:* Claude Code, GitHub and the plugin only look for `.claude/`, `.github/`, `.claude-plugin/` at the root.
- **Do** give a new feature its own folder with `SKILL.md`, code and `references/`.
  *Why:* an agent reads one folder per command; spreading a feature makes it read more.
- **Do** put shared helpers in `src/core/`. **Don't** import one feature from another.
  *Why:* features stay swappable and each session loads only what it needs.
- **Don't** put channel names, competitors, voice, art or title rules in feature code.
  Put them in `src/channels/<name>/`. *Why:* swapping a channel must be one folder.
- **Don't** write generated files into `src/`. Use the workspace (`$PP_WORKSPACE`, git-ignored).
  *Why:* renders and audio are huge and episode-specific.
- **Don't** put logic in `.claude/commands/*.md`. A command only names the SKILL.md to read:

  ```markdown
  Read `src/core/SKILL.md` (router and cost rules), then `src/script/SKILL.md`, and do the **script** step only, with arguments: $ARGUMENTS
  Stop at the next approval gate.
  ```

## Paths and imports

- **Do** get every path from `src/core/config.py`. *Why:* one place knows root vs `src/`.

  ```python
  from core.config import ROOT, SRC, workspace, episode_dir, channel, engine_dir
  out = episode_dir(slug) / "beats.json"        # not Path("workspace/scripts") / slug
  ```

- **Do** import shared code by package name; a script that also runs on its own adds `src/` itself:

  ```python
  sys.path.insert(0, str(Path(__file__).resolve().parents[1]))   # src/ (parents[2] one level deeper)
  from core.config import channel  # noqa: E402
  ```

- **Do** write repo paths from the root in docs and SKILL.md files: `src/script/SKILL.md`.
  **Don't** prefix paths inside an episode folder: `scripts/<slug>/audio/voice.wav`.
  *Why:* agents resolve paths literally from the repo root.
- **Do** locate a shell script's own folder, never rely on the caller's cwd:

  ```bash
  SRC=$(cd "$(dirname "$0")/.." && pwd)    # src/
  ROOT=$(cd "$SRC/.." && pwd)              # repo root
  ```

## Python

- **Do** use Python 3.11+ and the standard library first (`tomllib`, `pathlib`, `argparse`, `json`,
  `urllib`, `subprocess`). Add a dependency only when the stdlib can't, with a comment in
  `requirements.txt` naming the feature. *Why:* fewer installs on every machine and runner.
- **Do** start every script with a docstring that says what it does and how to run it from the root:

  ```python
  """Mechanical script checks, so reviewers judge numbers instead of counting by hand.

    python pp.py stats [slug] [draft_v2.md]
    python src/script/script_stats.py <file.md> [--words-target 1500] [--wpm 150]
  """
  ```

- **Do** expose new mechanics as a `pp.py` subcommand. *Why:* one entry point for every command.
- **Do** fail expected problems with a fix-it message, **don't** let them traceback:

  ```python
  raise SystemExit("TTS_API_KEY is not set. Add it to .env (never commit it), or use --provider edge.")
  ```

- **Do** use `from __future__ import annotations`, type hints on public functions and `pathlib.Path`.

## Output: quiet by default

- **Do** print 1 to 3 lines: what happened and where the file is.
  *Why:* Claude reads every printed line, on every run, and pays for it.

  ```
  picked 'The Dancing Plague' -> workspace/scripts/the-dancing-plague  (10 min, 1500 words, fast)
  ```

- **Do** write big results to a file (JSON for data, Markdown for people) and print the path.
- **Don't** let tools stream logs: `ffmpeg -loglevel error`, `npx remotion ... >/dev/null 2>&1`.

## SKILL.md and references

- **Do** keep each `SKILL.md` to steps, inputs, outputs and its gate. Put long knowledge in
  `references/`. *Why:* SKILL.md is read every run; references only when a step needs them.
- **Do** register a new command in three places: `.claude/commands/<name>.md`, the table in
  `src/core/SKILL.md`, and the README command list.
- **Do** record any file taken from upstream claude-youtube in `UPSTREAM.md`.

## Safety rules (never break these)

- 🛑 **Don't** skip an approval gate. A stage that needs the owner ends in a `*_review` stage, and
  only `python pp.py approve` moves past it. *Why:* the owner signs off on every stage.
- 🛑 **Don't** upload anything public. `src/publish/upload.py` uploads PRIVATE only.
- 🛑 **Don't** commit or print secrets. Keys come from env vars; add each new one to `.env.example`
  with an empty value. `.env`, `client_secret*.json`, `token*.json` stay git-ignored.
- **Do** route paid or quota-limited calls (YouTube API, TTS) through the quota tracker, or make them
  on-demand only (like the TTS smoke-test workflow).

## Done means

A change is done only when every box is true:

- [ ] Code is in the right folder: config at root, feature under `src/<feature>/`, channel content in
      `src/channels/<name>/`, nothing generated in `src/`.
- [ ] `py_compile`, `pp.py --help`, `pp.py status` and `bash -n` (above) all pass.
- [ ] Any new script has a docstring with usage; any new mechanic is a `pp.py` subcommand.
- [ ] Output is 1 to 3 lines; big results go to a file.
- [ ] New env vars are in `.env.example`; no secret is in the diff.
- [ ] No gate skipped; uploads still private.
- [ ] Moved or renamed a file? `git grep` its old path and fix every hit (commands, SKILL.md files,
      README, CLAUDE.md, ARCHITECTURE.md, `.github/workflows/`, `.gitignore`).
- [ ] New command registered in `.claude/commands/`, `src/core/SKILL.md` and README.
- [ ] PR follows `.github/PULL_REQUEST_TEMPLATE.md`.
