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

## Status

**Implemented:** courses and indexing, the PDF reader with annotations, bookmarks and export, Markdown notes with maths, notebooks (sheet grid, course notebooks, PDF import), tasks, study sessions, search and backup.

**Not implemented yet:** deep links and source references, a course knowledge view, a calendar view, note version history, print support, control-system calculators (MATLAB / Python), AI features, and an in-app `.rnote` editor (those files open externally). The early design notes for these are in the `phase_*.md` files.

## Checking changes in the real app

Unit tests cover the logic; for UI behaviour, run the app against a throwaway profile so your own data is untouched:

```bash
npm run build:electron                                   # compile the main process once
npx vite &                                               # dev server on :5173
npx electron . --user-data-dir=/tmp/controldesk-dev      # app with its own empty profile
```

and set the notebook or PDF scenario up from the sample course folders you keep for testing. The data-loss regressions fixed in 0.1.1 (PDF annotations, notebook ink) were found by driving the real app, not by unit tests, so changes to saving code deserve a manual pass: draw, switch page or quit straight away, reopen, and check the mark is still there.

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
