# ControlDesk

[![CI](https://github.com/MHussainR/Control_App/actions/workflows/ci.yml/badge.svg)](https://github.com/MHussainR/Control_App/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A local-first Linux desktop workspace for Control Systems Engineering students: courses, PDFs, handwritten and typed notes, tasks and study sessions in one place.

ControlDesk organizes your existing course folders without copying or moving your files. Everything runs offline, with no accounts, no telemetry and no cloud.

> **Status:** early development (v0.1). Linux is the primary target. Expect rough edges, and back up your data folder (see [Your data](#your-data)).

## Features

**Courses and files**
- Course management with existing-directory registration and bulk import from a parent folder
- Recursive indexing (PDF, Markdown, Python, MATLAB, LaTeX and more) with a file watcher for new, changed and deleted files
- Document browser with filters, tags and a dashboard of recent work

**PDF reader**
- Pen, highlighter, shapes, text, eraser and undo/redo, with stylus and tablet support (pressure when available)
- Bookmarks, page notes, split-view notes panel and saved reading position
- Annotated PDF export (the original file is never modified)

**Notes and notebooks**
- Markdown notes with LaTeX math, backlinks and links to PDF pages
- Handwritten notebooks with a semi-infinite canvas, image support and PDF-to-notebook import

**Study workflow**
- Tasks with priorities and due dates, linked to documents and notes
- Study sessions with a timer, pause and history
- Global search (`Ctrl+K`) and command palette (`Ctrl+Shift+P`)

**General**
- Dark, light and system themes
- SQLite database with backup and JSON export

## Install

### Download (recommended)

Get the latest package from the [Releases](https://github.com/MHussainR/Control_App/releases) page.

**Debian / Ubuntu (`.deb`)**

```bash
sudo apt install ./ControlDesk-<version>-amd64.deb
```

Then start **ControlDesk** from your app menu, or run `controldesk`.

**Any distribution (AppImage)**

```bash
chmod +x ControlDesk-<version>-x86_64.AppImage
./ControlDesk-<version>-x86_64.AppImage
```

If the AppImage does not start on Ubuntu 22.04 or newer, install FUSE once: `sudo apt install libfuse2`.

Each release includes a `SHA256SUMS.txt` file so you can verify your download:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

### Build from source

Requirements: Linux, Node.js 20+, npm, and build tools for native modules (`build-essential`, `python3`).

```bash
git clone https://github.com/MHussainR/Control_App.git
cd Control_App
npm install
npm run electron:build
```

Installers are written to `release/`.

## Your data

All data stays on your machine in `~/.config/masters-os/` (SQLite database, logs, backups and notebook assets). Your course files are never copied. Back up that folder to keep your notes and annotations. The folder keeps its original name so existing installs keep working after the rename to ControlDesk.

## Development

```bash
npm install
npm run electron:dev     # Vite dev server + Electron
npm run typecheck        # TypeScript across renderer, main process and config
npm test                 # unit tests (rebuilds the native module for Node and back)
npm run build            # production build
```

Project layout:

```
electron/          Main process (database, filesystem, IPC)
src/               Renderer (React UI)
shared/            Shared types and IPC contracts
tests/             Unit tests
```

See [DEVELOPMENT.md](DEVELOPMENT.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [DATABASE.md](DATABASE.md) for details.

## Roadmap

Planned next, in rough order: Control Systems toolkit (transfer functions, state space, stability and time-domain analysis, plots), research and thesis workspace (literature, citations, BibTeX), an optional local-first study assistant, and release hardening. The detailed specs live in the `phase_*.md` files.

## Technology

Electron 33 · React 18 · TypeScript · Vite · SQLite (better-sqlite3) · PDF.js · KaTeX · chokidar

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).
