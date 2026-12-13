<h1 align="center">ControlDesk</h1>

<p align="center">
  <b>A local-first study workspace for engineering students.</b><br>
  Your courses, PDFs, slides, handwritten notebooks and tasks in one place.<br>
  Offline. Private. Your files stay where they are.
</p>

<p align="center">
  <a href="https://github.com/MHussainR/Control_App/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/MHussainR/Control_App?display_name=tag&sort=semver"></a>
  <a href="https://github.com/MHussainR/Control_App/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MHussainR/Control_App/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Platform: Linux" src="https://img.shields.io/badge/platform-Linux-informational">
</p>

<p align="center">
  <img src="docs/images/notebook.png" alt="A course notebook: a lecture slide on the first A4 sheet with handwritten notes beside and below it" width="900">
</p>

ControlDesk was built for a Control Systems Engineering master's degree, and works for any course that comes as a folder of PDFs, slides and notes. Point it at your course folders and it organises them without copying or moving anything. Open a lecture PDF, and it becomes a page in that course's notebook: one slide per row, with room to write beside and below it.

## Why ControlDesk

- **Your files stay yours.** ControlDesk reads your course folders in place and never modifies, moves or uploads them. Annotations live in a local database; the original PDF is untouched.
- **Fully offline.** No account, no telemetry, no cloud, no network calls for core features.
- **Made for lectures.** A notebook for every course, slides laid out one per row on A4 sheets, a real eraser, shapes, highlighter and pen widths, and Markdown notes with LaTeX.

## A quick tour

| | |
|---|---|
| <img src="docs/images/dashboard.png" alt="Dashboard with courses and upcoming tasks"> **Dashboard.** Courses and upcoming work at a glance. | <img src="docs/images/course-files.png" alt="A course page with files grouped into notes, books, PDFs and Rnote files"> **Courses.** Files grouped into notes, books, PDFs and Rnote files, rescanned on every start. |
| <img src="docs/images/pdf-reader.png" alt="The PDF reader with pen, highlighter and shape annotations"> **PDF reader.** Annotate with pen, highlighter, shapes and text. The PDF is never modified. | <img src="docs/images/notebook.png" alt="A notebook page with slides and handwritten notes"> **Notebooks.** Slides on A4 sheets with room for notes, zoom and pan, page list. |

## Features

**Courses and files**
- Register an existing folder as a course, or import every sub-folder of a parent folder at once.
- Recursive indexing of PDF, Markdown, text, Python, MATLAB, LaTeX, notebooks, images, Word files and Rnote files. Folders are rescanned at startup, and a file watcher notices new, changed and deleted files.
- Course files grouped into **Notes**, **Books**, **PDFs**, **Rnote files** and **Other**. A PDF in a folder called `books` or `textbooks` is shown under Books.
- Document browser with filters and tags, global search (`Ctrl+K`) and a command palette (`Ctrl+Shift+P`).

**PDF reader**
- Pen, highlighter, line, arrow, rectangle, ellipse, text, a drag eraser and undo/redo. Stylus and tablet pressure are supported.
- Scroll through pages or use the arrow keys, single-page or continuous reading, zoom, outline, thumbnails, search, bookmarks and page notes.
- Export an annotated copy as a new PDF.

**Notebooks**
- **A notebook for every course**, created automatically. Open any PDF in it with one click.
- Pages are a **grid of A4 sheets**, three across and expandable by column or row, with blank, ruled, grid, engineering, dot and Cornell backgrounds and adjustable line spacing.
- Imported slides go **one per row** at the top-left of the first sheet, leaving the rest of the row for your notes. Re-opening the same PDF takes you back to its page.
- Pen, highlighter, line, rectangle, ellipse, text and images, with adjustable pen widths and a precise eraser.
- Page list with drag-to-reorder, rename, duplicate and delete. Zoom and pan with the toolbar, `Ctrl` + scroll, or touchpad pinch.

**Notes, tasks and study**
- Markdown notes with LaTeX maths, backlinks and links to PDF pages.
- Tasks with priorities and due dates, linked to documents and notes.
- Study sessions with a timer, pause and history.

**General**
- Dark and light themes (toggle in the sidebar) and a system option.
- SQLite storage, with one-click backup (database plus notebook images) and a JSON export of your metadata.

## Install

ControlDesk targets Linux. It is packaged as a `.deb` and an AppImage.

### Download

Get the latest package from the [Releases](https://github.com/MHussainR/Control_App/releases) page.

**Debian / Ubuntu (`.deb`)**

```bash
sudo apt install ./ControlDesk-<version>-amd64.deb
```

Then start **ControlDesk** from your application menu, or run `controldesk`.

**Any distribution (AppImage)**

```bash
chmod +x ControlDesk-<version>-x86_64.AppImage
./ControlDesk-<version>-x86_64.AppImage
```

If the AppImage does not start on Ubuntu 22.04 or newer, install FUSE once: `sudo apt install libfuse2`.

**Verify your download.** Each release includes `SHA256SUMS.txt`:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

### Build from source

Requirements: Linux, Node.js 22+, npm, and build tools for native modules (`build-essential`, `python3`).

```bash
git clone https://github.com/MHussainR/Control_App.git
cd Control_App
npm install
npm run electron:build
```

The installers are written to `release/`.

## Getting started

1. Open **Courses** and add a course by choosing its folder (or import a whole parent folder).
2. Open any PDF from the course page. Annotate it, or click **Open in course notebook** to put it on a notebook page.
3. In the notebook, write beside and below each slide. Use **+ column** and **+ row** when you need more room.
4. Add tasks, write Markdown notes, and start a study session from the sidebar.

The [User guide](docs/USER_GUIDE.md) covers every screen and the keyboard shortcuts.

## Your data and privacy

Everything is stored on your machine in `~/.config/masters-os/` (the folder keeps its original name so earlier installs carry on working): the SQLite database, logs, backups and notebook images. Your course files are never copied or changed.

- **Back up** with Settings → Database → Backup Now. A backup is the database plus a folder with the notebook images. See [DATABASE.md](DATABASE.md#backup) for restoring.
- ControlDesk makes no network requests for its own features and collects nothing.

## Known limitations

- **Linux only.** Windows and macOS are not supported yet.
- **Touchpad pinch zoom needs a Wayland session.** Chromium does not receive pinch gestures under X11. Use `Ctrl` + scroll or the zoom buttons there.
- **Black ink is hard to see on the dark theme.** Pick a colour from the toolbar, or switch to the light theme.
- There is no restore button yet; restoring a backup is a manual copy ([instructions](DATABASE.md#backup)).
- The JSON export holds metadata only, not notebook pages or ink. Use a backup for those.

## Roadmap

These are ideas, not promises: a control-systems toolkit (transfer functions, state space, stability and time-domain plots), a research and thesis workspace (papers, citations, BibTeX), and an optional local-first study assistant. The early design notes are in the `phase_*.md` files.

## Development

```bash
npm install
npm run electron:dev     # Vite dev server + Electron
npm run typecheck        # TypeScript across renderer, main process and config
npm test                 # unit tests (rebuilds the native module for Node and back)
npm run build            # production build
```

```
electron/          Main process: database, filesystem, IPC
src/               Renderer: React UI
shared/            Types and IPC contracts shared by both
tests/             Unit tests
docs/              User guide and screenshots
```

See [DEVELOPMENT.md](DEVELOPMENT.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [DATABASE.md](DATABASE.md).

Built with Electron 45, React 18, TypeScript, Vite, SQLite ([better-sqlite3](https://github.com/WiseLibs/better-sqlite3)), [PDF.js](https://mozilla.github.io/pdf.js/), [pdf-lib](https://pdf-lib.js.org/), [KaTeX](https://katex.org/), [marked](https://marked.js.org/), [DOMPurify](https://github.com/cure53/DOMPurify) and [chokidar](https://github.com/paulmillr/chokidar). Their licences are listed in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## Contributing

Bug reports, ideas and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md). See the [changelog](CHANGELOG.md) for what changed in each release.

## License

ControlDesk is released under the [MIT License](LICENSE).
