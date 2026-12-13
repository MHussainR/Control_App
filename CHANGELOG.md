# Changelog

## 0.1.1 - unreleased

**Back up before upgrading:** this version changes the database (migrations 009–011) and an
older version cannot open it afterwards.

### Fixed
- **Data loss in the PDF reader:** opening a PDF deleted its stored annotations (they were only
  written back on leaving the reader normally), and the newest stroke was not saved until the next one.
- **Data loss in notebooks:** ink was discarded when switching page within 400 ms, and changing the
  background or paper size could revert and then overwrite the page.
- Backups now include notebook images and finish before reporting success.
- The PDF viewer moves between pages by scrolling and with the arrow keys, tracks the page in
  continuous mode, and a zoomed page can be scrolled to its left edge.
- The eraser and select tool act on what is under the pointer, not on a wide area around it.

### Added
- Dark / light toggle in the sidebar.
- Course folders are rescanned at startup; course files are grouped by category.
- A default notebook for every course, and "Open in course notebook" for PDFs.
- Notebook page list (reorder, rename, duplicate, delete).
- Ellipse tool, pen and highlighter width, rule/grid spacing, zoom and pan.

### Changed
- Documentation: new README with screenshots, a user guide (`docs/USER_GUIDE.md`) and a third-party licence list.
- Plural wording fixes ("1 page", "1 open task").
- New notebook pages are a grid of A4 sheets instead of one continuous canvas. Imported PDFs place
  one slide per row. Pages made with 0.1.0 keep their original layout (and keep the "+ space" tool).
- Drawing tools are grouped in both toolbars.

### Known limitations
- Touchpad pinch zoom does not work in X11 sessions; use Ctrl + scroll or the zoom buttons.
- There is no restore button; see `DATABASE.md` to restore a backup by hand.
- The JSON export holds metadata only, not notebook pages or ink.
