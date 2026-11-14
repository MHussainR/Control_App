# Architecture

## Overview

Control App uses a layered architecture separating UI, application services, domain logic, and infrastructure.

```
┌─────────────────────────────────────────┐
│           React UI (src/)               │
├─────────────────────────────────────────┤
│         IPC Bridge (preload)            │
├─────────────────────────────────────────┤
│     Application Services (electron/)      │
│  Indexing · Search · Dashboard · Backup │
├─────────────────────────────────────────┤
│     Repositories / Domain (electron/)   │
│  Course · Document · Task · Tag         │
├─────────────────────────────────────────┤
│        Infrastructure (electron/)       │
│  SQLite · FileScanner · FileWatcher     │
└─────────────────────────────────────────┘
```

## Process Model

- **Main process**: Database, filesystem operations, file watcher, IPC handlers
- **Renderer process**: React UI, communicates only via `window.api` (contextBridge)

No database or filesystem logic runs in the renderer.

## Key Services

### IndexingService

Recursively scans a course directory, extracts file metadata, and upserts into SQLite. Runs asynchronously with progress events sent to the UI. Supports cancellation.

### FileWatcherService

Uses chokidar to monitor registered course directories. New unsupported-indexed files appear in `pending_files` for user confirmation. Deleted files are marked `is_missing = true` (never silently deleted).

### DocumentOpener

Opens files with the system default application. Phase 2 will add an internal `DocumentViewer` for PDFs; this abstraction allows swapping behavior per file type.

### SearchService

Searches filenames, paths, task titles/descriptions, and course names. Architecture supports future FTS5 full-text indexing.

## Future Extension Points (Phase 2+)

| Interface | Phase | Purpose |
|-----------|-------|---------|
| `DocumentViewer` | 2 | Internal PDF reader |
| `AnnotationService` | 2 | PDF annotation layer |
| `WorkspaceService` | 3 | Split-view study layouts |
| Plugin modules | 7+ | Optional feature modules |

## Data Flow

```
User's ~/Masters/ directory
        ↓
   FileScanner (recursive)
        ↓
   DocumentRepository (SQLite metadata)
        ↓
   React UI (browse, search, open)
```

The filesystem remains the source of truth for file contents. SQLite stores metadata only.

## IPC Contract

Defined in `shared/ipc.ts`. All renderer ↔ main communication uses typed channels. Adding a new feature requires:

1. Add channel to `IPC_CHANNELS`
2. Add handler in `electron/main.ts`
3. Expose in `electron/preload.ts`
4. Add to `IpcApi` interface
