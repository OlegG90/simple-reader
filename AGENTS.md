# Working on Simple Reader

Instructions for coding agents (and people) changing this repository. `CLAUDE.md` adds what is specific
to Claude Code.

## The project

Simple Reader (`sreader.exe`) is a minimal EPUB / FB2 / PDF / Markdown reader for Windows 11: one portable
exe with a command line. Its principle is **reading only**; what stays out is listed in
[docs/spec.md](docs/spec.md) under *Out of scope*. The spec is the source of truth for behaviour. A library,
catalogs, sync and Android belong to its fork, Book Reader.

| Path | What |
|---|---|
| `index.html`, `src` | Frontend: one page, TypeScript with no framework, styles in `src/style.css` |
| `src-tauri/src` | Rust backend (Tauri 2): windows, command line, state file, file associations |
| `docs/spec.md` | The specification |
| `samples` | Sample books for development (binary in git) |
| `scripts` | `clean.mjs`, the FB2 sample generator |
| `.github/workflows` | `ci.yml` (tests and checks), `audit.yml` (known vulnerabilities), `release.yml` (exes and releases) |

The reading part of the frontend (`BookView`, touch, appearance, layout, page labels, the vendored
foliate-js and pdf.js) is the separate public package
[reader-core](https://github.com/OlegG90/reader-core), shared with Book Reader. Change it there, not in
`node_modules`. Markdown is the app's own.

## Rules

- **English** for everything in the repository: code, comments, docs, commit messages, PRs.
- **The spec changes with the code.** A change in behaviour updates `docs/spec.md` in the same branch.
- **Nothing beyond reading.** A feature that the spec puts out of scope needs a change of the spec that the
  maintainer agreed to, before any code.
- **Write like the surrounding code:** its naming, its comment density and its style.
- **No formatters.** The project uses neither `rustfmt` / `cargo fmt` nor Prettier. Running them
  rewrites files that the change never touched. Keep each file's line endings.
- **The frontend never passes file paths.** The backend holds each window's book and resolves recent books
  and Markdown images itself, so book content can't make the app read arbitrary files.
- **Shortcuts work in any keyboard layout:** new ones go through `shortcutKey` in `src/keys.ts`.
- **One process writes the state file.** A second launch hands its file to the running app.
- Never commit secrets: passwords, tokens or personal book files.
- Delete or overwrite files, branches, tags or data only after the maintainer confirms. A task's own branch
  goes after its merge without asking.

## Workflow

Every change goes through a branch and a pull request; nothing is committed to `main` directly.

0. **Record first, then do.** The task has a ticket on the board before the first edit: `todo`, with a
   description and acceptance criteria. Set it to `progress` before starting. No ticket, no work; a small
   fix needs one line. Work found on the way gets a ticket of its own.
1. **Requirements.** Work out what is asked for, what it changes for the reader, and what is unclear.
   Compare it with the spec and with what the app already does. Ask before writing code.
2. **Sync:** `git fetch`, switch to `main`, `git pull --ff-only`. If the checkout has uncommitted
   changes, stop and ask; never stash or discard them silently. When someone else may be working in the
   same checkout, use a separate `git worktree`.
3. **Branch** from the updated `main`: `feat/…`, `fix/…`, `docs/…`, `ci/…`, `chore/…`.
4. **Implement** on that branch, with tests where logic changes (vitest next to the module, `cargo test`
   in the Rust module), and the spec updated.
5. **Review** the branch diff for bugs against the spec, and fix what the review confirms.
6. **Simplify:** a quality pass over the diff (reuse, simplification, efficiency, depth of the fix),
   with no change in behaviour.
7. **Pull request** against `main`, never against another branch. Say what changed and why, and how it
   was verified: tests, plus what was checked by hand and what wasn't. Note any breaking change, such as
   renamed options or a changed state file, and list review points left out on purpose; `Closes #n` when
   there is an issue. The checks must be green; a red one is fixed, not bypassed.
8. **Merging is the maintainer's call.** Before anything that depends on a merge (a tag, deleting a
   branch), check that `gh pr view <n> --json state` says `MERGED` and that the branch's last commit is in
   `main`. After the merge, sync `main`, delete the branch and set the ticket to `done`.

Pull requests of Dependabot need no ticket. The maintainer merges them once the checks are green; one that
needs changes in the code gets a ticket first.

A milestone closes when the maintainer has walked its scenario in a real build, not when the tests pass. A
change of concept stops new tasks and goes back to the spec.

## Board

The tickets are in the maintainer's Obsidian vault, in Ukrainian: `40 Проєкти/Simple Reader/Board`. The
rules of that folder are in the `AGENTS.md` beside it. Without access to the vault, say in the pull request
which ticket it needs.

## Building and testing

The commands and the toolchain are in [README.md](README.md#development). Besides them:

```
npm run build:web                            # types, then the page
cd src-tauri && cargo clippy --all-targets
```

- **Dev data:** the dev app keeps its settings and positions in `src-tauri/.dev-data/debug`, and another build
  from `target` in a folder of its own there; `npm run clean` leaves them. An exe copied elsewhere keeps
  `sreader.json` next to itself, or in `%APPDATA%` if that folder is read-only.
- **CI** runs on every pull request: types, both test suites, clippy, `clean` with a new build of the page,
  and an audit of the dependencies. The exes are built only for a tag or by a manual run of *Release*.
- `build.rs` writes the library list for `--version` from `Cargo.toml`/`Cargo.lock`, the npm manifests and
  reader-core's `foliate-js` field.
- **Check UI changes in the running app** with the files in `samples`, before the pull request. Any open
  `sreader.exe`, a released one too, takes over the file and the new build quits. So start a test copy with an
  identifier of its own, as `.claude/skills/run-sreader/SKILL.md` says, or ask the maintainer to close
  the other one.

### Tauri

The crate `tauri` and `@tauri-apps/api` must have the same minor version, and so must a plugin's crate and
its npm package (`tauri-plugin-opener` and `@tauri-apps/plugin-opener`), or the build stops. Dependabot
doesn't offer their minor updates; raise both sides in one pull request:

```
cd src-tauri && cargo update -p tauri -p tauri-build -p tauri-plugin-opener -p tauri-plugin-single-instance -p tauri-plugin-dialog
npm install @tauri-apps/api@^X.Y.Z @tauri-apps/plugin-opener@^X.Y.Z
npm install -D @tauri-apps/cli@^X.Y.Z
```

### reader-core

reader-core is consumed as `git+https://github.com/OlegG90/reader-core.git#vX.Y.Z`. To change it:

1. Open a PR in reader-core; the maintainer merges it.
2. Tag the merge commit, only after checking that the PR is `MERGED`.
3. Bump each app that uses it (this one and Book Reader).

npm 12 won't move an installed git dependency to another tag; `.npmrc` has the two commands for a bump.

## Versions and releases

- The version is set only in `src-tauri/Cargo.toml`; About and `sreader --version` show it.
- To release:
  1. Bump the version on a branch (`Cargo.lock` records it too), open a PR, and wait for the maintainer to merge it.
  2. Build `main` and check it by hand before the tag, the tests don't see these: a book of each format,
     Mermaid diagrams in the light, dark and sepia themes, the shortcuts in a Ukrainian layout, `--help` in
     a console. `--register` changes the user's registry, so the maintainer tries it.
  3. Tag `main` with `vX.Y.Z` and push the tag.
  4. *Release* (`release.yml`) checks that the tag matches the version, tests, and publishes
     `sreader-x64.exe` and `sreader-arm64.exe` to a GitHub Release.
- Tags are cut from `main` only, after the merge.
