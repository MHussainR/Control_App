Yes. **Phase 2 should be the PDF + annotation + tablet experience**, because that is the feature that turns this from a course/file manager into the engineering workspace you actually want.

 I’d give the coding agent this prompt after Phase 1 is stable.

 # Master's OS — Phase 2: PDF Reader, Annotation & Engineering Workspace

 You are continuing development of **Master's OS**, a Linux desktop application for managing a Master's degree in Control Systems Engineering.

 Phase 1 established:

 - Linux desktop application
- Application shell
- SQLite database
- Course management
- Filesystem registration
- Filesystem indexing
- File watcher
- Document browser
- Global search
- Tasks
- Dashboard
- Settings
- Backup/export foundation

 Now implement **Phase 2**.

---

 # 1\. Phase 2 Goal

 The primary goal of Phase 2 is to build an excellent **PDF reading and annotation environment**, optimized for a student using a **drawing/writing tablet or stylus**.

 The user should be able to:

```
Open course
    ↓
Open PDF
    ↓
Read PDF
    ↓
Use writing tablet
    ↓
Handwrite directly on PDF
    ↓
Highlight important material
    ↓
Add notes
    ↓
Bookmark pages
    ↓
Save everything
    ↓
Close application
    ↓
Reopen later
    ↓
Continue exactly where they left off
```

 This is the most important feature of Phase 2.

 Do not implement AI, research management, control-system calculations, or advanced notebooks yet.

---

 # 2\. Core Principle

 The original PDF file must remain untouched.

 Treat the PDF as:

```
Original Document
        +
Annotation Layer
        +
Application Metadata
```

 Do NOT destructively modify the original PDF.

 For example:

```
~/Masters/Control/Lecture08.pdf
```

 remains the original.

 Annotations should be stored separately and associated with the document.

 The user can explicitly choose:

```
Export Annotated PDF
```

 to create:

```
Lecture08_annotated.pdf
```

---

 # 3\. Before Implementation

 Before writing the PDF system:

 1. Inspect the current Phase 1 architecture.
2. Identify the document abstraction.
3. Identify how document IDs are stored.
4. Identify the current database migration system.
5. Evaluate mature PDF rendering libraries compatible with the chosen stack.
6. Evaluate tablet/stylus input support on Linux.
7. Evaluate GPU acceleration options.
8. Decide how annotations should be persisted.
9. Document these decisions.

 Do not implement a custom PDF renderer if a mature library is available.

 Do not implement low-level stylus input from scratch unless absolutely necessary.

---

 # 4\. PDF Reader

 Create a dedicated PDF reader inside Master's OS.

 When a user clicks a PDF from the document browser, open it in the internal PDF reader.

 Example:

```
┌─────────────────────────────────────────────────────────────┐
│ ←  Lecture 08.pdf                 🔍     ⋮                  │
├──────────────┬──────────────────────────────────────────────┤
│              │                                               │
│  Thumbnails  │                                               │
│              │              PDF PAGE                         │
│     1        │                                               │
│     2        │         ẋ = Ax + Bu                          │
│     3        │                                               │
│   > 4        │                                               │
│     5        │                                               │
│              │                                               │
├──────────────┴───────────────────────────────────────────────┤
│ Page 4 / 84      −   100%   +       ✎   🖍   ◇   Eraser     │
└─────────────────────────────────────────────────────────────┘
```

---

 # 5\. PDF Navigation

 Implement:

 - Previous page
- Next page
- Page number input
- First page
- Last page
- Page thumbnails
- Table of contents if available
- PDF bookmarks if available
- Search
- Zoom
- Fit width
- Fit page
- Actual size
- Continuous scrolling
- Single-page mode
- Double-page mode

 Keyboard shortcuts:

```
Page Up          Previous page
Page Down        Next page
Home             First page
End              Last page

Ctrl + F         Search
Ctrl + +         Zoom in
Ctrl + -         Zoom out
Ctrl + 0         Reset zoom
```

 Adapt shortcuts if they conflict with the chosen framework.

---

 # 6\. PDF Tabs

 Allow multiple PDFs to be open.

 Example:

```
┌──────────────────────────────────────────────────────────────┐
│ Lecture 8.pdf │ Lecture 9.pdf │ Assignment 3.pdf │ +         │
└──────────────────────────────────────────────────────────────┘
```

 Each tab should preserve:

 - Current page
- Zoom
- Scroll position
- Annotation mode
- Search state where appropriate

 Opening an already-open document should switch to the existing tab rather than opening another copy.

---

 # 7\. Remember Reading Position

 Persist:

```
document_id
last_page
zoom_level
scroll_position
last_opened_at
```

 When the user reopens the PDF:

```
Continue reading?

Lecture 8.pdf
Page 37

[Continue] [Start from beginning]
```

 Or simply restore the previous position without asking if that feels better in the chosen UX.

 The preferred behavior is minimal friction.

---

 # 8\. PDF Search

 Implement text search inside PDFs.

 Example:

```
Ctrl + F

Search:
[ controllability ]

3 results

1 / 3
```

 Results should show:

```
Page 14
"...the system is controllable if..."

Page 27
"...controllability matrix..."

Page 31
"...rank of the controllability matrix..."
```

 Clicking a result should navigate to the page.

 If the PDF has no text layer, clearly indicate that text search is unavailable.

 Do not attempt OCR in this phase unless the chosen PDF stack already provides a reliable option.

 OCR can be Phase 3+.

---

 # 9\. Thumbnail Navigation

 Implement a thumbnail panel.

 Requirements:

 - Lazy loading
- Current page highlight
- Scrollable
- Click to navigate
- Reasonable performance for large PDFs

 For large PDFs, do not render every thumbnail at full resolution simultaneously.

 Use virtualization/lazy rendering where appropriate.

---

 # 10\. Annotation Architecture

 Create an annotation subsystem.

 Conceptually:

```
Document
   │
   └── AnnotationLayer
         │
         ├── Page 1
         │    ├── Stroke
         │    ├── Highlight
         │    └── Text
         │
         ├── Page 2
         │    └── Stroke
         │
         └── Page 37
              ├── Stroke
              ├── Highlight
              └── Note
```

 Annotations must have stable IDs.

---

 # 11\. Annotation Types

 Implement these initially:

 ## Freehand stroke

 Properties:

```
id
page
points
color
width
opacity
pressure_data
created_at
updated_at
```

 If pressure information is unavailable, gracefully fall back to constant width.

---

 ## Highlighter

 Properties similar to freehand strokes, but:

 - default translucent color
- wider stroke
- lower opacity
- optimized rendering

---

 ## Text annotation

 Support:

 - Text content
- Font size
- Font color
- Position
- Optional background

---

 ## Shape annotations

 Implement:

 - Line
- Arrow
- Rectangle
- Ellipse

 These are particularly useful for engineering diagrams.

---

 # 12\. Pen Tool

 The pen should feel excellent.

 Controls:

```
Pen
Color: Blue
Width: 2.5 px
Opacity: 100%
```

 Presets:

```
Black
Blue
Red
Green
```

 Allow custom colors eventually.

 Pen width presets:

```
1 px
2 px
3 px
5 px
8 px
```

 Allow custom width.

---

 # 13\. Highlighter

 Implement a dedicated highlighter.

 Defaults:

```
Yellow
Opacity: 25–35%
Width: 15–25 px
```

 Additional colors:

 - Yellow
- Green
- Blue
- Pink

 Highlighter strokes should visually blend with PDF text.

---

 # 14\. Eraser

 Support two modes:

 ### Stroke eraser

 Erase an entire annotation stroke.

 ### Area eraser

 Remove strokes intersecting the eraser area.

 If area erasing is technically expensive, implement stroke eraser first.

 The UX should make it obvious which mode is active.

---

 # 15\. Selection / Lasso

 Implement a lasso selection tool if feasible.

 User can draw around handwriting:

```
       ╭─────────────╮
       │ ẋ = Ax + Bu │
       ╰─────────────╯
```

 Then:

 - Move
- Delete
- Change color
- Change width
- Copy
- Paste

 If full transformation support is too complex for this phase, prioritize:

 1. Select
2. Move
3. Delete

---

 # 16\. Undo / Redo

 Annotation operations must have robust undo/redo.

 Support:

```
Ctrl + Z
Ctrl + Shift + Z
```

 Undo:

 - Stroke
- Highlight
- Text
- Shape
- Delete
- Move
- Paste

 Undo should work across annotation operations without corrupting the underlying PDF.

---

 # 17\. Tablet / Stylus Support

 This is one of the highest-priority parts of Phase 2.

 The application must support writing tablets on Linux.

 Investigate the actual input stack of the selected UI framework and Linux environment.

 Support, where available:

 - Stylus position
- Pressure
- Tilt if available
- Stylus buttons
- Eraser end
- High-frequency events

 Do NOT fake pressure sensitivity.

 If pressure is unavailable, use stable constant-width strokes.

---

 # 18\. Input Modes

 The user should be able to switch between:

```
🖱 Pan
✎ Pen
🖍 Highlighter
⌫ Eraser
◇ Select
T Text
↗ Arrow
▭ Rectangle
○ Circle
```

 The active tool must be visually obvious.

---

 # 19\. Pen / Pan Interaction

 Avoid frustrating conflicts between scrolling and handwriting.

 Provide explicit modes:

 ### Pan mode

 Stylus/mouse pans the document.

 ### Pen mode

 Stylus draws.

 ### Automatic stylus mode

 If technically reliable:

 - Stylus → draw
- Mouse → pan/select

 This would be ideal.

 However, reliability is more important than cleverness.

---

 # 20\. Palm Rejection

 Investigate whether the selected framework/OS input system can distinguish stylus and touch.

 If supported:

 - Stylus draws
- Palm/touch does not create accidental strokes

 If full palm rejection cannot be reliably implemented at the application level, document the limitation rather than implementing an unreliable hack.

---

 # 21\. Annotation Persistence

 Annotations must be saved independently of the PDF.

 Possible architecture:

```
database:
    annotations metadata

annotation storage:
    actual stroke/geometry data
```

 Choose the most robust approach based on performance.

 For many handwritten strokes, avoid creating an inefficient database row for every individual point if that causes excessive database size.

 A stroke can be stored as a serialized point array/blob/efficient format.

---

 # 22\. Annotation Autosave

 Annotations should autosave.

 Do NOT require:

```
Ctrl + S
```

 after every stroke.

 Use a short debounce mechanism.

 Example conceptual behavior:

```
User draws
     ↓
In-memory state updated immediately
     ↓
Autosave shortly after inactivity
     ↓
Persistent annotation state
```

 Do not perform expensive disk/database operations on every pointer event.

---

 # 23\. Crash Recovery

 If the application crashes while annotating, minimize lost work.

 Maintain a safe persistence strategy.

 Potentially:

```
in-memory annotation
       ↓
temporary journal
       ↓
persistent annotation store
```

 On next launch:

```
Recovered unsaved annotation changes.

[Restore] [Discard]
```

 Only implement this if it can be done reliably.

---

 # 24\. Annotation Rendering

 Annotation rendering should be smooth.

 The user's handwriting should appear immediately as they draw.

 Do not wait for a database save before rendering the stroke.

 Use:

```
Input event
   ↓
Immediate local rendering
   ↓
Background persistence
```

 The perceived latency should be extremely low.

 This is more important than fancy UI animations.

---

 # 25\. High-DPI Support

 Support:

 - HiDPI screens
- fractional scaling
- multiple monitor setups where possible

 Annotations should maintain correct physical positioning when zooming.

 Do not store annotation positions in screen pixels.

 Store coordinates relative to the PDF page.

 For example:

```
Page coordinate system

x = 0.423
y = 0.612
```

 or an equivalent page-coordinate system.

 This is extremely important.

---

 # 26\. Zoom and Annotations

 Annotations must remain correctly aligned at every zoom level.

 Test:

```
50%
75%
100%
125%
200%
400%
```

 A stroke written at 100% must remain exactly aligned when returning from 400%.

---

 # 27\. Page Rotation

 Support PDFs with rotated pages.

 Annotations must follow the page orientation.

 Test:

```
0°
90°
180°
270°
```

 where the PDF library supports these.

---

 # 28\. Dark Mode

 The application UI should support dark mode.

 Do NOT automatically invert PDF content unless explicitly requested.

 The PDF should normally remain in its original colors.

 Future enhancement:

```
PDF Dark Mode
```

 is not required now.

---

 # 29\. Document Metadata

 Add PDF-specific metadata to the database.

 Potential fields:

```
document_id
last_page
zoom_level
scroll_x
scroll_y
reading_progress
last_opened_at
```

 Do not duplicate information already available from the filesystem.

---

 # 30\. Bookmarks

 Implement application bookmarks.

 User can bookmark:

```
Lecture 8
Page 37

"Important derivation"
```

 Bookmark properties:

```
id
document_id
page
title
note
created_at
```

 Bookmarks should appear in a sidebar/panel.

 Clicking one navigates to the page.

---

 # 31\. Page Notes

 Allow the user to attach a simple note to a specific PDF page.

 Example:

```
Page 37

📝 My note:

"Professor skipped the derivation here.
Review Ogata chapter 8."
```

 This should be stored separately from freehand annotations.

---

 # 32\. Document ↔ Note Relationships

 Create the foundation for future notes.

 A page note should know:

```
document_id
page
```

 Eventually a full note can reference:

```
Document
Page
Annotation
Course
Task
```

 Do not build the full knowledge graph yet.

---

 # 33\. Split View

 Implement the first version of split view.

 At minimum:

```
PDF | Page Notes
```

 Example:

```
┌───────────────────────────────┬────────────────────────────┐
│                               │                            │
│          PDF                  │       Page Note            │
│                               │                            │
│       ẋ = Ax + Bu             │  Important:                │
│                               │                            │
│                               │  This equation assumes...  │
│                               │                            │
└───────────────────────────────┴────────────────────────────┘
```

 The split pane should be resizable.

 Do not implement the full notebook editor yet.

---

 # 34\. PDF + External Application

 Provide an option:

```
Open externally
```

 This launches the PDF in the system default viewer.

 This is useful as a fallback.

 The internal viewer remains the default.

---

 # 35\. Export Annotated PDF

 Implement:

```
Export → Annotated PDF
```

 The application should generate a new PDF.

 Never overwrite the original by default.

 Default filename:

```
OriginalName_annotated.pdf
```

 Example:

```
Lecture_08_annotated.pdf
```

---

 # 36\. Export Behavior

 The exported PDF should contain visible annotations.

 Where possible:

 - Preserve original PDF quality
- Preserve original page dimensions
- Preserve original text
- Preserve original images
- Preserve page rotation

 Handwritten annotations should appear at the correct positions.

---

 # 37\. Annotation Compatibility

 Investigate whether annotations can be exported using standard PDF annotation mechanisms.

 If freehand annotations are stored as standard PDF ink annotations, that is preferable.

 If the internal representation is custom, implement a reliable export layer.

 The internal representation and export format do not have to be identical.

---

 # 38. Document Lifecycle

 Opening a PDF should roughly work like:

```
User clicks PDF
       ↓
DocumentService
       ↓
Check file exists
       ↓
Load PDF
       ↓
Load document metadata
       ↓
Load annotations
       ↓
Restore page/zoom
       ↓
Display
```

 Closing:

```
Close PDF
       ↓
Flush pending annotation changes
       ↓
Save reading position
       ↓
Release PDF resources
```

---

 # 39\. Large PDF Performance

 Test with PDFs containing:

 - 10 pages
- 100 pages
- 500 pages
- 1000+ pages

 The application should not render all pages at once.

 Use:

 - lazy loading
- page virtualization
- cached rendering
- background rendering where appropriate

 Avoid excessive memory consumption.

---

 # 40\. PDF Rendering Cache

 If the selected PDF engine benefits from page rendering caches, implement a cache.

 Requirements:

 - bounded memory usage
- invalidate correctly when document changes
- do not cache unnecessarily huge bitmaps
- prioritize nearby pages

 For example:

```
Current page:
37

Priority:
36
37
38

Secondary:
35
39
```

 This can make page scrolling feel much smoother.

---

 # 41\. Workspace Restoration

 Persist the PDF workspace.

 For example:

```
Open tabs:
    Lecture 8.pdf
    Lecture 9.pdf
    Assignment 3.pdf

Active:
    Lecture 8.pdf

Page:
    37

Zoom:
    125%
```

 On restart, optionally restore the previous workspace.

 Add a setting:

```
Restore previous workspace on startup
[✓]
```

---

 # 42\. Contextual Course Information

 When viewing a PDF, show lightweight course context.

 Example:

```
Lecture 8.pdf

Modern Control Theory
CSE-501

📁 Course files
✓ 12 documents
✓ 3 tasks
```

 Do not waste screen space.

 The PDF should remain the focus.

---

 # 43\. Document Information Panel

 Provide a small document info panel.

 Show:

```
Lecture 8.pdf

Course:
Modern Control Theory

Path:
~/Masters/Modern-Control/Lecture_08.pdf

Pages:
84

Size:
12.4 MB

Modified:
September 28, 2026

Annotations:
37

Bookmarks:
4
```

---

 # 44\. Annotation Statistics

 Basic useful information:

```
Annotations: 37
Pages annotated: 14
Bookmarks: 4
Page notes: 8
```

 Do not turn this into gamification.

---

 # 45\. Keyboard Shortcuts

 Implement useful PDF shortcuts.

 Suggested:

```
Ctrl + F          Search
Ctrl + G          Go to page
Ctrl + +          Zoom in
Ctrl + -          Zoom out
Ctrl + 0          Reset zoom

N                 Next page
P                 Previous page

E                 Eraser
P                 Pen
H                 Highlighter
V                 Selection
Space             Pan temporarily

Ctrl + Z          Undo
Ctrl + Shift + Z  Redo

B                 Bookmark page
```

 Resolve conflicts sensibly.

 Allow customization later.

---

 # 46\. Temporary Tool Modifier

 A useful future-oriented interaction:

 While in pen mode:

```
Hold Space
```

 temporarily enables panning.

 This should be implemented if it feels natural in the chosen framework.

---

 # 47\. Selection of Annotation Color

 Provide a quick-access color palette.

 Example:

```
● Black
● Blue
● Red
● Green
● Yellow
● Purple
```

 The current color should be visually obvious.

---

 # 48\. Annotation Toolbar

 The toolbar should remain compact.

 Example:

```
[Pan] [Pen] [Highlight] [Eraser] [Select] [Text]
       [Color] [Width] [Undo] [Redo]
```

 Avoid a giant toolbar.

 The user should be able to hide it for distraction-free reading.

---

 # 49\. Focus Mode

 Provide:

```
Focus Mode
```

 This hides:

 - Sidebar
- Toolbar
- Course metadata
- Extra UI

 Leaving:

```
             PDF
```

 with minimal controls.

 Escape exits focus mode.

---

 # 50. Auto-save Indicator

 Display subtle status:

```
✓ Saved
```

 or:

```
Saving...
```

 Do not make this distracting.

---

 # 51\. Annotation Database Design

 Extend the Phase 1 database.

 Possible tables:

```
document_state
annotations
page_bookmarks
page_notes
```

 Example:

```
document_state
-----------------------------
document_id
last_page
zoom
scroll_x
scroll_y
updated_at
```

```
annotations
-----------------------------
id
document_id
page
type
data
created_at
updated_at
```

```
page_bookmarks
-----------------------------
id
document_id
page
title
note
created_at
```

```
page_notes
-----------------------------
id
document_id
page
content
created_at
updated_at
```

 Choose the exact schema based on the chosen implementation.

---

 # 52\. Annotation Data Format

 For freehand strokes, avoid storing every point as a separate relational row unless there is a compelling reason.

 A stroke could conceptually contain:

```
{
    page: 37,
    color: "#2457FF",
    width: 2.5,
    opacity: 1.0,
    points: [
        {x, y, pressure},
        {x, y, pressure},
        {x, y, pressure}
    ]
}
```

 Use a compact serialization format appropriate to the chosen language.

 The format must be versionable.

 For example:

```
annotation_schema_version: 1
```

 This is important because annotation storage will evolve.

---

 # 53\. Coordinate System

 Store annotation coordinates in **PDF page coordinates**, not screen coordinates.

 Never do this:

```
x = 843px
y = 612px
```

 because zoom/resolution changes would break positioning.

 Instead use a page-relative coordinate system.

 For example:

```
x = 0.423
y = 0.612
```

 or an equivalent coordinate system based on the PDF page dimensions.

 This must be handled consistently for:

 - rendering
- zooming
- exporting
- page rotation
- different display resolutions

---

 # 54\. Testing Annotation Accuracy

 Create tests for:

 ### Zoom

```
50%
100%
200%
400%
```

 ### Page rotation

```
0°
90°
180°
270°
```

 ### Different window sizes

```
1280×720
1920×1080
2560×1440
```

 ### HiDPI

 Test with scaling where available.

 The annotation should remain correctly positioned.

---

 # 55\. Tablet Testing

 Manually test:

 - slow handwriting
- fast handwriting
- small writing
- large writing
- continuous strokes
- pressure changes
- rapid page switching
- zooming while annotating
- accidental palm contact if applicable

 The primary criterion is:

 > Does writing feel natural?

 If handwriting feels laggy or unstable, fix that before adding more features.

---

 # 56\. Performance Requirements

 The PDF viewer should:

 - Open normal PDFs quickly
- Maintain smooth scrolling
- Maintain responsive UI while rendering pages
- Render strokes immediately
- Save annotations asynchronously
- Avoid excessive CPU usage while idle
- Avoid memory leaks

 Do not block the UI thread with:

 - PDF rendering
- annotation serialization
- database writes
- page thumbnail generation

---

 # 57\. Crash Safety

 Test:

 1. Open PDF.
2. Write annotations.
3. Kill application unexpectedly.
4. Restart.
5. Verify annotation persistence.

 Also test:

 1. Open PDF.
2. Add many annotations.
3. Close normally.
4. Reopen.
5. Verify all annotations.

---

 # 58\. Phase 2 UX Flow

 The final workflow should feel like this:

```
Dashboard
    ↓
Modern Control Theory
    ↓
Lecture 8.pdf
    ↓
PDF Reader
    ↓
Pen Mode
    ↓
Write:

        ẋ = Ax + Bu

    ↓
Highlight theorem
    ↓
Bookmark page 37
    ↓
Add page note:

"Review controllability proof."

    ↓
Continue reading
    ↓
Close application
    ↓
Reopen next day
    ↓
PDF opens at page 37
    ↓
Annotations still present
```

 This workflow should be polished before moving on.

---

 # 59\. Phase 2 Definition of Done

 Phase 2 is complete when the user can:

 ### Open

 Open a PDF from a course inside Master's OS.

 ### Read

 Navigate pages, zoom, search, use thumbnails and bookmarks.

 ### Annotate

 Use a Linux-compatible writing tablet to write directly over the PDF.

 ### Highlight

 Highlight text/content.

 ### Erase

 Erase annotations.

 ### Undo

 Undo/redo annotation operations.

 ### Save

 Close the application and reopen it without losing annotations.

 ### Restore

 Return to the same PDF page and approximate view state.

 ### Bookmark

 Bookmark important pages.

 ### Page note

 Attach a note to a page.

 ### Split view

 View PDF + page note simultaneously.

 ### Export

 Export an annotated copy of the PDF.

 ### Search

 Search PDF text and jump to results.

 ### Performance

 Large PDFs remain usable.

---

 # 60\. What NOT to Implement Yet

 Do NOT implement these unless required to make Phase 2 work:

 - AI assistant
- OCR
- handwriting-to-text
- handwriting-to-LaTeX
- full Markdown editor
- infinite canvas notebook
- flashcards
- research manager
- citation manager
- knowledge graph
- control-system calculator
- MATLAB integration
- Python IDE
- block-diagram editor
- automatic study planning
- cloud synchronization

 These belong to later phases.

---

 # 61\. Important Quality Rule

 Do not sacrifice annotation quality for feature count.

 If you have to choose between:

```
10 additional features
```

 and:

```
excellent stylus latency
+
reliable annotation persistence
+
accurate PDF positioning
```

 choose the second.

 The annotation experience is the defining feature of Phase 2.

---

 # 62\. Final Instruction

 Start by inspecting the completed Phase 1 implementation.

 Then:

 1. Evaluate the current architecture.
2. Evaluate PDF rendering options.
3. Evaluate Linux tablet/stylus input options.
4. Propose the PDF/annotation architecture.
5. Extend the database with migrations.
6. Implement the PDF reader.
7. Implement annotation rendering.
8. Implement pen input.
9. Implement highlighter.
10. Implement eraser.
11. Implement undo/redo.
12. Implement bookmarks.
13. Implement page notes.
14. Implement reading-position persistence.
15. Implement split view.
16. Implement annotated PDF export.
17. Add tests.
18. Perform performance testing.
19. Perform manual tablet testing.
20. Document the new architecture.

 Do not rewrite Phase 1 unnecessarily.

 Reuse existing services and abstractions.

 The final result should feel like a **serious Linux academic PDF workstation**, not a basic PDF viewer with a drawing feature attached.

 The most important success criterion is:

 > **I can open my Control Systems lecture PDF, pick up my writing tablet, and comfortably work through the lecture by writing equations, drawing diagrams, highlighting material, and leaving notes — and everything is still there when I come back tomorrow.**