Absolutely. For Phase 1, I’d make the agent focus **only on the foundation**: Linux desktop shell, database, course management, filesystem indexing, file watching, dashboard, and navigation. No PDF annotation yet.

 # Master's OS — Phase 1: Foundation

 You are building **Master's OS**, a Linux desktop application for managing a Master's degree in Control Systems Engineering.

 This is **Phase 1 only**.

 Do not implement the PDF annotation engine, handwritten notebooks, AI, control-system calculations, research management, or other Phase 2+ features yet.

 The goal of this phase is to establish a clean, reliable foundation that later features can build on.

---

 # 1\. Phase 1 Goal

 Build a functional desktop application with these capabilities:

 1. Linux desktop application shell
2. Course management
3. Local SQLite database
4. Existing-directory registration
5. Recursive filesystem indexing
6. File metadata management
7. Filesystem change detection
8. Dashboard
9. Course dashboard
10. Document browser
11. Global search
12. Basic task management
13. Settings
14. Clean architecture for future modules

 The application should already feel like a real application, not a prototype mockup.

---

 # 2\. Important Constraint

 Do not build the entire Master's OS in this phase.

 The architecture should prepare for future functionality, but Phase 1 should remain focused.

 Future features include:

 - PDF reader
- PDF annotation
- stylus/tablet input
- handwritten notebooks
- LaTeX
- research papers
- Python integration
- MATLAB integration
- control-system toolbox
- knowledge graph
- AI assistant

 Create appropriate interfaces/modules where useful, but do not implement these systems yet.

---

 # 3\. First Task: Analyze the Project

 Before writing significant code:

 1. Inspect the existing repository.
2. Determine whether a project already exists.
3. Identify the current language/framework.
4. Preserve useful existing work.
5. Identify the Linux desktop technology being used.
6. Propose a clean project architecture.

 If the repository is empty, choose an appropriate technology stack.

 Prioritize:

 - Linux compatibility
- desktop performance
- stylus/tablet compatibility in future phases
- good filesystem APIs
- excellent PDF/library integration later
- maintainability
- strong typing where practical
- mature open-source libraries

 Do not choose a framework simply because it is fashionable.

---

 # 4\. Recommended Architecture

 Use a layered architecture.

 Conceptually:

```
┌─────────────────────────────────────────┐
│                  UI                     │
├─────────────────────────────────────────┤
│          Application Services            │
├─────────────────────────────────────────┤
│              Domain                     │
├─────────────────────────────────────────┤
│         Persistence / Infrastructure     │
├─────────────────────────────────────────┤
│ Linux / Filesystem / OS Integration      │
└─────────────────────────────────────────┘
```

 Do not put database queries, filesystem logic, or business logic directly inside UI components.

 The UI should communicate with application/domain services.

---

 # 5\. Core Domain Objects

 Implement the following initial entities.

 ## Course

 Fields:

```
id
name
code
semester
description
color
icon
root_directory
created_at
updated_at
```

 Example:

```
Modern Control Theory
CSE-501
Fall 2026
~/Masters/Modern-Control/
```

---

 ## Document

 Fields:

```
id
course_id
path
filename
extension
file_size
modified_at
created_at
mime_type
is_missing
last_indexed_at
```

 Do not store the actual document contents in SQLite.

 The filesystem remains the source of truth.

---

 ## Task

 Fields:

```
id
course_id
title
description
status
priority
due_date
created_at
updated_at
completed_at
```

 Statuses:

```
todo
in_progress
completed
cancelled
```

 Priorities:

```
low
normal
high
urgent
```

---

 ## Tag

 Implement a basic tagging system if it does not add unnecessary complexity.

 Potential structure:

```
Tag
TagAssignment
```

 This will be useful later for:

```
control
state-space
kalman
exam
important
research
```

---

 # 6\. Database

 Use SQLite for local application metadata.

 The database should contain:

```
courses
documents
tasks
tags
document_tags
course_tags
```

 Design the schema so future entities can be added cleanly:

```
notes
annotations
notebooks
papers
study_sessions
concepts
links
```

 Do not create empty fake implementations for these future tables unless there is a genuine architectural reason.

 Use migrations.

 Do not rely on destructive schema recreation during development.

---

 # 7\. Data Safety

 This application will eventually contain important academic metadata.

 Implement:

 - transactions
- safe updates
- foreign-key constraints
- indexes
- migration system
- database backup capability

 Enable SQLite foreign-key enforcement.

 Do not silently delete records.

 If a course is deleted, clearly explain what happens to associated documents and tasks.

---

 # 8\. Filesystem Registration

 The user should be able to register an existing directory.

 Example:

```
Add Course Directory

Course:
[ Modern Control Theory ]

Directory:
[ ~/Masters/Modern-Control/ ]

                    [Cancel] [Add]
```

 When added:

 1. Validate the directory.
2. Create/update the Course.
3. Recursively scan it.
4. Index supported files.
5. Store metadata in SQLite.
6. Display indexing progress.

 Do not copy the files.

 Do not move the files.

 Do not rename the files.

---

 # 9\. Supported File Types

 Initially index:

```
.pdf
.md
.txt
.png
.jpg
.jpeg
.svg
.py
.m
.ipynb
.csv
.tex
```

 The architecture should allow additional file types later.

 For each file, store basic metadata.

 Do not attempt deep content extraction for every format in Phase 1 unless it is trivial and reliable.

 PDF text indexing can be introduced later if necessary.

---

 # 10\. Filesystem Scanner

 Implement a scanner service.

 Conceptually:

```
Directory
   ↓
Recursive Scanner
   ↓
File Metadata
   ↓
Database
```

 Requirements:

 - Recursive
- Handles large directories
- Does not freeze UI
- Reports progress
- Handles inaccessible files
- Handles symbolic links safely
- Avoids infinite loops
- Detects duplicate paths
- Can be cancelled

 Example:

```
Indexing Modern Control...

████████████████░░░░ 78%

347 / 441 files

Current:
Lecture_08.pdf
```

 The UI must remain responsive during indexing.

---

 # 11\. File Watcher

 After indexing, monitor registered directories.

 Detect:

 - New files
- Deleted files
- Renamed files
- Modified files

 Example:

```
New file detected:

Lecture_09.pdf

Course:
Modern Control Theory

[Add] [Ignore]
```

 For automatic changes, update document metadata.

 Do not aggressively re-import or duplicate files.

---

 # 12\. Handling Missing Files

 If a previously indexed file disappears:

 Do NOT immediately delete the document record.

 Mark:

```
is_missing = true
```

 Display:

```
⚠ File unavailable

Lecture_08.pdf

Expected:
~/Masters/Modern-Control/Lecture_08.pdf
```

 Allow:

```
Locate File
```

 Later, this mechanism will be important for preserving annotations and notes when files move.

---

 # 13\. Dashboard

 Create a polished dashboard.

 Example:

```
Master's OS

Good evening.

┌─────────────────────────────────────────┐
│ Courses                                 │
│                                         │
│ Modern Control Theory        12 files   │
│ Estimation                   18 files   │
│ Robotics                     24 files   │
└─────────────────────────────────────────┘

Upcoming

🔴 Assignment 3
   Modern Control
   Due tomorrow

🟡 Read Lecture 9
   Modern Control
   Due Thursday

Recently opened

📄 Modern Control — Lecture 8
📄 Estimation — Lecture 4
📝 Control Notes
```

 The dashboard should be useful even with only a few courses.

 Do not fill it with meaningless statistics.

---

 # 14\. Main Navigation

 Use a persistent sidebar.

 Suggested:

```
Master's OS

⌂ Dashboard

📚 Courses
   All Courses

✓ Tasks

📄 Documents

🔍 Search

────────────

⚙ Settings
```

 Future sections can eventually be added:

```
Notes
Notebooks
Research
Engineering Tools
```

 Do not make future sections appear as broken or fake functionality.

---

 # 15\. Course List

 The Courses page should show:

```
Courses

[ + Add Course ]

Modern Control Theory
CSE-501
Fall 2026
12 documents
3 tasks

Estimation and Filtering
CSE-502
Fall 2026
18 documents
5 tasks
```

 Allow:

 - Create
- Edit
- Delete/archive
- Open
- Change directory
- Rescan

---

 # 16\. Course Dashboard

 Clicking a course should open:

```
Modern Control Theory

CSE-501
Fall 2026

Directory:
~/Masters/Modern-Control/

──────────────────────────────────

Documents       Tasks

12               3

──────────────────────────────────

Recent Documents

Lecture 08.pdf
Lecture 07.pdf
Assignment 02.pdf

Tasks

Assignment 3
Read Lecture 9
```

 Include buttons:

```
Open Directory
Rescan
Edit Course
```

---

 # 17\. Document Browser

 Create a document browser.

 Features:

 - List view
- Grid view optional
- Filename
- File type
- Course
- Modified date
- Size
- Missing-file indicator

 Filters:

```
Course
File type
Tag
Modified date
```

 Example:

```
Documents

📄 Lecture_01.pdf
📄 Lecture_02.pdf
📄 Lecture_03.pdf
📝 Assignment_01.pdf
🐍 simulation.py
```

 Clicking a document should use the system's default application for now.

 Do NOT implement the custom PDF reader yet.

 Create an abstraction such as:

```
DocumentOpener
```

 so the internal PDF reader can replace this behavior in Phase 2.

---

 # 18\. Global Search

 Implement a fast local search.

 Initially search:

 - Filename
- Path
- Course
- File extension
- Task title
- Task description

 Example:

```
Search:
[ controllability ]

Results:

📄 Lecture_09.pdf
   Modern Control Theory

📝 Assignment 2
   Modern Control Theory

📄 controllability_notes.md
   Modern Control Theory
```

 The architecture should later support full-text PDF and note search.

---

 # 19\. Search UX

 Global search should be accessible from anywhere.

 Shortcut:

```
Ctrl + K
```

 or another appropriate shortcut depending on framework conventions.

 Search results should appear quickly.

 Allow:

```
Enter → open result
↑ ↓ → navigate
Esc → close
```

 Eventually this will become the command/search system.

---

 # 20\. Command Palette

 If practical, implement a basic command palette now.

 Example:

```
Ctrl + Shift + P

> Add Course
> Open Courses
> Open Documents
> New Task
> Open Settings
> Rescan Course
```

 Keep the architecture extensible.

 Future commands will include:

```
Annotate PDF
Create Notebook
Start Study Session
Open Control Calculator
```

---

 # 21\. Task Management

 Implement a simple but polished task manager.

 Page:

```
Tasks

All
Today
Upcoming
Overdue
Completed
```

 Task example:

```
🔴 Assignment 3

Modern Control Theory

Due:
October 2, 2026

Status:
In Progress
```

 Support:

 - Create
- Edit
- Complete
- Delete
- Filter
- Sort

 Do not build a complicated project-management system.

---

 # 22\. Task Creation

 Creating a task:

```
New Task

Title:
[ Assignment 3 ]

Course:
[ Modern Control Theory ▼ ]

Due:
[ 2026-10-02 ]

Priority:
[ High ▼ ]

Description:
[                         ]

[Cancel] [Create]
```

 Keep creation fast.

---

 # 23\. Settings

 Create a basic Settings page.

 Sections:

 ## General

 - Theme
- Default course
- Startup behavior

 ## Files

 - Registered directories
- Rescan behavior

 ## Database

 - Backup database
- Export metadata

 ## Keyboard

 - Shortcut configuration placeholder

 Do not overbuild Settings.

---

 # 24\. Themes

 Support:

 - Dark
- Light
- System

 Default to system preference if practical.

 The design should feel like a serious desktop engineering application.

 Avoid excessive:

 - gradients
- shadows
- giant rounded cards
- animations
- gamification

---

 # 25\. Visual Design

 Design inspiration should be conceptually:

```
IDE
+
Research notebook
+
Academic document manager
```

 Not:

```
Mobile productivity app
```

 Prioritize information density without making the UI cluttered.

 Use clear typography.

 Use icons consistently.

 Use color primarily for semantic meaning.

---

 # 26\. Application State

 Persist:

 - Last opened course
- Last opened document
- Last selected navigation section
- Window size
- Window position if supported
- Sidebar state
- Theme

 Future phases will add:

 - PDF page
- zoom
- workspace layout
- annotation state

 Design the state system so those can be added.

---

 # 27\. Error Handling

 Errors should be understandable.

 Bad:

```
Error: ENOENT
```

 Good:

```
Unable to access directory

~/Masters/Modern-Control/

The directory may have been moved,
deleted, or become inaccessible.

[Choose New Location]
```

 Log technical details separately.

 Do not expose stack traces to normal users.

---

 # 28\. Logging

 Implement structured application logging.

 Logs should help diagnose:

 - filesystem errors
- indexing failures
- database errors
- file watcher problems
- unexpected crashes

 Do not log sensitive document contents.

 Do not log entire paths unnecessarily if privacy would be compromised.

---

 # 29\. Performance

 The UI must never freeze during:

 - directory scanning
- database indexing
- file watching
- large searches
- loading large directories

 Use background workers/tasks where appropriate.

 Do not prematurely optimize everything.

 But do not perform recursive filesystem scans synchronously on the UI thread.

---

 # 30\. Accessibility

 Support:

 - Keyboard navigation
- Visible focus state
- Reasonable contrast
- Tooltips for unfamiliar icons
- Text alternatives where appropriate

 The application should remain usable without a mouse for common workflows.

---

 # 31\. Testing

 Create tests for:

 ## Database

 - Course creation
- Course update
- Course deletion
- Task creation
- Foreign keys
- Migrations

 ## Filesystem

 - Scan directory
- Detect PDF
- Detect Python file
- Ignore unsupported files
- Handle missing files
- Handle permissions errors

 ## Watcher

 - New file
- Deleted file
- Modified file
- Rename/move

 ## Search

 - Filename search
- Course search
- Task search

 ## UI

 At minimum, test important application flows where the chosen framework supports it.

---

 # 32\. Backup

 Provide a simple database backup mechanism.

 Example:

```
Settings → Database → Backup Now
```

 Save a timestamped backup.

 Example:

```
masters-os-backup-2026-09-29.sqlite
```

 Never automatically overwrite the only backup.

---

 # 33\. Data Portability

 Create a basic metadata export.

 Example:

```
Export Data

Format:
JSON

Includes:
✓ Courses
✓ Documents
✓ Tasks
✓ Tags

[Export]
```

 Actual academic files are not copied unless explicitly requested.

---

 # 34\. Security / Privacy

 This is a local academic application.

 Default behavior:

 - No telemetry
- No analytics
- No cloud synchronization
- No automatic upload
- No account required

 The application should work entirely locally.

 Future AI/cloud features must explicitly require user opt-in.

---

 # 35\. Project Structure

 Choose an appropriate project structure based on the selected technology.

 Conceptually:

```
src/
├── app/
├── domain/
│   ├── course/
│   ├── document/
│   ├── task/
│   └── tag/
│
├── application/
│   ├── courses/
│   ├── documents/
│   ├── indexing/
│   ├── tasks/
│   └── search/
│
├── infrastructure/
│   ├── database/
│   ├── filesystem/
│   ├── watcher/
│   └── logging/
│
└── ui/
    ├── dashboard/
    ├── courses/
    ├── documents/
    ├── tasks/
    ├── search/
    └── settings/
```

 Adapt this structure to the actual framework.

 Do not blindly follow it if the chosen technology has better established conventions.

---

 # 36\. Technology Selection

 Before implementation, provide a short comparison of suitable stacks.

 Consider at least:

 - Qt
- GTK
- Tauri
- Electron
- another genuinely suitable Linux desktop framework

 Evaluate:

 - Linux integration
- filesystem APIs
- performance
- stylus/tablet support
- PDF ecosystem
- future graphics requirements
- development complexity
- maintainability
- packaging

 Choose one and explain why.

 For this application, **native Linux/desktop capabilities and future stylus/PDF requirements are more important than minimizing initial development time.**

---

 # 37\. Future-Proofing for PDF Annotation

 Even though PDF annotation is NOT implemented in Phase 1, design for it.

 Create an abstraction conceptually similar to:

```
DocumentViewer
DocumentOpener
AnnotationService
WorkspaceService
```

 Do not create fake annotation functionality.

 The purpose is to ensure Phase 2 can integrate cleanly.

---

 # 38\. Future-Proofing for Notes

 Similarly, notes will eventually support:

 - Markdown
- LaTeX
- handwriting
- page links
- embedded images
- PDF references

 Do not implement the full note system now.

 But avoid database/design decisions that make these features difficult later.

---

 # 39\. Future-Proofing for Research

 Eventually there will be:

```
Paper
Author
Citation
ResearchProject
Experiment
```

 Do not implement these now.

 Keep Course and Document sufficiently generic that research papers can later use the same document infrastructure.

---

 # 40\. Phase 1 Definition of Done

 Phase 1 is complete when a user can:

 ### First launch

 Open Master's OS.

 ### Create course

 Create:

```
Modern Control Theory
CSE-501
Fall 2026
```

 ### Register directory

 Select:

```
~/Masters/Modern-Control/
```

 ### Index

 Application discovers:

```
Lecture_01.pdf
Lecture_02.pdf
Lecture_03.pdf
Assignment_01.pdf
simulation.py
notes.md
```

 ### Browse

 User can see those files in the course.

 ### Search

 User can search:

```
Lecture_02
```

 and find it.

 ### Open

 Clicking the file launches the default system application.

 ### Create task

 Create:

```
Assignment 3
Due October 2
High priority
```

 ### Dashboard

 Dashboard displays:

```
Modern Control Theory

12 documents

Upcoming:
Assignment 3 — Oct 2

Recent:
Lecture_03.pdf
```

 ### Filesystem change

 User drops:

```
Lecture_04.pdf
```

 into the directory.

 The application detects it.

 ### Restart

 Close and reopen the application.

 All courses, documents, tasks, and settings remain intact.

 That is the minimum successful Phase 1.

---

 # 41\. Development Process

 Follow this process:

 ## Step 1

 Inspect the repository and determine the existing state.

 ## Step 2

 Propose the technology stack and architecture.

 ## Step 3

 Create the database schema and migrations.

 ## Step 4

 Implement application shell and navigation.

 ## Step 5

 Implement courses.

 ## Step 6

 Implement filesystem registration and scanning.

 ## Step 7

 Implement document browser.

 ## Step 8

 Implement filesystem watcher.

 ## Step 9

 Implement tasks.

 ## Step 10

 Implement dashboard.

 ## Step 11

 Implement search.

 ## Step 12

 Implement settings and backup.

 ## Step 13

 Add tests.

 ## Step 14

 Test the entire workflow.

 Do not skip directly from Step 1 to a giant implementation.

---

 # 42\. Git Discipline

 Use meaningful commits.

 Examples:

```
feat: add application shell
feat: add course management
feat: add sqlite persistence
feat: add filesystem indexing
feat: add file watcher
feat: add document browser
feat: add task management
feat: add dashboard
feat: add global search
test: add filesystem indexing tests
```

 Avoid one giant commit containing the entire application.

---

 # 43\. Documentation

 Maintain:

```
README.md
ARCHITECTURE.md
DATABASE.md
DEVELOPMENT.md
```

 README should explain:

 - What Master's OS is
- How to install
- How to run
- How to build
- How to test

 ARCHITECTURE should explain:

 - Layers
- Services
- Database
- Filesystem integration
- Future extension points

---

 # 44\. Important Implementation Rule

 Do not create fake functionality merely to make the UI look complete.

 For example:

 Bad:

```
[Annotate PDF]
```

 when clicking it does nothing.

 Instead, either:

 - don't show the feature yet, or
- clearly mark it as future functionality.

 Every implemented feature should actually work.

---

 # 45\. Final Instruction

 Start by inspecting the repository.

 Then provide:

 1. Current project assessment
2. Recommended technology stack
3. Architecture
4. Database schema
5. Phase 1 implementation plan

 After that, begin implementation incrementally.

 Do not implement Phase 2 features.

 Keep the code clean, modular, tested, and documented.

 The final Phase 1 application should already be genuinely useful for managing a real Master's course directory.

 The most important principle is:

 > **Build a solid academic workspace foundation now, so that the PDF annotation, handwritten notes, engineering tools, research system, and AI features can be added later without rewriting the application.**