---
name: run-sreader
description: Start a test copy of Simple Reader beside the maintainer's open one, with settings and positions of its own. Use whenever the app has to be started to check a change, take a screenshot or reproduce a bug.
---

# Run a test copy of Simple Reader

A launch is handed to a copy that is already running with the same identifier, whatever its version, and
`--data-dir` doesn't change that. So a test copy has an identifier of its own, and the maintainer's reader can
stay open.

1. **Build** (from the repository root, in the background; the first build takes minutes). In a new worktree run
   `npm ci` first: without its own `node_modules` it is built with the packages of the main checkout.

   ```
   npx tauri build --no-bundle --debug --config .claude/skills/run-sreader/test.conf.json
   ```

   It replaces the exe of `npm run tauri dev` in `src-tauri/target/debug`; the next `dev` builds its own again.

2. **Start** it with a data folder in the scratchpad:

   ```
   node .claude/skills/run-sreader/start.mjs <data folder> samples/alice-in-wonderland.epub
   ```

   The script refuses a build without the test identifier, and a data folder with files in it that it didn't make.
   Without a book the start screen opens.

   **Never use the file types in Settings, `--register` or `--unregister`:** they change the user's
   registry, which every copy shares. The maintainer tries those.
3. **Check** the window with computer use; grant it by the exe's path. Both copies are called *Simple Reader*, so
   make sure that the window is the test one. Use the files in `samples`: a book of each format the change touches.
4. **Stop** it by the process number the script printed: `node -e "process.kill(<number>)"`. Never stop `sreader`
   by its name: that is the maintainer's app too. Stop it before the next build, which can't replace a running exe.

A second launch while the test copy runs goes to that copy, as in the real app; the script then says that its own
closed at once.

It is a debug build: don't judge speed by it. The release checks in `AGENTS.md` need the release build.
