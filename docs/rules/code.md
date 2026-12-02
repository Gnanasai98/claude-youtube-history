# Rules: code (CODE)

Home of the CODE rules. How the pieces fit: [overview](../architecture/overview.md). Where files go: [structure.md](structure.md).

## Paths and imports

- **[CODE-01]** Get every path from `src/core/config.py`. *Why:* one place knows root vs `src/`.

  ```python
  from core.config import ROOT, SRC, workspace, episode_dir, channel, engine_dir
  out = episode_dir(slug) / "beats.json"        # not Path("workspace/scripts") / slug
  ```

- **[CODE-02]** Import shared code by package name. A script that also runs on its own adds `src/` itself:

  ```python
  sys.path.insert(0, str(Path(__file__).resolve().parents[1]))   # src/ (parents[2] one level deeper)
  from core.config import channel  # noqa: E402
  ```

- **[CODE-03]** Shell scripts locate their own folder, never rely on the caller's cwd:

  ```bash
  SRC=$(cd "$(dirname "$0")/.." && pwd)    # src/
  ROOT=$(cd "$SRC/.." && pwd)              # repo root
  ```

## Python

- **[CODE-04]** Python 3.11+, standard library first (`tomllib`, `pathlib`, `argparse`, `json`, `urllib`,
  `subprocess`). A new dependency goes in `requirements.txt` with a comment naming the feature.
  *Why:* fewer installs on every machine and runner.
- **[CODE-05]** Every script starts with a docstring: what it does, then usage lines that work from the root.

  ```python
  """Mechanical script checks, so reviewers judge numbers instead of counting by hand.

    python pp.py stats [slug] [draft_v2.md]
    python src/script/script_stats.py <file.md> [--words-target 1500] [--wpm 150]
  """
  ```

- **[CODE-06]** New mechanics become a `pp.py` subcommand. *Why:* one entry point for every command.
- **[CODE-07]** Expected problems fail with a fix-it message, not a traceback:

  ```python
  raise SystemExit("TTS_API_KEY is not set. Add it to .env (never commit it), or use --provider edge.")
  ```

- **[CODE-08]** Use `from __future__ import annotations`, type hints on public functions, `pathlib.Path`.

## Output

- **[CODE-09]** A command prints 1 to 3 lines: what happened and where the file is. *Why:* Claude reads
  every printed line, on every run, and pays for it.

  ```
  picked 'The Dancing Plague' -> workspace/scripts/the-dancing-plague  (10 min, 1500 words, fast)
  ```

- **[CODE-10]** Big results go to a file (JSON for data, Markdown for people); print the path.
- **[CODE-11]** Silence noisy tools: `ffmpeg -loglevel error`, `npx remotion ... >/dev/null 2>&1`.
