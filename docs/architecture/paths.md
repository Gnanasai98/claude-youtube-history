# Paths: root vs src

`src/core/config.py` owns every path. Nothing else should guess where things live.

| Name | Points at | Used for |
|---|---|---|
| `ROOT` | repo root | `.env`, default `workspace/` |
| `SRC` | `src/` | `channels/`, `video/engine/`, templates |
| `workspace()` | `$PP_WORKSPACE` or `ROOT/workspace` | reports, episodes, state, renders |
| `episode_dir(slug)` | `workspace()/scripts/<slug>/` | one folder per video |
| `channel()` | `SRC/channels/$PP_CHANNEL/` | the active channel profile |
| `engine_dir()` | `SRC/video/engine/` | the Remotion project |

`src/video/render.sh` mirrors this in shell (`SRC`, `ROOT`, `ENG`, `WS`).
