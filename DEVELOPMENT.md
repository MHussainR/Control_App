# Development Guide

## Prerequisites

- Node.js 20+
- Linux desktop environment
- Build tools for native modules (`build-essential`, `python3`)

## Setup

```bash
npm install
```

`postinstall` runs `electron-builder install-app-deps` to rebuild `better-sqlite3` for Electron.

## Development Workflow

```bash
# Start dev server + Electron (rebuilds native modules for Electron first)
npm run electron:dev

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

Structured JSON logs written to `userData/logs/masters-os-YYYY-MM-DD.log`.

## Phase Boundaries

**Do not implement in Phase 1:**
- PDF reader / annotation
- Handwritten notebooks
- LaTeX rendering
- Python/MATLAB execution
- AI features

Stub interfaces (`DocumentOpener`) exist for Phase 2 integration.

## Git Conventions

Use conventional commit prefixes:

```
feat: add course management
fix: handle missing files on rescan
test: add search service tests
docs: update architecture
```
