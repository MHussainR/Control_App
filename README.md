# ControlDesk

A Linux desktop academic workspace for Control Systems Engineering master's students.

ControlDesk is a local-first application that organizes your courses, indexes existing filesystem directories, tracks tasks, and provides fast search — without copying or reorganizing your files.

**Phase 1** delivers the foundation: course management, filesystem indexing, document browser, tasks, dashboard, global search, and settings.

**Phase 2** adds the internal PDF reader with tablet/stylus annotations, bookmarks, page notes, reading position persistence, and annotated PDF export.

## Features

- Linux desktop application (Electron)
- Course management with existing-directory registration
- Recursive filesystem indexing (PDF, Markdown, Python, MATLAB, LaTeX, and more)
- File watcher for new/changed/deleted files
- Document browser with filters
- **Internal PDF reader** with pen, highlighter, shapes, text, eraser, undo/redo
- **Tablet/stylus support** via Pointer Events (pressure when available)
- PDF bookmarks, page notes, split-view notes panel
- Reading position persistence (page + zoom)
- Annotated PDF export (original file never modified)
- Task management with priorities and due dates
- Dashboard with courses, upcoming tasks, and recent documents
- Global search (`Ctrl+K`) and command palette (`Ctrl+Shift+P`)
- Dark / light / system themes
- SQLite database with backup and JSON export
- Offline-only — no telemetry, no cloud

## Requirements

- Linux (primary target)
- Node.js 20+
- npm

## Install

```bash
git clone <repo-url>
cd control_app
npm install
```

## Run (Development)

```bash
npm run electron:dev
```

This starts the Vite dev server and Electron window.

## Install the packaged app (no GitHub needed)

Build installers locally on a Linux machine:

```bash
npm install
npm run electron:build
```

Outputs land in `release/` (git-ignored):

- `ControlDesk-<version>-x86_64.AppImage` — run directly: `chmod +x` it, then double-click or run it.
- `ControlDesk-<version>-amd64.deb` — install with `sudo apt install ./"ControlDesk-0.1.0-amd64.deb"`.

All data stays on your machine in `~/.config/masters-os/` (SQLite database, logs, backups, notebook assets).
Your course files are never copied. Back up that folder to keep your notes and annotations.

## Build

```bash
npm run build
npm run electron:build
```

## Test

```bash
npm test
```

## Project Structure

```
electron/          Main process (database, filesystem, IPC)
src/               Renderer (React UI)
shared/            Shared types and IPC contracts
tests/             Unit tests
```

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — Layered architecture and extension points
- [DATABASE.md](DATABASE.md) — SQLite schema
- [DEVELOPMENT.md](DEVELOPMENT.md) — Development workflow

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Electron 33 |
| UI | React 18 + TypeScript |
| Build | Vite |
| Database | SQLite (better-sqlite3) |
| File watching | chokidar |

Electron was chosen for strong Linux filesystem APIs, mature SQLite integration, and a path toward Phase 2 PDF rendering (via PDF.js or native modules).

## License

MIT — see [LICENSE](LICENSE).
