Phase 3 should build the **actual study workspace around the PDF system**: structured notes, handwritten notebooks, LaTeX/math, linking notes to lectures/pages, study sessions, and a better task/study workflow. It should still avoid AI and advanced control-engineering tools for now.

 # Master's OS — Phase 3: Notes, Notebooks & Study Workspace

 You are continuing development of **Master's OS**, a Linux desktop application for managing a Master's degree in Control Systems Engineering.

 Phase 1 established the academic management foundation.

 Phase 2 established the PDF reading, annotation, tablet, bookmarking, and page-note experience.

 Now implement **Phase 3**.

---

 # 1\. Phase 3 Goal

 Transform Master's OS from:

 > "A course manager with a PDF annotator"

 into:

 > "A unified study workspace where PDFs, handwritten notes, typed notes, equations, tasks, and study sessions are connected."

 The central idea is:

```
Course
   │
   ├── Documents
   │     ├── Lecture PDF
   │     ├── Assignment
   │     └── Reference paper
   │
   ├── Notes
   │     ├── Typed notes
   │     ├── Handwritten notes
   │     └── Lecture notes
   │
   ├── Tasks
   │
   └── Study Sessions
```

 The user should no longer need to jump between multiple unrelated applications to study.

---

 # 2\. Phase 3 Priorities

 Implement these in approximately this order:

 1. Notes system
2. Notebook system
3. Handwritten canvas
4. Markdown support
5. LaTeX/math support
6. PDF ↔ note linking
7. Note ↔ course/document relationships
8. Study sessions
9. Study activity history
10. Improved task/document integration
11. Workspace layouts
12. Global academic search

 Do not implement AI yet.

---

 # 3\. Important Design Principle

 Do not make one giant "Notes" feature.

 There should be distinct concepts:

```
Page Note
```

 A small note attached to a PDF page.

```
Document Note
```

 A note associated with an entire document.

```
Notebook
```

 A larger collection of pages belonging to a course/topic.

```
Study Note
```

 A reusable knowledge item that can reference multiple documents.

 The architecture should support relationships between these objects.

---

 # 4\. Notes System

 Create a proper notes subsystem.

 A note should have:

```
id
title
content
course_id
created_at
updated_at
created_from
```

 Potential future fields:

```
parent_note_id
notebook_id
tags
```

 Do not make notes unnecessarily hierarchical yet.

---

 # 5\. Note Types

 Initially support:

```
Markdown Note
Handwritten Note
Mixed Note
```

 A mixed note is particularly important.

 Example:

```
┌──────────────────────────────────────┐
│ Controllability                      │
│                                      │
│ A system is controllable if...       │
│                                      │
│        ẋ = Ax + Bu                  │
│                                      │
│ [handwritten diagram]                │
│                                      │
│ The key idea is that...              │
└──────────────────────────────────────┘
```

 The user should eventually be able to combine typed text, equations, images, and handwriting.

---

 # 6\. Markdown Notes

 Implement a proper Markdown editor.

 Support:

```
Headings
Bold
Italic
Lists
Numbered lists
Code blocks
Inline code
Links
Images
Tables
Block quotes
```

 Keyboard-friendly editing is important.

 Do not build a word processor.

 Markdown should remain the underlying text representation.

---

 # 7\. Markdown Preview

 Provide:

```
Edit
Preview
Split
```

 Example:

```
┌───────────────────────┬────────────────────────┐
│ Markdown              │ Preview                │
│                       │                        │
│ # Controllability     │ Controllability        │
│                       │                        │
│ A system is...        │ A system is...         │
└───────────────────────┴────────────────────────┘
```

 The split ratio should be adjustable.

---

 # 8\. LaTeX / Math

 Control systems engineering involves mathematics constantly.

 Math support is therefore a first-class feature.

 Support equations such as:

```
$$
\dot{x} = Ax + Bu
$$
```

 and:

```
$$
y = Cx + Du
$$
```

 Render them cleanly in preview mode.

 Support inline math:

```
The eigenvalues of $A$ determine stability.
```

 Do not create a custom mathematical parser.

 Use a mature LaTeX/math rendering library appropriate to the chosen stack.

---

 # 9\. Equation Editing

 Make entering equations convenient.

 For example:

```
Ctrl + M
```

 could insert:

```
$$

$$
```

 or another sensible interaction.

 Provide a small math toolbar if useful:

```
α β γ
∞ ∑ ∫
ẋ ẍ
A⁻¹
λ
```

 Do not make the toolbar enormous.

 Keyboard entry must remain the primary method.

---

 # 10\. Notebook System

 Implement notebooks.

 A notebook belongs to a course or can optionally be independent.

 Example:

```
Modern Control Theory

📓 Lecture Notes
📓 Exam Preparation
📓 State Space
📓 Stability
📓 Personal Derivations
```

 Notebook fields:

```
id
name
description
course_id
created_at
updated_at
```

---

 # 11\. Notebook Pages

 A notebook contains ordered pages.

```
Notebook
    │
    ├── Page 1
    ├── Page 2
    ├── Page 3
    └── Page 4
```

 Page fields:

```
id
notebook_id
title
position
created_at
updated_at
```

 Pages can contain:

 - Markdown
- Math
- Images
- Handwriting
- Links
- PDF references

---

 # 12\. Notebook UI

 Design something similar to:

```
┌─────────────────────────────────────────────────────────────┐
│ Lecture Notes                                      + Page   │
├───────────────┬─────────────────────────────────────────────┤
│ Pages         │                                             │
│               │  State Space Representation                 │
│ 1 Introduction│                                             │
│ 2 State Space │  A system can be represented as:            │
│ 3 Stability   │                                             │
│ >4 Examples   │            ẋ = Ax + Bu                      │
│ 5 Exercises   │                                             │
│               │  ...                                        │
└───────────────┴─────────────────────────────────────────────┘
```

 Pages should be reorderable.

---

 # 13\. Handwritten Notebook

 Implement a freeform handwritten notebook.

 This is different from PDF annotation.

 PDF annotation:

```
handwriting ON TOP of an existing document
```

 Notebook:

```
a blank workspace for creating new material
```

 The notebook canvas should support:

 - Pen
- Highlighter
- Eraser
- Selection
- Shapes
- Text
- Images
- Undo/redo

 Reuse the annotation engine from Phase 2 wherever possible.

 Do not build a second handwriting engine.

---

 # 14\. Infinite Canvas vs Fixed Pages

 For Phase 3, use **fixed-size pages** rather than a true infinite canvas unless the existing architecture makes an infinite canvas trivial.

 Why:

 - Easier persistence
- Easier export
- Easier printing
- Easier PDF conversion
- Better organization

 The architecture should nevertheless avoid making future infinite canvas support impossible.

---

 # 15\. Notebook Page Sizes

 Support at least:

```
A4 Portrait
A4 Landscape
Letter Portrait
Letter Landscape
```

 Default:

```
A4 Portrait
```

 Allow page background:

```
Blank
Ruled
Grid
Engineering Grid
```

---

 # 16\. Engineering Grid

 Add a useful engineering-paper background.

 Example:

```
┼──┼──┼──┼──┼──┼
│  │  │  │  │  │
┼──┼──┼──┼──┼──┼
│  │  │  │  │  │
┼──┼──┼──┼──┼──┼
```

 The grid should be a rendering layer.

 Do not store every grid line as an object.

---

 # 17\. Handwriting Engine Reuse

 The same stroke representation from Phase 2 should be reused.

 Conceptually:

```
Stroke
    ↓
points
color
width
opacity
pressure
```

 The notebook should use the same rendering/persistence engine.

 Do not duplicate code.

---

 # 18\. Mixed Content

 A notebook page should eventually be able to contain:

```
Text
+
Math
+
Handwriting
+
Images
+
Shapes
+
PDF references
```

 Use a document model that can represent blocks/elements.

 Conceptually:

```
Page
 ├── TextBlock
 ├── EquationBlock
 ├── DrawingBlock
 ├── ImageBlock
 └── DocumentReference
```

 Do not implement every block type immediately.

 Start with:

```
TextBlock
EquationBlock
DrawingBlock
```

---

 # 19\. PDF ↔ Notes Linking

 This is one of the most important Phase 3 features.

 From a PDF page:

```
Lecture 8.pdf
Page 37

[Create Note]
```

 The created note should automatically remember:

```
document_id
page = 37
```

---

 # 20\. Note References

 A note should be able to reference a document.

 Example:

```
My note:

The professor's explanation of controllability
is particularly important.

Source:
Lecture 8.pdf — Page 37
```

 Clicking the source should open the PDF at page 37.

---

 # 21\. Deep Links

 Create an internal deep-link system.

 Conceptually:

```
masteros://document/123/page/37
```

 and:

```
masteros://note/456
```

 and:

```
masteros://course/12
```

 Do not necessarily expose these URLs to users yet.

 The purpose is to create a consistent internal navigation mechanism.

---

 # 22\. Annotation ↔ Note Linking

 Allow a user to select an annotation or highlighted region and create a note reference.

 Example:

```
[Highlighted equation]

        ↓

Create Note

"Understand why this matrix is full rank."
```

 The note should retain the relationship to:

```
Document
Page
Annotation
```

 This will be extremely useful later.

---

 # 23\. Source References

 Implement a generic reference object.

 Conceptually:

```
Reference
    type
    document_id
    page
    annotation_id
    position
```

 This will later support:

```
Note → PDF
Note → Page
Note → Annotation
Task → PDF
Task → Note
Research paper → Note
```

 Do not hard-code every relationship separately.

---

 # 24\. Backlinks

 If a document has notes referencing it, show:

```
Lecture 8.pdf

Referenced by:

📝 Controllability Notes
📝 Exam Preparation
📝 Assignment 3
```

 Clicking a backlink opens the relevant note.

 Similarly, notes should show their sources.

---

 # 25\. Course Knowledge View

 Add a simple course knowledge page.

 Example:

```
Modern Control Theory

Documents       18
Notes           27
Notebooks       4
Tasks           9

Recent notes:
- Controllability
- Observability
- State feedback

Referenced documents:
- Lecture 8
- Lecture 9
- Ogata Chapter 6
```

 Do not implement a graph visualization yet.

---

 # 26\. Tags

 Improve the Phase 1 tagging system.

 Example tags:

```
#important
#exam
#assignment
#proof
#definition
#formula
#example
#review
```

 Allow notes and documents to have tags.

---

 # 27\. Tag Navigation

 Clicking:

```
#exam
```

 should show:

```
Exam

Notes
Documents
Tasks
Bookmarks
```

 This should be a unified search/filter rather than separate systems.

---

 # 28\. Study Sessions

 Implement study sessions.

 The user can start:

```
Start Study Session
```

 Choose:

```
Course:
Modern Control Theory

Activity:
Reading
Notes
Assignment
Revision
```

 Then:

```
[Start]
```

---

 # 29\. Study Session Timer

 Provide:

```
Modern Control Theory

Reading

00:42:17

[Pause] [Finish]
```

 The timer must continue reliably if the user switches views.

 Do not make the timer a gamified productivity system.

---

 # 30\. Study Session Data

 Store:

```
id
course_id
activity_type
started_at
ended_at
duration
```

 Optional:

```
document_id
note_id
```

 This allows:

```
42 minutes spent on Lecture 8
```

 without requiring manual entry.

---

 # 31\. Automatic Activity Association

 If a study session is active and the user opens:

```
Lecture 8.pdf
```

 the session can optionally associate the document.

 Similarly:

```
Note: Controllability
```

 can be associated.

 Do this only if it is reliable and transparent.

 Do not secretly track user activity.

---

 # 32\. Privacy

 Study activity is personal data.

 Keep it local.

 No telemetry.

 No automatic cloud upload.

 No external analytics.

---

 # 33\. Study History

 Create a simple history view.

 Example:

```
Study History

Today
Modern Control Theory     1h 24m
Estimation                  42m

Yesterday
Modern Control Theory       58m

This Week
Modern Control Theory      4h 21m
Estimation                 3h 14m
Robotics                   2h 07m
```

 Do not add productivity scores.

 Do not judge the user.

---

 # 34\. Calendar View

 Provide a simple calendar/history view if practical.

 Show study sessions and due tasks.

 Do not create a full calendar application.

---

 # 35\. Task ↔ Document Linking

 Improve Phase 1 tasks.

 A task should be able to reference:

```
Document
Page
Note
```

 Example:

```
Assignment 3

Source:
Lecture 8.pdf — Page 37

Related note:
Controllability
```

 Clicking the source opens it.

---

 # 36\. "Study This" Workflow

 From a PDF, provide:

```
⋮ → Study this document
```

 This creates a study context.

 Example:

```
Study Session

Document:
Lecture 8.pdf

Related:
3 notes
2 tasks
4 bookmarks

[Start]
```

 The user can work through the material without navigating manually.

---

 # 37\. Workspace

 Create a workspace concept.

 A workspace can contain:

```
PDF
+
Notebook
+
Task list
+
Notes
```

 Example:

```
┌───────────────────────────────┬───────────────────────────┐
│                               │ Notebook                  │
│                               │                           │
│          Lecture PDF          │ Controllability           │
│                               │                           │
│                               │ ẋ = Ax + Bu              │
├───────────────────────────────┼───────────────────────────┤
│ Tasks                         │ Page Notes                │
│                               │                           │
│ □ Read section 4              │ Important proof           │
│ □ Solve exercise 3            │                           │
└───────────────────────────────┴───────────────────────────┘
```

---

 # 38\. Workspace Layouts

 Support a few predefined layouts:

```
PDF Focus
PDF + Notes
PDF + Notebook
Notebook Focus
Research
```

 Do not create a complex window-management system.

---

 # 39\. Workspace Persistence

 Remember:

```
open documents
active notebook
panel sizes
selected page
scroll positions
```

 When the user reopens a workspace, restore it.

---

 # 40\. Drag and Drop

 Support useful drag/drop operations.

 Examples:

 Drag PDF into notebook:

```
Lecture 8.pdf
        ↓
Notebook page
        ↓
[PDF Reference]
```

 Drag document into task:

```
Lecture 8.pdf
        ↓
Assignment task
        ↓
Related document
```

 Drag note into course if necessary.

---

 # 41\. Images

 Allow images inside notes.

 Support:

```
PNG
JPG
JPEG
SVG
```

 Useful for:

 - screenshots
- diagrams
- plots
- scanned handwritten work

 Do not automatically upload images anywhere.

---

 # 42\. Clipboard

 Support copying/pasting:

 - Text
- Images
- Annotations where practical
- Equations as text

 Example:

 Copy equation:

```
x_dot = Ax + Bu
```

 Paste into Markdown/math editor.

---

 # 43\. PDF Screenshot / Snippet

 Add:

```
Copy region to note
```

 The user can select an area of a PDF and insert it into a note.

 Example:

```
PDF

┌─────────────────────┐
│ ẋ = Ax + Bu         │
│ y = Cx + Du         │
└─────────────────────┘

        ↓

Notebook

[image/snippet]
```

 Store the image efficiently.

 The source relationship should remain attached:

```
Source:
Lecture 8.pdf — Page 37
```

---

 # 44\. Snippet Workflow

 The ideal workflow:

```
Select region
    ↓
Copy to note
    ↓
Choose notebook/page
    ↓
Insert image
    ↓
Automatically create source reference
```

 Do not require the user to manually type where the image came from.

---

 # 45\. Note Search

 Global search should now include:

```
Courses
Documents
Tasks
Notes
Notebooks
Bookmarks
Page notes
Tags
```

 Search results should indicate the object type.

 Example:

```
Search: controllability

📄 Lecture 8.pdf
   Document

📝 Controllability
   Note

📓 Lecture Notes → Page 12
   Notebook

✓ Assignment 3
   Task
```

---

 # 46\. Search Ranking

 Use sensible ranking.

 Exact title match should be more prominent than a weak body match.

 Possible priority:

```
Exact title
Exact filename
Tag
Heading
Body
Path
```

 Do not introduce complex AI search yet.

---

 # 47\. Recent Items

 Improve the dashboard:

```
Recently opened
Recently edited
Recently annotated
Recently studied
```

 Example:

```
Recent

📄 Lecture 8.pdf
   Opened 10 minutes ago

📝 Controllability
   Edited 22 minutes ago

📓 Exam Preparation
   Edited yesterday
```

---

 # 48\. Favorites

 Allow users to favorite:

 - Courses
- Documents
- Notes
- Notebooks

 Example:

```
⭐ Modern Control Theory
⭐ Lecture 8.pdf
⭐ Controllability Notes
```

 Keep this simple.

---

 # 49\. Archive

 Do not delete important academic material unnecessarily.

 Allow:

```
Archive Course
Archive Notebook
```

 Archived items disappear from the normal workspace but remain recoverable.

---

 # 50\. Import / Export Notes

 Provide note export.

 Support at minimum:

```
Markdown
PDF
```

 For handwritten notebooks:

```
PDF
PNG
```

 If feasible.

 Do not sacrifice reliability for many export formats.

---

 # 51\. Notebook PDF Export

 A notebook page should be exportable as PDF.

 Example:

```
Exam_Preparation.pdf
```

 Preserve:

 - handwriting
- text
- equations
- images
- page background

---

 # 52\. Print Support

 Where supported by the Linux framework:

```
File → Print
```

 for:

 - notes
- notebook pages
- PDFs

 Do not build a custom print system if the OS/framework already provides one.

---

 # 53\. Autosave

 Notes and notebooks should autosave.

 Do not require:

```
Ctrl + S
```

 for normal editing.

 Still support Ctrl+S as an explicit save/flush operation.

---

 # 54\. Versioning

 Do not build full Git-like version control.

 However, consider lightweight revision metadata:

```
created_at
updated_at
```

 For critical notes, future versions may be introduced.

 Do not overengineer this now.

---

 # 55\. Database Additions

 Extend the schema with migrations.

 Potential tables:

```
notes
notebooks
notebook_pages
note_references
page_references
study_sessions
favorites
```

 Possible structure:

```
notes
------------------------
id
course_id
notebook_id
title
type
content
created_at
updated_at
```

```
notebooks
------------------------
id
course_id
name
description
created_at
updated_at
```

```
notebook_pages
------------------------
id
notebook_id
title
position
content
created_at
updated_at
```

```
note_references
------------------------
id
note_id
document_id
page
annotation_id
position
created_at
```

 Choose the exact schema based on the existing architecture.

---

 # 56\. Content Storage

 Do not put enormous handwritten point arrays directly into ordinary text fields.

 Use an appropriate storage abstraction.

 Potentially:

```
Database metadata
+
Binary/serialized content
```

 The exact solution should be selected based on performance testing.

 The important requirement is:

 > Notes must remain fast even after hundreds of handwritten pages.

---

 # 57\. Search Index

 The existing search system should be expanded.

 If SQLite FTS5 or an equivalent local search technology is appropriate, use it.

 Potential searchable content:

```
Note titles
Note text
Notebook titles
Notebook page text
Task titles
Task descriptions
Document filenames
Tags
```

 Do not index raw handwriting unless handwriting recognition exists later.

---

 # 58\. Handwriting Recognition

 DO NOT implement handwriting-to-text in Phase 3.

 The architecture should make it possible later.

 Potential future pipeline:

```
Handwriting
    ↓
Recognition
    ↓
Text
    ↓
Search
```

 For now, handwriting remains graphical content.

---

 # 59\. AI

 DO NOT implement AI in Phase 3.

 Do not add:

```
AI summaries
AI tutor
AI question generation
AI semantic search
AI handwriting recognition
```

 These should come later.

---

 # 60\. Control Systems Awareness

 Although the engineering tools are not implemented yet, design note structures to support them.

 For example, users should be able to write:

```
State Space Model

ẋ = Ax + Bu
y = Cx + Du
```

 and:

```
A =
[ 0  1
 -2 -3 ]
```

 The note system should render mathematical notation properly.

 Do not create a control-system parser yet.

---

 # 61\. Engineering-Friendly Features

 Prioritize features useful for engineering study:

 - precise handwriting
- mathematical equations
- diagrams
- grids
- arrows
- shapes
- screenshots
- PDF snippets
- source references
- page references
- keyboard shortcuts

 These are more important than social/productivity features.

---

 # 62\. Workspace Shortcuts

 Implement useful shortcuts.

 Examples:

```
Ctrl + N
New Note

Ctrl + Shift + N
New Notebook

Ctrl + P
Command/search palette or application convention

Ctrl + K
Global search

Ctrl + Shift + S
Start/stop study session
```

 Resolve conflicts with existing shortcuts.

---

 # 63\. Command Palette

 Expand the Phase 1 command palette.

 Add:

```
New Note
New Notebook
New Notebook Page
Start Study Session
Open Recent
Create PDF Reference
Create Page Note
Export Note
Export Notebook
```

---

 # 64\. Context Menus

 Right-clicking a document should provide useful actions:

```
Open
Open externally
Open containing folder
Create note
Create notebook reference
Start study session
Add bookmark
Add tag
Favorite
```

 Right-clicking a note:

```
Open
Open source
Add tag
Favorite
Export
Delete
```

 Keep menus concise.

---

 # 65\. Navigation

 Expand the main sidebar:

```
Master's OS

⌂ Dashboard

📚 Courses
📄 Documents
📝 Notes
📓 Notebooks
✓ Tasks
⏱ Study Sessions

🔍 Search

────────────

⚙ Settings
```

 Only display sections that contain useful functionality.

---

 # 66\. Course Page

 Upgrade the course page:

```
Modern Control Theory

Documents     18
Notes         27
Notebooks      4
Tasks          9
Study time   12h 43m

────────────────────────

Recent Documents
Recent Notes
Upcoming Tasks
Recent Study Sessions
```

 Keep it informative rather than gamified.

---

 # 67\. Course Knowledge Panel

 Provide a simple relationship panel:

```
Modern Control Theory

Documents
    Lecture 8
    Lecture 9

Notes
    Controllability
    Observability
    State Feedback

Tasks
    Assignment 3

Notebooks
    Lecture Notes
    Exam Preparation
```

 This is the beginning of the unified academic workspace.

---

 # 68\. Testing

 Add tests for:

 ## Notes

 - Create
- Edit
- Delete
- Autosave
- Markdown rendering

 ## Notebooks

 - Create notebook
- Create page
- Reorder pages
- Delete page
- Persist handwriting

 ## References

 - Note → PDF
- Note → PDF page
- Note → annotation
- Task → document
- Task → note

 ## Study sessions

 - Start
- Pause if implemented
- Finish
- Persistence
- Duration calculation

 ## Search

 Verify notes and notebook pages appear correctly.

---

 # 69\. Handwriting Tests

 Test:

 - Slow strokes
- Fast strokes
- Long strokes
- Many strokes
- Large notebook
- Hundreds of pages
- Reopening after restart
- Exporting to PDF

 The system should remain responsive.

---

 # 70\. Performance Requirements

 A notebook containing:

```
100+ pages
```

 should remain usable.

 Opening a note should not load the entire notebook unnecessarily.

 Load pages lazily where appropriate.

 Do not render invisible pages.

---

 # 71\. Data Safety

 Do not lose notes.

 Test:

```
Write
→ autosave
→ close
→ restart
→ reopen
```

 Also test:

```
Write
→ application crash
→ restart
```

 Implement recovery if practical.

---

 # 72\. User Experience Requirement

 The user should be able to perform this workflow without friction:

```
Open Lecture 8
       ↓
Read Page 37
       ↓
Highlight important paragraph
       ↓
Write equation beside it
       ↓
Create page note
       ↓
Create notebook note
       ↓
Copy PDF equation into notebook
       ↓
Write derivation underneath
       ↓
Create task:
"Review this derivation"
       ↓
Continue studying
       ↓
Finish study session
```

 Everything should remain connected.

---

 # 73\. Example Final Experience

 A course should eventually feel like:

```
Modern Control Theory
──────────────────────────────────────────────

Documents
    Lecture 01.pdf
    Lecture 02.pdf
    Lecture 08.pdf
    Assignment 03.pdf

Notes
    Controllability
    Observability
    State Feedback

Notebooks
    Lecture Notes
    Exam Preparation
    Personal Derivations

Tasks
    Assignment 3
    Review Controllability
    Solve Exercise 5

Recent Study
    Lecture 8 — 48 min
    Controllability — 31 min
```

 And all of these objects should connect to one another.

---

 # 74\. Phase 3 Definition of Done

 Phase 3 is complete when the user can:

 ### Notes

 Create and edit Markdown notes with mathematical equations.

 ### Notebooks

 Create a notebook and multiple pages.

 ### Handwriting

 Write naturally on blank notebook pages using the same tablet system from Phase 2.

 ### Mixed content

 Combine typed text, equations, handwriting, and images.

 ### PDF linking

 Link notes to specific PDF pages.

 ### Snippets

 Copy a PDF region into a note while retaining its source.

 ### Backlinks

 See which notes reference a PDF/document.

 ### Tasks

 Link tasks to documents and notes.

 ### Study sessions

 Start and finish study sessions and record duration locally.

 ### Search

 Search across courses, documents, notes, notebooks, tasks, and tags.

 ### Workspace

 Open PDF + notebook + tasks together.

 ### Persistence

 Close/reopen the application without losing work.

 ### Export

 Export notes/notebooks to useful formats.

---

 # 75\. What NOT to Implement Yet

 Do NOT implement:

 - AI tutor
- AI summaries
- AI chat
- Semantic search
- OCR
- Handwriting recognition
- Automatic equation recognition
- Control-system simulation
- MATLAB integration
- Python execution environment
- Simulink-style block diagrams
- Research paper manager
- Citation manager
- Flashcard generation
- Spaced repetition
- Cloud synchronization
- Collaboration
- Mobile app

 Those should come in later phases.

---

 # 76\. Architecture Rule

 Phase 3 must reuse Phase 2 wherever possible.

 Especially:

```
PDF renderer
Annotation engine
Stroke model
Input handling
Undo/redo
Coordinate system
Document service
File service
Search infrastructure
```

 Do not create parallel implementations of functionality that already exists.

---

 # 77\. Final Implementation Sequence

 Work incrementally:

 ### Step 1

 Inspect Phase 1 \+ Phase 2 architecture.

 ### Step 2

 Design notes/notebooks domain model.

 ### Step 3

 Create database migrations.

 ### Step 4

 Implement Markdown notes.

 ### Step 5

 Implement LaTeX/math rendering.

 ### Step 6

 Implement notebook system.

 ### Step 7

 Reuse handwriting engine for notebook pages.

 ### Step 8

 Implement mixed-content pages.

 ### Step 9

 Implement PDF ↔ note references.

 ### Step 10

 Implement PDF snippets.

 ### Step 11

 Implement backlinks.

 ### Step 12

 Implement study sessions.

 ### Step 13

 Implement workspace layouts.

 ### Step 14

 Upgrade global search.

 ### Step 15

 Implement export.

 ### Step 16

 Add testing.

 ### Step 17

 Perform performance and data-integrity testing.

 ### Step 18

 Document the architecture.

 Do not jump directly into all features simultaneously.

---

 # 78\. Final Principle

 Phase 3 should make Master's OS feel like a **digital engineering notebook connected directly to the student's course material**.

 The ideal experience is:

 > **I open my lecture PDF, understand something, write my own explanation next to it, copy an important equation into my notebook, derive it by hand, attach a task to review it later, and tomorrow I can immediately find everything again.**

 Everything should remain local, fast, interconnected, and designed around actual engineering study rather than generic productivity.