@AGENTS.md

## Claude Code

- Talk to the maintainer in Ukrainian; everything written into the repository stays in English.
- Step 5 of the workflow is `/code-review` against `main` for bugs and `/spec-review` against `main` for the
  repository's rules and the spec (`docs/spec.md`); step 6 is `/simplify`. Tell their sub-agents that the
  project uses no formatters.
- Sub-agents and parallel sessions never switch branches in a shared checkout; work that needs its own
  branch gets its own worktree.
- Installing tools or packages needs the maintainer's approval.
- Start the app for a check with the `run-sreader` skill: its copy runs beside the maintainer's. Never stop a
  `sreader.exe` that the maintainer has open; ask them to close it when another build has to run.

## Project notes (Obsidian)

The project's notes are beside the board, in `40 Проєкти/Simple Reader/`:

- `Simple Reader.md` is the overview and describes the current state only. After a release or a notable
  change, update it, with its «Стан» section.
- `Doc/` is a junction to this repository's `docs/`. Never edit the spec through it.
