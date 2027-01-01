# Simple Reader — Specification

A personal, minimal e-book reader for Windows 11. The guiding principle: **reading only**. Anything that is not reading stays out.

## Product

| | |
|---|---|
| Display name | Simple Reader |
| Executable / CLI | `sreader.exe` |
| Repository / data folder | `simple-reader` |
| Platform | Windows 11 (WebView2 is part of the OS) |
| UI language | English only |
| Distribution | A single portable `sreader.exe`: no installer, not code-signed, no auto-update |
| License | MIT |

### Supported formats

- `.epub`
- `.fb2` and `.fb2.zip` — FB2 files in UTF-8 and windows-1251 (encoding taken from the XML declaration)
- `.pdf` — fixed-layout: pages are shown whole, scaled to fit the window (reader-core's vendored pdf.js; its worker, cmaps, fonts and image decoders are copied into the build by the `pdfjsAssets()` Vite plugin)
- `.md` — GitHub-flavored Markdown

### Out of scope

Bookmarks, highlights and notes, full-text search, dictionary / translation, text-to-speech, sync, format conversion, metadata editing, DRM-protected books, a library / bookshelf, tabs, terminal (TUI) reading, MOBI/AZW3, TXT.

## Reading

### Modes

- **Paginated** and **scrolled**, toggled with `M`.
- The mode is remembered separately per content type: books default to paginated, Markdown defaults to scrolled. `M` toggles the mode for the current type.
- A fixed-layout book (a PDF) has neither mode: `M` and the flow button do not apply (the button is disabled), and the saved mode of the other types is left alone. Its pages show one at a time and are turned by page; an enlarged page scrolls with the wheel and `↑` / `↓` to its end before it turns, and going back that way shows the previous page's end first. `+`/`-` steps the scale between fit page and fit width, `0` resets it to fit page, and the top-bar zoom button (shown only for such a book, labelled with the current step) cycles it.
- A PDF can have its pages beside it: a strip of numbered thumbnails on the left, toggled with `P` or the top-bar Pages button (shown only for a PDF). The page moves over and fits the rest of the window. A click on a thumbnail opens its page; the page on screen is marked and kept in view. The strip stays until it is toggled off (`Esc` leaves it), and it is one setting for all PDFs, off by default. Thumbnails keep the pages' own colours in every theme. Only those near the visible part are drawn and kept, so a long book doesn't fill the memory.
- The text fills the window with small side margins (about 3% of the width on each side).
- Paginated: one column across the window; when that column would be longer than the line length, the window splits into two equal columns (never more than two, and never in a window taller than wide). Columns follow window resizes and font / line-length changes.
- Scrolled: the text spans the window width.

### Appearance (global settings, not per book)

| Setting | Default |
|---|---|
| Theme | Follow Windows (light / dark); manual choice of light, dark, sepia |
| Font | Georgia (choices: Georgia, Cambria, Segoe UI, Calibri, Publisher default) |
| Font size | 19 px (12–36) |
| Line height | 1.5 (1.2–2.2) |
| Line length | ~70 characters (45–100): the longest paginated line before the page splits into two columns; follows the font size |

Justified text with hyphenation is always on (hyphenation works for the languages WebView2 supports). Line height and hyphenation also apply to text a book keeps in `<div>`s instead of paragraphs; its alignment stays the book's.

Only system fonts are used — no fonts are bundled. The chosen font applies to text blocks; code and inline elements the book styles itself (monospace, drop caps) keep their fonts.

In the light theme books keep their own colours; dark and sepia repaint all text in the theme's colours. The app and the book always use the same theme colours, and the saved theme is applied before the window first paints.

### Navigation

- Table of contents (`T`), shown on demand.
- A thin progress bar at the bottom; clicking it jumps to that position.
- In paginated mode, the bottom margin shows the page within the current chapter under each column, e.g. `5 / 18` (small, muted, always visible). It is recounted when the layout changes; the book-wide position stays the progress bar's %. A Markdown file counts as one chapter; vertical text shows no page numbers. A very long FB2 chapter (about 80k characters, images counted too) is cut into parts so it opens fast; each part counts as a chapter here and for `Home` / `End`.
- Keyboard, mouse wheel, and clicking the left/right page edges. On a touch screen a tap on the left or right third turns the page and a tap in the middle shows the controls.

### Footnotes and links

- Footnotes (FB2 and EPUB) open in a pop-up over the text.
- External (`http(s)`) links open in the default browser.

### Markdown

- GFM: tables, task lists, strikethrough.
- Images resolved relative to the `.md` file.
- Table of contents built from H1–H3.
- In paginated mode a heading stays with the text under it: it never ends a page alone.
- Code blocks in a monospace font. A block in a named language is syntax-highlighted in the theme's colours (the common languages plus PowerShell); a block without a language, or in an unknown one, stays plain.
- Code blocks, inline code and quotations sit on a background tinted from the text colour, so they stand out in every theme.
- ` ```mermaid ` blocks are drawn as diagrams: an image that fits the page like any other. Diagrams use Mermaid's neutral greys unless they set their own colours; the dark theme inverts them, sepia warms them, and their text follows the reader's font size. A block that is not valid Mermaid stays as code.
- YAML front matter is hidden.
- `F5` reloads the file manually; there is no automatic file watching.
- Links to headings stay in the file; web links open in the browser; links to other files are ignored.
- Raw HTML is allowed, but scripts, frames, embedded objects and event handlers are removed.

## Window

- Standard Windows frame; the title shows the book title.
- No permanent toolbar; only the page thumbnails of a PDF, when turned on, stay on screen. Controls (TOC, settings, progress) appear when the mouse nears an edge, on a hotkey, or on a tap in the middle of the page.
- `F11` toggles full screen.
- Window size and position are remembered.
- Each file launched from Explorer or the command line gets its own window. `Ctrl+O`, dropping a file and the recent list open the book in the current window.
- A book that is already open in a window is never opened twice: that window comes forward instead.
- Settings changed in one window apply to all open windows.
- The settings clear the recent books list and register the app for its book file types.
- The top bar also opens the shortcut list and an About panel (version, GitHub link).

### Start screen

Launching without a file (`sreader`) shows an empty window with a "Drop a book here / Ctrl+O" hint and up to 10 recent books (title, author, % read). The top bar shows here too; the buttons that need a book (contents, paginated / scrolled) stay disabled until one is open. Missing files are shown greyed out and removed when clicked. Recent books appear only here — there is no separate menu.

### Keyboard shortcuts

| Key | Action |
|---|---|
| `←` / `→`, `PgUp` / `PgDn`, `Space` / `Shift+Space` | Previous / next page |
| `↑` / `↓` | Scroll a line (turn a page in paginated mode; a zoomed PDF page scrolls to its end first) |
| `Home` / `End` | Start / end of chapter (of the part, in a long FB2 chapter cut into parts) |
| `T` | Table of contents |
| `S`, `Ctrl+,` | Settings |
| `M` | Toggle paginated / scrolled |
| `P` | Show / hide the page thumbnails of a PDF |
| `Ctrl+=` / `Ctrl+-` | Font size |
| `+` / `-` | Zoom a fixed-layout (PDF) page in / out: fit page ↔ fit width |
| `0` | Reset the PDF zoom to fit page |
| `D` | Cycle theme |
| `F11` | Full screen |
| `F5` | Reload (Markdown) |
| `Ctrl+O` | Open file |
| `Ctrl+W` | Close window |
| `Esc` | Close panel / pop-up, leave full screen (never closes the app) |

A shortcut goes by what the key types when that is Latin (AZERTY and QWERTZ keep their letters) and, for a letter or the comma, by the key's place on the keyboard otherwise, so `T`, `S`, `Ctrl+,`… work in a Ukrainian layout too.

### Errors

A corrupt, missing or unsupported file shows a message above the start screen, so another book is one step away; the app does not crash.

## Command line

```
sreader [<file>] [--no-save] [--data-dir <path>]
sreader --register | --unregister
sreader --help | --version
```

| Option | Meaning |
|---|---|
| `<file>` | Open the file in a new window |
| `--no-save` | Do not save the reading position or add to the recent list for this window ("just take a look") |
| `--data-dir <path>` | Use an explicit data location |
| `--register` / `--unregister` | Add / remove file associations for `.epub`, `.fb2`, `.fbz`, `.pdf`, `.md` under `HKCU` (no admin rights) |
| `--help` / `--version` | Print to the console the exe was launched from; `--version` also lists the installed WebView2 runtime and the libraries in the build — the Tauri crates, the foliate-js commit (from reader-core) and the npm dependencies (marked, Mermaid, highlight.js, the Tauri JS API, reader-core) — taken from the manifests and lockfiles, so the list follows the dependencies |

`--register` adds Simple Reader to "Open with" and makes it the default only where the user has no default yet; Windows keeps a choice made with "Open with → Always" out of reach of apps. `.fb2.zip` cannot be associated: Windows only looks at the last extension, and taking over `.zip` is not acceptable.

## Process model

A single process with many windows. Launching `sreader book2.fb2` while the app is running forwards the file to the running instance (single-instance), which opens a new window, even while its first window is still opening. If that window can't be opened, a message says why. One process owns all state, so there are no concurrent writes to the data file.

## State

- Stored in one JSON file: settings, reading positions, recent files, window geometry.
- **Location:** `sreader.json` next to the exe if that folder is writable; otherwise `%APPDATA%\simple-reader\sreader.json`. An exe in the `target` of a checkout keeps it in `.dev-data` beside `target`, each build in a folder of its own (`src-tauri/.dev-data/debug`), so that `npm run clean` leaves it. `--data-dir` overrides all of these.
- **Reading position** is saved automatically. A global setting turns saving off; `--no-save` turns it off for one window. In an FB2 book with chapters cut into parts, a position saved by an earlier build (before the cut) opens at the same place, or at the start of its chapter if that place can't be found, and is saved in the new form once the book opens (when positions are saved). An earlier build reads the new form as the wrong section.
- **Book identity** is a content fingerprint (file size + hash of the start of the file), so the position survives moving or renaming the file. The path is stored separately, for the recent list only. Markdown files are identified by their full path instead, because editing them changes their content.
- **Markdown images** are read through the backend only when they are image files referenced relative to the `.md` file.

## Technology

- **Shell:** Tauri 2 (Rust) + WebView2.
- **Frontend:** plain TypeScript, no framework.
- **Rendering:** the shared [reader-core](https://github.com/OlegG90/reader-core) package (public, MIT), also used by Book Reader: its `BookView` over [foliate-js](https://github.com/johnfactotum/foliate-js) (MIT, vendored there) for EPUB, FB2 and PDF (without MOBI, comics and TTS), plus appearance, page layout and touch taps. It is an npm git dependency pinned to a tag; `.npmrc` allows that one git dependency, which npm 12 refuses by default. Markdown (`.md`) has a parser of its own in the app, with [Mermaid](https://mermaid.js.org) (MIT) for diagrams and [highlight.js](https://highlightjs.org) (BSD-3-Clause) for code. Both load only when a file has a diagram or code in a named language.
- **Plugins:** single-instance, dialog, opener. Command-line arguments are parsed by the app itself.
- **Build:** Tauri bundling (MSI/NSIS) disabled; only `sreader.exe` is produced. `npm run build` builds it for the local architecture into `src-tauri/target/release/`; `npm run build:x64` / `build:arm64` build for a given architecture into `src-tauri/target/<target>/release/`.
- **CI:** GitHub Actions checks every pull request (types, tests, clippy, `npm run clean`, known vulnerabilities in the dependencies). It builds `sreader.exe` for **ARM64 and x64** on `v*` tags (the tag must match the version in `src-tauri/Cargo.toml`) and attaches both, as `sreader-x64.exe` and `sreader-arm64.exe`, to the GitHub Release. A manual run builds both as an artifact without publishing.
- **Icon:** a simple open-book icon, drawn in `src-tauri/icons/app-icon.svg` and turned into the Windows icons with `tauri icon`, so it can be replaced.
- The exe is unsigned, so SmartScreen asks for confirmation on first run ("More info" → "Run anyway").

## Testing

- Automated tests cover the app's own logic: data-location selection, FB2 encoding detection, Markdown → HTML, diagrams and code highlighting, CLI argument parsing, book fingerprinting.
- Rendering is checked by hand against sample files kept in the repo: public-domain EPUBs (Project Gutenberg), an FB2 in windows-1251, a `.fb2.zip`, a minimal generated `.pdf`, and a `.md` file.

## Milestones

1. Scaffold + open EPUB + paginated / scrolled + position saving
2. FB2 / `.fb2.zip` / encodings
3. Appearance settings and themes
4. Markdown
5. CLI flags, `--register`, recent files, start screen
6. Portable exe build and release CI
