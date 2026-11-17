# Development Guide

## Prerequisites

- Node.js 22+
- Linux desktop environment
- Build tools for native modules (`build-essential`, `python3`)

## Setup

```bash
npm install
```

`postinstall` runs `electron-rebuild` to compile `better-sqlite3` for Electron's Node version.

The preload script is bundled separately as CommonJS (`preload.cjs`) because ESM preload with imports is unreliable in Electron.

## Development Workflow

```bash
# Start dev server + Electron (rebuilds native modules for Electron first)
npm run electron:dev

# Verify native modules before launch (also runs automatically in electron:dev):
npm run verify:electron

# If you ran tests and get a better-sqlite3 version error, run:
npm run rebuild:electron

# Run tests
npm test

# Watch tests
npm run test:watch

# Build for production
npm run build
npm run electron:build
```

## Project Layout

```
control_app/
├── electron/
│   ├── main.ts                 # App entry, IPC handlers
│   ├── preload.ts              # Context bridge
│   ├── application/            # Business logic services
│   └── infrastructure/         # DB, filesystem, logging
├── src/
│   ├── ui/                     # React pages and components
│   ├── context/                # React context (theme)
│   ├── hooks/                  # Custom hooks
│   └── styles/                 # Global CSS
├── shared/
│   ├── types.ts                # Domain types
│   └── ipc.ts                  # IPC channel definitions
└── tests/                      # Vitest unit tests
```

## Adding a Feature

1. Define types in `shared/types.ts`
2. Add repository methods if persistence is needed
3. Create application service in `electron/application/`
4. Register IPC handler in `electron/main.ts`
5. Expose via `electron/preload.ts`
6. Build UI in `src/ui/`
7. Add tests in `tests/`

## Logging

Structured JSON logs written to `~/.config/masters-os/logs/masters-os-YYYY-MM-DD.log`.

## Phase Boundaries

**Phase 2 (implemented):** Internal PDF reader, annotations, bookmarks, page notes, export, workspace restore.

**Phase 3 (mostly implemented):** Markdown notes with math, notebooks with a handwriting canvas and PDF import, PDF links/backlinks, study sessions, search across notes.

**Phase 3 items still open:** deep links and source references, a course knowledge view, a calendar view, note version history, and print support.

**Not yet implemented (Phase 4+):**
- Control-system calculators / MATLAB / Python
- AI features
- Full `.rnote` editor (opens externally)

## Bulk course import

Use **Courses → Import from Folder** to create one course per subfolder (e.g. `Convex_Optimization/`, `Digital_Control/`). Nested folders like `Books/`, `Notes/` are indexed automatically.

## Git Conventions

Use conventional commit prefixes:

```
feat: add course management
fix: handle missing files on rescan
test: add search service tests
docs: update architecture
```
