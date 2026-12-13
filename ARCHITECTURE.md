# Architecture

## Overview

ControlDesk uses a layered architecture separating UI, application services, domain logic, and infrastructure.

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

Decides how a document opens: PDFs open in the built-in reader, everything else in the system's default application.

### NotebookAssetService

Stores the images that notebooks reference (imported PDF pages and pasted pictures) under `userData/notebook-assets/<notebook id>/`. Notebook ids, file names and extensions are validated, every path is confined to that folder, and an import's files carry a per-import prefix so importing several PDFs into one notebook never overwrites earlier pages. Images are served to the renderer through the custom `mastersos://asset/...` protocol.

### BackupService

Copies the SQLite database with SQLite's online backup API and, next to it, the notebook images folder, so a backup is complete. The JSON export holds metadata only.

### SearchService

Searches filenames, paths, task titles/descriptions, and course names. Architecture supports future FTS5 full-text indexing.

## Notebooks and ink

Handwriting is the most involved part of the renderer, so its main ideas are written down here.

**Pages are grids of sheets.** A notebook page is `grid_cols × grid_rows` fixed-size sheets (A4 by default, 794 × 1123 px), three across to start. Pages created before version 0.1.1 have `grid_cols = 0` and keep the original continuous, full-width canvas; both layouts are drawn by `src/ui/notebooks/InkCanvas.tsx` (variants `grid` and `scroll`).

**Strokes use normalised coordinates.** Every mark is stored with x and y between 0 and 1 relative to the whole canvas, so it does not depend on screen size. Adding a column or row therefore re-maps every mark (`rescaleStrokesForGrowth`) so each keeps its exact pixel position, and the "+ space" tool shifts everything below a line (`insertSpaceInStrokes`). Both live in `src/ui/notebooks/inkStrokeUtils.ts` and are unit-tested.

**Hit-testing is in pixels.** Eraser and select go through `src/utils/annotationHit.ts`, shared with the PDF reader. It measures the distance from the pointer to what is actually drawn (line segments, outlines of rectangles and ellipses) in screen pixels, and picks the nearest mark. Normalised units would make the reach depend on the canvas size.

**Saving never drops work.** Ink is saved with a short debounce. A pending save is flushed when the page is switched away from or the window closes (`beforeunload`), never cancelled, and a pending PDF-annotation save carries its own document id so it can only ever be written to the document it belongs to. A canvas only replaces what is on screen when the page itself changes.

**Course notebooks and PDF import.** Every course owns one default notebook (`notebooks.is_course_default`, unique per course). "Open in course notebook" runs, in the renderer: *prepare* (the main process adds a page linked to the document through `notebook_pages.source_document_id`), render each PDF page to an image with PDF.js, *save* each image as an asset, then *finalize* with one locked image stroke per slide laid out by `layoutPdfOnSheets` (`src/utils/pdfNotebookLayout.ts`). A failed import removes its page and images.

## Extension points

| Interface | Purpose |
|-----------|---------|
| `IPC_CHANNELS` / `IpcApi` (`shared/ipc.ts`) | The only way the UI reaches the main process |
| Migrations (`electron/infrastructure/database/migrations/`) | Every schema change is a new numbered file |
| Repositories (`electron/infrastructure/database/repositories/`) | All SQL lives here |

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

## Security Model

- The renderer is sandboxed (`sandbox: true`, `contextIsolation`, no Node access) and talks to the main process only through the typed IPC bridge.
- Every IPC call is rejected unless it comes from the app's own page (`isTrustedSender` in `electron/main.ts`), and low-level errors are mapped to user-safe messages.
- Markdown is sanitized with DOMPurify before it reaches the DOM; the packaged build ships a strict Content-Security-Policy.
- File access is allowlisted: PDFs outside registered courses can only be read after the user picks them in a native dialog; notebook asset IDs, names and extensions are validated and confined to the assets folder.
- External links open in the OS browser only for `http`, `https` and `mailto`; the window can never navigate away from the app.
- Course folders cannot be system locations (`/`, `/proc`, `/sys`, `/dev`, `/etc`, …), and the scanner has hard limits and ignores symlink loops.
- Routing uses `HashRouter` so the packaged app works from `file://`.

Security regression tests live in `tests/security.test.ts`.
