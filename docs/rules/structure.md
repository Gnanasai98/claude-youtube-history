# Rules: where things go (STRUCT)

Home of the STRUCT rules. Other files link to these IDs; they never restate them.

- **[STRUCT-01]** Configs live at the root; every feature lives under `src/<feature>/`.
  *Why:* Claude Code, GitHub and the plugin only look for `.claude/`, `.github/`, `.claude-plugin/` at the root.
- **[STRUCT-02]** A new feature gets its own folder with `SKILL.md`, code and `references/`.
  *Why:* an agent reads one folder per command; spreading a feature makes it read more.
- **[STRUCT-03]** Shared helpers go in `src/core/`. Features never import each other.
  *Why:* features stay swappable and each session loads only what it needs.
- **[STRUCT-04]** Channel names, competitors, voice, art and title rules live only in `src/channels/<name>/`.
  *Why:* swapping a channel must be one folder.
- **[STRUCT-05]** Generated files go to the workspace (`$PP_WORKSPACE`, git-ignored), never into `src/`.
  *Why:* renders and audio are huge and episode-specific.
- **[STRUCT-06]** Slash commands hold no logic. A command only names the SKILL.md to read:

  ```markdown
  Read `src/core/SKILL.md` (router and cost rules), then `src/script/SKILL.md`, and do the **script** step only, with arguments: $ARGUMENTS
  Stop at the next approval gate.
  ```
