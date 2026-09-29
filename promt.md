# Build: Master's OS — Linux Desktop Study & Engineering Workspace

 ## 1\. Product Vision

 Build a Linux desktop application called **Master's OS**.

 The application is a personal academic workspace designed specifically for a Master's student in **Control Systems Engineering**.

 This should NOT be a generic to-do list or note-taking application.

 The goal is to create a unified engineering study environment where the user can:

 - Organize master's courses
- Index and browse existing course files
- Read and annotate PDFs using a graphics tablet
- Take handwritten and typed notes
- Connect notes to specific PDF pages
- Manage assignments and deadlines
- Search across the entire master's directory
- Track study sessions
- Work with mathematical notation and LaTeX
- Eventually integrate Python/MATLAB/control-system calculations
- Organize research papers
- Build a connected knowledge base of the master's degree

 The core philosophy is:

 > **The user's filesystem remains the source of truth for academic files. The application adds organization, metadata, annotations, relationships, search, and productivity features around those files.**

 The application should feel more like an **engineering IDE / research workstation** than a traditional student planner.

---

 # 2\. Target Platform

 Primary platform:

 - Linux desktop
- Prioritize modern Linux distributions
- Desktop-first UX
- Keyboard and mouse support
- Graphics tablet/stylus support

 The application should work offline for all core functionality.

 Internet access should never be required for:

 - Opening files
- Reading PDFs
- Annotation
- Notes
- Searching indexed content
- Tasks
- Course management
- Study sessions
- Local calculations

 Design the architecture so cloud/AI functionality can be added later without making it a dependency.

---

 # 3\. Development Philosophy

 Prioritize:

 1. Reliability
2. Data safety
3. Excellent PDF annotation
4. Fast navigation
5. Excellent keyboard shortcuts
6. Local/offline operation
7. Clean architecture
8. Extensibility
9. Engineering-oriented features
10. Minimal friction

 Avoid unnecessary gamification.

 Do not build dozens of features superficially.

 The core workflows should feel exceptionally polished.

---

 # 4\. Main Application Structure

 The main application should have a layout similar to an IDE.

 Suggested structure:

```
Master's OS

├── Dashboard
├── Courses
├── Tasks
├── Documents
├── Notes
├── Notebooks
├── Research
├── Engineering Tools
└── Settings
```

 Use a persistent sidebar.

 The sidebar should support collapsing.

 Example:

```
┌─────────────────────────────────────────────────────────────┐
│ Master's OS                         Search       Settings   │
├──────────────┬──────────────────────────────────────────────┤
│              │                                               │
│ Dashboard    │                                               │
│              │                                               │
│ Courses      │              Main Content                     │
│ Tasks        │                                               │
│ Documents    │                                               │
│ Notes        │                                               │
│ Notebooks    │                                               │
│ Research     │                                               │
│              │                                               │
│ Engineering  │                                               │
│ Tools        │                                               │
│              │                                               │
└──────────────┴──────────────────────────────────────────────┘
```

---

 # 5\. Dashboard

 The dashboard should provide an immediate overview of the master's degree.

 Show:

 ## Today's work

 - Upcoming assignments
- Overdue tasks
- Recent documents
- Continue-reading item
- Recent notes
- Active study session

 ## Course progress

 Example:

```
Modern Control Theory
████████░░ 80%

Estimation
███████░░░ 70%

Robotics
█████░░░░░ 50%
```

 Do NOT require the user to manually maintain meaningless percentages.

 Progress should be based on useful measurable information where possible.

 ## Continue Working

 Show recently opened:

 - PDFs
- notes
- assignments
- research papers
- notebooks

 Example:

```
Continue

📄 Modern Control — Lecture 8
   Page 37

📓 Control Notebook
   Page 42

📝 Assignment 3
   Problem 4
```

 Clicking an item should restore the previous workspace/location.

---

 # 6\. Course Management

 Courses are first-class objects.

 A course should contain:

```
Course
├── Metadata
├── Documents
├── Lectures
├── Assignments
├── Notes
├── Notebooks
├── Labs
├── Exams
├── Projects
└── Research/References
```

 Course metadata:

 - Name
- Code
- Semester
- Instructor
- Description
- Color/icon
- Root directory
- Tags

 Example:

```
Modern Control Theory

Course code: CSE-501
Semester: Fall 2026

Directory:
~/Masters/Modern-Control/
```

 The user should be able to associate an existing filesystem directory with a course.

 Do NOT force the application to reorganize files.

---

 # 7\. Filesystem Integration

 This is extremely important.

 The user already has a directory containing course material.

 The application should allow:

```
Add Existing Directory
```

 Example:

```
~/Masters/
```

 The application recursively indexes supported files.

 Initially support:

 - PDF
- Markdown
- TXT
- images
- common office documents where practical
- Python files
- MATLAB files
- CSV
- Jupyter notebooks where practical
- LaTeX files

 Do not copy every file into an application-specific storage directory.

 Instead:

```
Filesystem
    ↓
Indexer
    ↓
Local metadata database
```

 The filesystem remains the authoritative source for actual files.

---

 # 8\. File Watcher

 Monitor indexed directories for changes.

 If the user adds:

```
Lecture_09.pdf
```

 the application should detect it.

 Display:

```
New file detected

Lecture_09.pdf

Add to:
[ Modern Control Theory ▼ ]

[Add] [Ignore]
```

 If a file is renamed or moved, attempt to update its metadata rather than creating a duplicate.

 Handle deleted/moved files gracefully.

 Never silently delete metadata.

---

 # 9\. PDF Reader

 The PDF reader is one of the most important features.

 It should be a serious PDF reading environment.

 Required functionality:

 - Page navigation
- Thumbnail sidebar
- Search
- Zoom
- Fit width
- Fit page
- Page number navigation
- Bookmarks
- Table of contents
- Full-screen mode
- Dark UI
- Multiple open documents/tabs
- Recent pages
- Remember last page
- External open option

 Example:

```
┌───────────┬───────────────────────────────────────────────┐
│ Pages     │                                               │
│           │              PDF PAGE                         │
│  1        │                                               │
│  2        │                                               │
│  3        │          ẋ = Ax + Bu                          │
│ >4        │                                               │
│  5        │                                               │
│           │                                               │
└───────────┴───────────────────────────────────────────────┘
```

---

 # 10\. PDF Annotation System

 PDF annotation must be treated as a first-class subsystem.

 The user owns a writing tablet and wants to use it for handwritten annotations.

 Support:

 - Freehand pen
- Pressure sensitivity if available through the OS/input stack
- Pen color
- Pen width
- Highlighter
- Eraser
- Stroke eraser
- Lasso selection
- Move selected strokes
- Resize selected strokes
- Undo
- Redo
- Straight line
- Arrow
- Rectangle
- Circle
- Text annotation
- Sticky notes
- Bookmarks

 Pen settings:

```
Pen
Color: Blue
Width: 2.5 px
Opacity: 100%
```

 Highlighter:

```
Yellow
Opacity: 30%
```

 The annotation layer should be independent of the original PDF.

 Never modify the original source PDF destructively unless the user explicitly chooses "Export annotated PDF."

---

 # 11\. Annotation Persistence

 Annotations must survive application restarts.

 Store annotations in a robust local format.

 Ideally support:

```
PDF
 └── Annotation layer
       ├── page 1
       ├── page 2
       └── page 3
```

 Consider using standard PDF annotation formats where practical so annotations can eventually be exported/shared.

 Support:

```
Export Annotated PDF
```

 while preserving the original file.

 Original:

```
lecture8.pdf
```

 Export:

```
lecture8_annotated.pdf
```

---

 # 12\. Tablet / Stylus UX

 Optimize for handwriting.

 The application should not feel like a mouse-oriented drawing application.

 Investigate Linux tablet/stylus APIs appropriate to the chosen UI toolkit.

 Support:

 - Stylus input
- Pressure
- Pen buttons where accessible
- Eraser end where accessible
- Palm rejection where the platform supports it
- High-frequency input
- Smooth stroke rendering

 The drawing engine should feel responsive.

 Avoid lag.

 This feature is critical.

---

 # 13\. Split View

 Support multiple panes.

 For example:

```
┌──────────────────────────────┬─────────────────────────────┐
│                              │                             │
│ PDF                          │ Notes                       │
│                              │                             │
│ Lecture 8                    │ ## Observability            │
│                              │                             │
│ ẋ = Ax + Bu                  │ Important:                  │
│                              │ ...                         │
│                              │                             │
└──────────────────────────────┴─────────────────────────────┘
```

 Allow:

 - PDF + notes
- PDF + notebook
- PDF + task
- PDF + PDF
- code + plot
- paper + notes

 Allow dragging the divider.

---

 # 14\. Page-linked Notes

 This is a key feature.

 A note can reference:

```
Document:
Modern Control Lecture 8.pdf

Page:
37
```

 Clicking the reference should:

 1. Open the PDF
2. Navigate to page 37
3. Optionally highlight the associated annotation/note

 Example:

```
My Note

The observer pole placement must be faster
than the controller dynamics.

Source:
Lecture 8.pdf — Page 37
```

---

 # 15\. Handwritten Notebook

 Provide a dedicated notebook system.

 A notebook is an infinite or very large canvas/page-based document.

 Support:

 - Pen
- Highlighter
- Eraser
- Text
- Images
- PDF snippets
- Shapes
- Arrows
- Equations
- LaTeX
- Copy/paste
- Selection
- Move objects
- Undo/redo

 Example:

```
Control Systems Notebook

Page 42

        ẋ = Ax + Bu

        y = Cx + Du

Controllability:

C = [ B AB A²B ... Aⁿ⁻¹B ]

rank(C) = n
```

---

 # 16\. Mathematical Notes

 The app should support LaTeX.

 For example:

```
\dot{x} = Ax + Bu
```

 renders as:

 $$
\dot{x}=Ax+Bu
$$

 Eventually support:

```
Handwriting → LaTeX
```

 but this is NOT required for the initial version.

 Design the note architecture so this can be added later.

---

 # 17\. Tasks and Assignments

 Tasks should be associated with courses.

 Example:

```
Modern Control Theory

Assignment 3

Due:
Friday, October 2

Progress:
60%

Checklist:
✓ Read problem
✓ Derive plant model
✓ Simulate
□ Analyze stability
□ Write report
```

 Task properties:

 - Title
- Course
- Due date
- Priority
- Status
- Description
- Attachments
- Related documents
- Related notes
- Tags
- Checklist
- Created date
- Completed date

---

 # 18\. Assignment Workspace

 Opening an assignment should create a workspace.

 Example:

```
Assignment 3

┌───────────────────┬────────────────────────┐
│ Assignment PDF    │ My Solution            │
│                   │                        │
│ Problem 1         │ handwritten notes      │
│                   │                        │
│ Problem 2         │ equations              │
│                   │                        │
│ Problem 3         │ simulation results     │
└───────────────────┴────────────────────────┘
```

 Attach:

 - PDF
- notes
- code
- plots
- report
- references

---

 # 19\. Global Search

 Search must be extremely good.

 The user should be able to search:

```
controllability
```

 and find:

```
📄 Lecture 9 — page 14
📄 Assignment 2 — page 3
📓 Control Notebook — page 42
📄 Paper — page 8
📝 My note — "Controllability"
```

 Eventually support full-text search across:

 - PDF text
- notes
- filenames
- assignments
- course metadata
- research papers
- code comments

 Use a local search index.

 Potentially use SQLite FTS5 or another appropriate local indexing technology.

---

 # 20\. Command Palette

 Implement a command palette similar to modern IDEs.

 Shortcut:

```
Ctrl + Shift + P
```

 Examples:

```
> Open Lecture 8
> Search controllability
> New note
> New task
> Start study session
> Open control calculator
> Export annotated PDF
> Open Modern Control
> Create notebook
```

 Commands should be searchable.

---

 # 21\. Keyboard Shortcuts

 Design the application to be keyboard-friendly.

 Suggested shortcuts:

```
Ctrl+K              Global search
Ctrl+Shift+P        Command palette
Ctrl+N              New note
Ctrl+Shift+N        New notebook
Ctrl+O              Open document
Ctrl+S              Save
Ctrl+Z              Undo
Ctrl+Shift+Z        Redo
Ctrl+F              Find
Ctrl+Shift+A        Annotation mode
Ctrl+Shift+T        New task
```

 Allow shortcuts to be customized later.

---

 # 22\. Study Sessions

 Implement a study-session mode.

 User selects:

```
Course:
Modern Control

Topic:
State Space

Duration:
90 minutes
```

 Then create a focused workspace.

 Track:

 - Start time
- End time
- Course
- Topic
- Documents opened
- Pages viewed
- Notes created
- Tasks completed

 At the end:

```
Study Session Complete

Duration:
1h 24m

Course:
Modern Control

Pages read:
18

Notes created:
5

Tasks completed:
2
```

 Do not make this overly gamified.

 The goal is reflection and continuity.

---

 # 23\. Continue Reading

 The application should remember:

 - Last document
- Last page
- Zoom
- Scroll position where practical
- Open tabs
- Workspace layout

 When reopening:

```
Continue where you left off?

Modern Control — Lecture 8
Page 37
```

---

 # 24\. Research Workspace

 Create a dedicated research area.

 Structure:

```
Research

├── Papers
├── Literature Notes
├── Ideas
├── Experiments
├── Code
├── Results
├── Figures
└── Thesis
```

 Each paper should support:

 - PDF
- Metadata
- Authors
- Title
- Year
- DOI
- Tags
- Reading status
- Notes
- Bookmarks
- Linked papers
- Linked courses
- Linked experiments

---

 # 25\. Research Paper Reader

 Use the same PDF reader/annotation system.

 Allow notes such as:

```
Paper:
Adaptive Control of ...

Status:
Reading

Questions:
□ Understand theorem 2
□ Reproduce experiment
□ Compare with my controller

Notes:
...

Related:
→ Course: Adaptive Control
→ Experiment: Motor Controller
→ Paper B
```

---

 # 26\. Control Systems Engineering Toolbox

 Design a future module called:

```
Engineering Tools
```

 The first tools should eventually include:

 ### Transfer Function

 Input:

```
G(s) = 10 / (s² + 3s + 2)
```

 Show:

 - Poles
- Zeros
- DC gain
- Step response
- Impulse response
- Bode plot
- Nyquist plot
- Root locus

 ### State Space

 Input:

```
A
B
C
D
```

 Calculate:

 - Eigenvalues
- Controllability
- Observability
- Stability
- Step response

 ### PID

 Parameters:

```
Kp
Ki
Kd
```

 Show response and performance metrics.

 ### Discrete Systems

 Support:

 - z-domain
- sampling time
- discrete poles
- discrete stability

 These tools should eventually use a robust numerical backend, potentially Python.

 Do NOT implement numerical algorithms poorly just to have a UI.

---

 # 27\. Interactive Engineering Plots

 Plots should be interactive.

 For example:

```
K = 4.0

      ◀──────●────────▶

              ↓

          Root Locus
```

 Changing parameters updates:

 - Step response
- Bode plot
- Pole locations
- Root locus

 Possible future parameters:

 - Kp
- Ki
- Kd
- feedback gain
- sampling time
- observer gain
- Kalman parameters

---

 # 28\. Python Integration

 Design for Python integration.

 Eventually allow:

```
Assignment 3
├── simulation.py
├── controller.py
└── results.csv
```

 The application could provide:

 - embedded terminal
- code editor
- run button
- plot viewer
- result attachments

 Do not attempt to build a full IDE initially.

 Instead, provide excellent integration with the user's existing tools.

---

 # 29\. MATLAB Integration

 Architecture should allow future MATLAB integration.

 Do not make MATLAB a hard dependency.

 Potential future functionality:

```
Open in MATLAB
Run MATLAB script
Import plot
Attach result to assignment
```

 If MATLAB is not installed, the rest of the application must continue working normally.

---

 # 30\. Block Diagram Editor

 Future engineering tool.

 Allow the user to create:

```
r ──► (+) ──► C(s) ──► G(s) ──► y
       ▲                         │
       └──────── H(s) ◄─────────┘
```

 Blocks should be draggable.

 Eventually allow:

```
Block Diagram
      ↓
Transfer Function
      ↓
Bode Plot
      ↓
Step Response
```

 This is a future feature, not required for MVP.

---

 # 31\. Knowledge Graph

 Eventually build relationships between academic concepts.

 Example:

```
Linear Algebra
      ↓
State Space
      ↓
Controllability
      ↓
Pole Placement
      ↓
State Feedback
```

 The graph should connect:

 - Courses
- Lectures
- PDFs
- Notes
- Papers
- Assignments
- Concepts

 A concept page might show:

```
Controllability

Courses:
Modern Control

Lectures:
Lecture 9

Notes:
Control Notebook p.42

Assignments:
Assignment 2

Papers:
Paper X
```

 This should be introduced after the core application is stable.

---

 # 32\. Local AI Architecture

 Do NOT make AI a core dependency.

 Design an optional AI layer.

 Potential future functionality:

 ### Explain selected text

 User selects a paragraph:

```
Explain this intuitively.
```

 ### Generate questions

```
Generate 10 exam questions from this lecture.
```

 ### Summarize

```
Summarize Lecture 8.
```

 ### Find relationships

```
What other material in my master's
is related to this?
```

 ### Ask my notes

```
Where did I learn about observability?
```

 The AI should preferentially use local indexed material.

 Answers should provide citations such as:

```
Source:
Modern Control — Lecture 9, page 14
```

 Do not build a generic chatbot disconnected from the user's academic material.

---

 # 33\. Data Architecture

 Use a local database for metadata.

 SQLite is a strong candidate.

 Possible entities:

```
Course
Document
DocumentPage
Annotation
Note
Notebook
Task
Assignment
StudySession
Paper
Tag
Concept
Link
Workspace
```

 Relationships:

```
Course
 ├── Documents
 ├── Tasks
 ├── Notes
 └── Papers

Document
 ├── Annotations
 ├── Bookmarks
 └── Notes

Task
 ├── Documents
 ├── Notes
 └── Code
```

 Use stable IDs.

 Do not rely exclusively on filenames as identifiers.

---

 # 34\. Data Safety

 This is critical.

 The application contains valuable academic work.

 Implement:

 - Atomic saves
- Database transactions
- Crash recovery
- Automatic backups of application metadata
- Export functionality
- Safe file handling
- No destructive operations without confirmation

 The application should never delete a user's original academic file without explicit confirmation.

---

 # 35\. Import / Export

 The user should be able to export their data.

 At minimum:

```
Export Workspace
```

 Possible structure:

```
export/
├── metadata.json
├── courses.json
├── tasks.json
├── notes/
├── annotations/
└── database.sqlite
```

 The user's actual PDFs/files remain untouched.

---

 # 36\. Visual Design

 Design language:

 - Modern
- Minimal
- Technical
- Calm
- Desktop-native
- Dark mode
- Light mode

 Avoid:

 - Excessive rounded cards
- Excessive gradients
- Gamification
- Bright distracting colors
- Mobile-style layouts

 Think:

```
VS Code
+
Obsidian
+
GoodNotes
+
MATLAB
+
a research notebook
```

 But do not copy their interfaces directly.

---

 # 37\. Color System

 Use colors primarily for meaning.

 Suggested:

```
Blue      Course / information
Yellow    Reading / review
Red       Overdue / urgent
Green     Completed
Purple    Research
Orange    Assignment
```

 Allow users to customize course colors.

---

 # 38\. Performance Requirements

 The application should remain responsive with:

 - Thousands of documents
- Hundreds of PDFs
- Large PDFs
- Thousands of notes
- Large annotation sets

 PDF rendering and annotation should not block the UI.

 Use background workers where appropriate.

 Search should be fast.

 Opening a previously indexed document should feel immediate.

---

 # 39\. Offline-first Requirement

 The following must work without internet:

 - Course management
- File indexing
- PDF reading
- PDF annotation
- Notes
- Tasks
- Search
- Notebooks
- Study sessions
- Engineering calculations

 AI/cloud integrations must be optional.

---

 # 40\. MVP Scope

 Do NOT attempt to implement every feature above immediately.

 The first milestone should include only:

 ## MVP

 ### Core

 - Linux desktop application
- Course management
- Directory indexing
- SQLite metadata database
- File watcher
- Dashboard
- Global search

 ### PDF

 - Excellent PDF viewer
- Page navigation
- Search
- Bookmarks
- Zoom
- Tablet/stylus input
- Pen
- Highlighter
- Eraser
- Undo/redo
- Annotation persistence
- Export annotated PDF

 ### Notes

 - Basic typed notes
- Basic handwritten notes
- LaTeX support
- Page-linked notes

 ### Productivity

 - Tasks
- Assignment tracking
- Deadlines
- Study sessions
- Continue-reading

 ### UX

 - Command palette
- Keyboard shortcuts
- Dark/light theme
- Split view

 Do NOT implement AI, knowledge graphs, MATLAB integration, or advanced control-system calculations until this core is stable.

---

 # 41\. Suggested Development Phases

 ## Phase 1 — Foundation

 Implement:

 - Application shell
- Database
- Courses
- Filesystem indexing
- File watcher
- Dashboard
- Navigation

 ## Phase 2 — PDF

 Implement:

 - PDF rendering
- Navigation
- Search
- Tabs
- Tablet input
- Annotation engine
- Annotation persistence

 This phase should receive significant attention.

 ## Phase 3 — Notes

 Implement:

 - Typed notes
- Handwritten notes
- LaTeX
- Page linking
- Split view

 ## Phase 4 — Productivity

 Implement:

 - Tasks
- Assignments
- Deadlines
- Study sessions
- Continue reading

 ## Phase 5 — Search

 Implement:

 - Full-text indexing
- Global search
- Filters
- Document/page references

 ## Phase 6 — Engineering Tools

 Implement:

 - Transfer functions
- State-space
- Poles/zeros
- Step response
- Bode plot
- Root locus

 ## Phase 7 — Research

 Implement:

 - Paper library
- Literature notes
- Research projects
- Citations
- Experiments

 ## Phase 8 — Intelligence

 Only after the foundation is stable:

 - Local AI
- Semantic search
- Automatic linking
- Handwriting recognition
- Knowledge graph
- AI-generated study questions

---

 # 42\. Important UX Principle

 Every feature should answer:

 > "Does this reduce friction between the student and their engineering work?"

 For example:

 Good:

```
Open lecture
→ annotate
→ create note
→ link note to page
→ solve assignment
→ attach simulation
```

 Bad:

```
Open lecture
→ manually import PDF
→ manually categorize PDF
→ create separate project
→ duplicate PDF
→ manually sync notes
```

 Minimize administrative work.

 The application should help the student study, not create another system they have to maintain.

---

 # 43\. Example End-to-End Workflow

 A typical user workflow should look like this:

 1. User opens Master's OS.
2. Dashboard says:

```
Continue:
Modern Control — Lecture 8, page 37
```

 3. User clicks it.
4. PDF opens at page 37.
5. User activates annotation mode.
6. User uses their writing tablet to derive:

```
det(λI - A) = 0
```

 7. User highlights an important paragraph.
8. User opens a note pane.
9. They write:

```
The poles of A determine internal stability.
```

 10. The note automatically records:

```
Source:
Lecture 8
Page:
37
```

 11. User switches to Assignment 3.
12. Assignment workspace shows:

```
Assignment 3

Problem 4

Related:
→ Lecture 8 p.37
→ My Control Notes p.42
```

 13. User opens their Python simulation.
14. They run it.
15. The generated plot is attached to the assignment.
16. They complete the task.
17. The dashboard updates.

 This is the kind of seamless workflow the application should optimize for.

---

 # 44\. Technical Decision Making

 Before implementing major subsystems, evaluate:

 - Native Linux integration
- PDF rendering performance
- Stylus input latency
- GPU acceleration
- Cross-platform portability
- SQLite reliability
- Annotation format
- Future plugin architecture

 Prefer mature libraries over implementing complex low-level functionality from scratch.

 For the PDF renderer and annotation engine especially, investigate established open-source technologies before writing a custom implementation.

---

 # 45\. Architecture Requirements

 Keep the application modular.

 Suggested conceptual architecture:

```
┌────────────────────────────────────────────┐
│                  UI Layer                  │
├────────────────────────────────────────────┤
│             Application Services           │
├────────────────────────────────────────────┤
│                                            │
│  Courses   Documents   Notes   Tasks       │
│  PDF       Annotation  Search  Research    │
│                                            │
├────────────────────────────────────────────┤
│               Data Layer                   │
│                                            │
│ SQLite + Filesystem + Search Index         │
├────────────────────────────────────────────┤
│            Platform Integration            │
│                                            │
│ Linux / Tablet / File System / GPU        │
└────────────────────────────────────────────┘
```

 Avoid putting business logic directly into UI components.

---

 # 46\. Extensibility

 The application should eventually support plugins/modules.

 Potential modules:

```
Core
PDF
Notes
Research
Control Toolbox
Python
MATLAB
AI
Flashcards
Knowledge Graph
```

 A user should eventually be able to enable/disable modules.

 Do not build the plugin system prematurely if it would slow down the MVP, but keep module boundaries clean.

---

 # 47\. Testing

 Testing is especially important for the annotation system.

 Test:

 - Opening large PDFs
- Saving annotations
- Reloading annotations
- Undo/redo
- Crash recovery
- Tablet input
- File changes
- Moving files
- Renaming files
- Database corruption scenarios
- Exported PDFs
- Search indexing

 Create automated tests for the database and application logic.

 Use manual testing for tablet/stylus behavior.

---

 # 48\. First Deliverable

 Before implementing the entire application, produce:

 1. Architecture proposal
2. Technology stack recommendation
3. Directory structure
4. Database schema
5. UI wireframe
6. PDF/annotation technology evaluation
7. Tablet input strategy
8. MVP implementation plan

 Then implement Phase 1.

 Do NOT immediately start writing thousands of lines of code.

 First establish a clean foundation.

---

 # 49\. Development Rules

 Follow these rules throughout development:

 - Keep the application local-first.
- Never destroy user files silently.
- Do not duplicate files unnecessarily.
- Keep the UI responsive.
- Prefer simple solutions over over-engineering.
- Make keyboard navigation excellent.
- Make PDF annotation a first-class feature.
- Treat handwritten input as a primary input method.
- Keep academic data portable.
- Make every major feature modular.
- Build incrementally.
- Run tests after significant changes.
- Keep documentation updated.
- Avoid placeholder implementations for core functionality.
- Do not claim a feature works if it is only mocked.

 When a feature cannot be fully implemented, clearly identify the limitation and implement the cleanest extensible foundation possible.

---

 # 50\. Final Product Goal

 The final product should feel like:

 > **A personal engineering operating system for a Control Systems master's degree.**

 The ideal workflow is:

```
                    MASTER'S OS
                         │
       ┌─────────────────┼─────────────────┐
       │                 │                 │
     Courses          Research          Tasks
       │                 │                 │
       ▼                 ▼                 ▼
     Lectures          Papers          Assignments
       │                 │                 │
       └──────────┬──────┴───────┬─────────┘
                  │              │
                  ▼              ▼
                 PDFs          Notes
                  │              │
                  └──────┬───────┘
                         ▼
                   Knowledge Base
                         │
             ┌───────────┼───────────┐
             ▼           ▼           ▼
          Python      Control      Research
         Simulation   Toolbox      Projects
```

 The application should make it effortless to move between:

 **learning → reading → handwriting → mathematics → coding → simulation → research → assignments**

 without losing context.

 Build the MVP first, but design the architecture so the application can eventually grow into this complete engineering workspace.