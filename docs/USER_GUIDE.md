# ControlDesk user guide

ControlDesk keeps your course material in one place: PDFs and slides, handwritten notebooks, Markdown notes, tasks and study time. It works offline and never changes your original files.

- [Courses](#courses)
- [The PDF reader](#the-pdf-reader)
- [Notebooks](#notebooks)
- [Notes, tasks and study sessions](#notes-tasks-and-study-sessions)
- [Search and shortcuts](#search-and-shortcuts)
- [Backup and your data](#backup-and-your-data)
- [Troubleshooting](#troubleshooting)

## Courses

A course is a name plus a folder on your disk.

- **Add a course:** Courses → add a course, then choose its folder. Or import a parent folder: every sub-folder becomes a course.
- **Indexing:** ControlDesk scans the folder (including sub-folders) for PDFs, Markdown, text, Python, MATLAB, LaTeX, notebooks, images, Word and Rnote files. It scans again every time the app starts, and a file watcher picks up files you add, change or delete while it runs. A file that disappears is marked **Missing**, never silently removed; click it to point ControlDesk at the new location.
- **The course page** lists the files in groups: **Notes** (Markdown, text, LaTeX, Word), **Books**, **PDFs**, **Rnote files** and **Other**. A PDF is a *book* when it sits in a folder named `book`, `books`, `ebook` or `textbooks` (or the filename says so), and a *note* when it sits in a `notes` or `lecture` folder. Everything else is a plain PDF. Click a file to open it.
- **Course notebook** (button at the top): the notebook that belongs to this course.

## The PDF reader

Open a PDF from a course page or the Documents list. Several PDFs can be open in tabs.

**Reading**
- Scroll, or use the arrow keys. In *single-page* mode (the `1` button), scrolling past the bottom of a page moves to the next one; in *continuous* mode (the `∞` button) the pages form one long scroll and the page counter follows you. ControlDesk remembers which mode you chose.
- Zoom with the `−` and `+` buttons, `Ctrl` + `+` / `-`, or the **W** (fit width) and **P** (fit page) buttons. When a zoomed page is wider than the window, `←` and `→` scroll sideways.
- **Pages** shows thumbnails, **TOC** the outline, and `Ctrl+F` searches the text.
- The reader remembers your page, zoom and scroll position for each PDF.

**Annotating**
- Tools: select, pan, pen, highlighter, eraser, line, arrow, rectangle, ellipse and text. Pick a colour and a width in the toolbar.
- The **eraser** removes whatever is under it; press and drag to wipe several marks at once. One undo brings a whole drag back.
- Annotations are stored in ControlDesk's database. **The PDF itself is never changed.** To get a copy with the marks drawn in, use **Export PDF**.
- Add **bookmarks**, and write a **page note** (Notes panel) for each page.

**Open in course notebook** adds the PDF to the course's notebook (see below).

## Notebooks

Notebooks are for handwriting and sketching: lecture notes, worked examples, homework.

**The course notebook.** Every course has its own notebook, created automatically ("*Course name* Notebook"). You can make other notebooks too (Notebooks → New Notebook). A notebook is a list of **pages**, shown in the panel on the left. Use **+ Page** to add one after the current page, drag pages to reorder them, double-click a title to rename, and use the icons that appear on hover to duplicate or delete a page. Hide the list with the **« Pages** button.

**Sheets.** A page is a grid of A4 sheets: three side by side to start. Use **+ column** and **+ row** in the toolbar to add more; your ink keeps its place. The **Undo** button also takes back an added column or row.

**Slides.** Click **Open in course notebook** on a PDF and each PDF page becomes a slide on its own row, at the top-left of the first sheet and no taller than half of it. The rest of the row is free for your notes. Opening the same PDF again takes you back to that page instead of adding a copy. If you want to redo an import, delete the page from the list and open the PDF again.

**Drawing.** The toolbar groups the tools: *select / pan*, then *pen / highlighter / eraser*, then *line / rectangle / ellipse*, then *text*.
- A slider sets the pen or highlighter thickness; the colour dots set the colour. Both are remembered.
- With the **select** tool, click a mark or drag a box around several, then move them, copy (`Ctrl+C`), paste (`Ctrl+V`) or delete them. You can also paste an image from the clipboard.
- The **eraser** shows a ring and removes whatever it touches. Press and drag to erase more, and one **Undo** restores the whole drag.
- On the dark theme, black ink is hard to see; choose another colour.

**Moving around.** Zoom with the `−` / `+` buttons, the zoom menu, `Ctrl` + scroll, or a touchpad pinch (pinch needs a Wayland session). Scroll with the wheel or two fingers; use the **pan** tool or the middle mouse button to drag the page. ControlDesk remembers your zoom for each page.

**The right-hand panel** (Metadata) holds the notebook title, its course, the page title, the **Background** (blank, ruled, grid, engineering, dots or Cornell) and a slider for the **line or grid spacing**, plus typed notes for the page and **Export** (Markdown). Hide it with **Hide panel**.

**Notebooks from older versions.** Pages made before version 0.1.1 keep their original layout, one tall scrolling canvas. They have an extra **+ space** tool: click where you want room, and everything below moves down.

## Notes, tasks and study sessions

- **Notes** are Markdown with LaTeX maths (`$...$` and `$$...$$`). They can link to PDF pages, tasks and other notes, and show backlinks.
- **Tasks** have a priority, a due date and an optional course, and can point at a document or note.
- **Study sessions:** start a timer from the Study page or with `Ctrl+Shift+S`. Pause and resume, and the history shows how long you spent on what.

## Search and shortcuts

`Ctrl+K` searches file names, courses and tasks. `Ctrl+Shift+P` opens the command palette.

| Shortcut | Action |
|---|---|
| `Ctrl+K` | Global search |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+N` / `Ctrl+Shift+N` | Go to Notes / Notebooks |
| `Ctrl+Shift+S` | Start or stop a study session |

**PDF reader**

| Shortcut | Action |
|---|---|
| `↑` `↓` | Scroll; past a page edge, change page (single-page mode). `Shift` scrolls a screenful |
| `←` `→` | Scroll sideways when zoomed in, otherwise previous / next page |
| `Page Up` / `P`, `Page Down` / `N` | Previous / next page |
| `Home`, `End` | First / last page |
| `Ctrl` + `+` / `-` / `0` | Zoom in / out / reset |
| `Ctrl+F` | Search the PDF |
| `E`, `H`, `V` | Eraser, highlighter, select |
| `B` | Bookmark this page |
| `Space` (hold) | Pan while held |
| `Delete` | Delete the selected annotation |
| `Ctrl+Z`, `Ctrl+Shift+Z` | Undo, redo |
| `Esc` | Leave focus mode, close search |

**Notebooks**

| Shortcut | Action |
|---|---|
| `Ctrl` + scroll, touchpad pinch | Zoom |
| Middle mouse drag | Pan |
| `Ctrl+C` / `Ctrl+V` | Copy / paste the selected marks, or paste an image |
| `Delete` | Delete the selected marks |
| `Esc` | Clear the selection |

## Backup and your data

ControlDesk stores everything in `~/.config/masters-os/`. **Settings → Database → Backup Now** copies the database and the notebook images into `~/.config/masters-os/backups/`. To restore one, follow [DATABASE.md](../DATABASE.md#backup). Your course files are never part of a backup, because ControlDesk never moves or copies them, so keep your own copies of those.

**Export Metadata (JSON)** saves courses, documents, tasks, tags and similar records. It does not include notebook pages or ink; use a backup for those.

Back up before installing a new version: some releases change the database, and older versions cannot open a newer database.

## Troubleshooting

| Problem | What to try |
|---|---|
| The AppImage does not start | `sudo apt install libfuse2`, then run it again. |
| Pinch-to-zoom does nothing | You are on an X11 session. Use `Ctrl` + scroll or the zoom buttons, or log in with a Wayland session. |
| A file shows **Missing** | The file was moved or deleted. Click it to locate it again, or **Rescan** the course. |
| A new file does not appear | Click **Rescan** on the course page. Check that it is inside the course folder and is a supported type. |
| `NODE_MODULE_VERSION` error when building | Run `npm run rebuild:electron`. |
| Something looks wrong after an upgrade | Quit, restore your backup (see [DATABASE.md](../DATABASE.md#backup)) and [open an issue](https://github.com/MHussainR/Control_App/issues) with the log from `~/.config/masters-os/logs/`. |
