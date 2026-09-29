Yes. Given the scope we've built, **Phase 7 should be the final "polish, reliability, packaging, and release" phase**. Phases 1–6 build the actual system; Phase 7 turns it into something you can realistically use every day throughout your Master's.

 # Master's OS — Phase 7: Production Hardening, UX Polish & Release

 You are continuing development of **Master's OS**, a Linux desktop application designed to manage an entire Master's degree in Control Systems Engineering.

 Phases 1–6 have established the application's:

 - Academic management
- Course organization
- Document management
- PDF reading and annotation
- Handwritten tablet input
- Notes and knowledge management
- Tasks and planning
- Control systems engineering tools
- Simulation
- Research management
- Literature management
- Experimental workflows
- Datasets
- Thesis management
- LaTeX workflows
- Knowledge graph
- Semantic search
- AI assistant
- Study assistant
- Research assistant
- Thesis assistant

 Phase 7 is about transforming this large feature set into a **stable, coherent, fast, maintainable, professional Linux desktop application**.

 Do not introduce large new features unless they are necessary for reliability or completing existing workflows.

 The goal is:

 > Make Master's OS something a student can trust with their entire Master's degree.

---

 # 1\. Phase 7 Goals

 Focus on:

```
Stability
Performance
UX consistency
Data safety
Backup/recovery
Accessibility
Linux integration
Packaging
Testing
Documentation
Security
Maintainability
Release readiness
```

---

 # 2\. Feature Freeze

 Before beginning Phase 7:

 Freeze the major feature set.

 Do not continuously add unrelated features.

 Create a list:

```
Implemented
Partially implemented
Broken
Missing
Deferred
```

 Anything outside the Phase 7 objectives should be moved to:

```
Future Roadmap
```

---

 # 3\. Application Audit

 Perform a complete audit of the application.

 Check every major workflow:

```
Create course
Import documents
Open PDF
Annotate PDF
Create note
Link note
Create task
Create experiment
Run simulation
Import dataset
Manage papers
Write thesis
Compile LaTeX
Search workspace
Use AI assistant
Export data
Backup data
Restore data
```

 Every workflow must be tested from start to finish.

---

 # 4\. UX Consistency Audit

 Create a consistent design system.

 Standardize:

```
Buttons
Dialogs
Menus
Sidebars
Tabs
Cards
Tables
Toolbars
Context menus
Notifications
Empty states
Error states
Loading states
```

---

 # 5\. Keyboard-First Design

 Because this is a desktop application, keyboard navigation should be excellent.

 Implement shortcuts for common operations.

 Examples:

```
Ctrl+K
Global search

Ctrl+Shift+P
Command palette

Ctrl+N
New note

Ctrl+Shift+N
New task

Ctrl+O
Open document

Ctrl+S
Save

Ctrl+Shift+S
Save as

Ctrl+F
Search current document

Ctrl+Shift+F
Search workspace
```

 Use platform conventions where appropriate.

---

 # 6\. Command Palette

 Create a universal command palette:

```
Ctrl+Shift+P
```

 Example:

```
Search commands...

Open Course
New Note
New Task
Open PDF
Start Study Session
Run Simulation
Open Research Project
Build Thesis
Search Workspace
Ask Assistant
Open Settings
```

 Commands should be searchable.

---

 # 7\. Quick Launcher

 Allow fuzzy search.

 Typing:

```
kalman
```

 could show:

```
Kalman Filtering — Course Note
Kalman Filter — Paper
Kalman Experiment 4
Kalman Flashcards
```

---

 # 8\. Global Search

 Global search should unify:

```
Courses
Documents
Notes
Tasks
Papers
Experiments
Datasets
Thesis
Tags
```

 Provide filters.

 Example:

```
kalman
type:note
course:advanced-control
```

---

 # 9\. Navigation History

 Implement:

```
Back
Forward
Recently opened
```

 The user should be able to move through:

```
Paper
→ Note
→ Experiment
→ Dataset
→ Thesis
```

 and return easily.

---

 # 10\. Recent Items

 Provide:

```
Recently opened
Recently edited
Recently created
```

 This should be persistent between application sessions.

---

 # 11\. Workspace Dashboard

 Improve the home dashboard.

 Example:

```
MASTER'S OS

Today
────────────────────────

Upcoming
• Control assignment
• Research meeting
• Experiment deadline

Continue
• Control Systems — Week 6
• Paper XYZ
• Thesis Chapter 3

Research
• 2 experiments active
• 4 papers unread

Study
• 23 flashcards due
```

 All information must come from actual workspace data.

---

 # 12\. Customizable Dashboard

 Allow widgets to be enabled/disabled.

 Possible widgets:

```
Upcoming deadlines
Today's tasks
Study time
Research activity
Recent documents
Recent notes
Unread papers
Flashcards
Thesis progress
Experiments
```

---

 # 13\. Performance Budget

 Define measurable targets.

 For example:

```
Application startup:
< 3 seconds on a reasonable system

Navigation:
< 100 ms where possible

Search:
< 500 ms for normal indexed queries

UI:
No noticeable freezing during background work
```

 Adapt targets to actual hardware and workload.

---

 # 14\. Large Workspace Testing

 Test with realistic large datasets:

```
500+ PDFs
2,000+ notes
10,000+ tasks/events
1,000+ papers
100+ experiments
Large datasets
Large thesis
```

 The application must remain usable.

---

 # 15\. Background Workers

 Move expensive work away from the UI thread.

 Examples:

```
PDF extraction
OCR
Embedding
Semantic indexing
Dataset processing
Simulation
LaTeX compilation
AI requests
Backup
Import
Export
```

---

 # 16\. Progress Indicators

 Long operations should show:

```
Processing...
42%
```

 or:

```
Processing 42 / 120 documents
```

 Never leave the user wondering whether the application has frozen.

---

 # 17\. Cancellation

 Every long-running operation should support cancellation where technically possible.

 Example:

```
Indexing documents...

[Cancel]
```

---

 # 18\. Crash Recovery

 If the application crashes:

 On restart:

```
Master's OS recovered from an unexpected shutdown.

Recovered:
• 2 unsaved notes
• 1 annotation session
```

 Only claim recovery when actual recovery succeeded.

---

 # 19\. Autosave

 Implement reliable autosave for:

```
Notes
Annotations
Thesis
Research notes
Experiment configurations
```

 Autosave must not interfere with normal editing.

---

 # 20\. Version History

 Important documents should support versions.

 Example:

```
Thesis Chapter 3

Versions:

Today 16:42
Today 12:20
Yesterday 19:30
Monday 14:10
```

 Allow:

```
Preview
Restore
Compare
```

---

 # 21\. Undo / Redo

 Ensure robust undo/redo across editors.

 Do not accidentally clear undo history during background saves.

---

 # 22\. Data Integrity

 Every database modification should preserve consistency.

 Test:

```
Create
Update
Delete
Restore
Import
Export
Migration
```

---

 # 23\. Database Integrity Checks

 Provide:

```
Settings
→ Maintenance
→ Check Database
```

 Detect:

```
Broken references
Missing files
Invalid relationships
Orphaned records
Corrupt metadata
```

---

 # 24\. File Integrity

 Detect files that have been:

```
Moved
Deleted
Renamed
Modified externally
```

 Provide recovery options.

 Example:

```
File missing:

control_notes.pdf

[Locate File]
[Remove Reference]
[Cancel]
```

---

 # 25\. External File Changes

 If the user edits a document outside Master's OS:

```
This file changed externally.

[Reload]
[Keep Current]
[Compare]
```

 Do not silently overwrite it.

---

 # 26\. Backup System

 Create a robust backup system.

 Support:

```
Manual backup
Automatic backup
Scheduled backup
```

---

 # 27\. Backup Contents

 Backups should include, where appropriate:

```
Database
Metadata
Notes
Annotations
Research data
Thesis
Configuration
Knowledge graph
AI metadata
```

 Clearly distinguish between:

```
Workspace data
```

 and:

```
Cache / regenerable data
```

---

 # 28\. Backup Profiles

 Provide:

```
Full Backup
Workspace Backup
Database Only
Settings Only
```

---

 # 29\. Backup Destination

 Support normal Linux filesystem locations.

 Potential future support:

```
External drive
Network location
Cloud-synced directory
```

 Do not make cloud services mandatory.

---

 # 30\. Backup Encryption

 Allow encrypted backups.

 The application must clearly communicate:

```
Encrypted backup
```

 and require the appropriate password/key to restore it.

 Do not implement custom cryptography.

 Use established cryptographic libraries.

---

 # 31\. Backup Verification

 After creating a backup:

```
Verify backup
```

 Check that it can actually be read.

---

 # 32\. Restore Workflow

 Restore should be a dedicated workflow:

```
Select backup
↓
Inspect contents
↓
Choose restore mode
↓
Confirm
↓
Restore
↓
Verify
```

 Never silently overwrite the current workspace.

---

 # 33\. Pre-Restore Backup

 Before restoring:

```
Create safety backup of current workspace?
```

 Default:

```
Yes
```

---

 # 34\. Export Everything

 Provide a portable export format.

 For example:

```
Master's OS Workspace

courses/
notes/
papers/
experiments/
datasets/
thesis/
tasks/
metadata/
```

 The format should be documented.

---

 # 35\. Open Data Philosophy

 Do not lock the user's Master's data into an inaccessible proprietary format.

 The user should be able to recover their files without Master's OS.

---

 # 36\. Markdown Export

 Support exporting notes to Markdown.

 Preserve:

```
Links
Images
Equations
Metadata
References
```

 where possible.

---

 # 37\. PDF Annotation Export

 Allow exporting annotated PDFs.

 Also support exporting annotation metadata separately where possible.

---

 # 38\. Research Export

 Allow exporting:

```
Papers
BibTeX
Research notes
Experiment metadata
Datasets metadata
```

---

 # 39\. Thesis Export

 Support:

```
LaTeX source
PDF
Figures
Bibliography
```

---

 # 40\. Import / Export Testing

 Test round-trip:

```
Export
↓
Delete test workspace
↓
Import
↓
Compare
```

 The imported workspace should preserve relationships.

---

 # 41\. Linux Integration

 Make the application feel native to Linux.

 Support:

```
Desktop entry
Application icon
File associations
Open-with integration
System theme
Dark/light theme
Clipboard
Notifications
```

---

 # 42\. File Associations

 Potential associations:

```
PDF
Markdown
LaTeX
BibTeX
CSV
JSON
```

 The user should be able to configure which formats Master's OS opens.

---

 # 43\. PDF Integration

 Right-click a PDF:

```
Open with Master's OS
```

 If configured as default PDF application, it should launch directly.

---

 # 44\. Tablet Integration

 Ensure the annotation system works reliably with:

```
Wacom
Huion
XP-Pen
Linux tablet input
```

 Where supported by the underlying platform.

 Test:

```
Pressure
Stylus
Eraser
Buttons
Palm rejection
```

---

 # 45\. Annotation Performance

 PDF annotation must remain responsive even with:

```
Large PDFs
Many annotations
High-resolution handwriting
Multiple pages
```

---

 # 46\. Annotation Data Safety

 Never flatten annotations into the PDF automatically.

 Maintain editable annotation data separately.

 Allow explicit:

```
Flatten annotations
```

 when exporting.

---

 # 47\. Accessibility

 Support:

```
Keyboard navigation
Screen readers where practical
High contrast
Scalable UI
Visible focus states
Reduced motion
```

---

 # 48\. Font Scaling

 Allow:

```
UI scale
Editor font size
PDF zoom
Code font size
Math rendering scale
```

---

 # 49\. Theme System

 Provide:

```
Light
Dark
System
```

 Avoid hardcoded colors throughout the application.

---

 # 50\. Color Accessibility

 Do not rely exclusively on color to communicate status.

 Example:

 Instead of:

```
Green = complete
Red = incomplete
```

 also show:

```
✓ Complete
! Needs attention
```

---

 # 51\. Error Handling

 Errors should be understandable.

 Bad:

```
Exception: NullPointerException
```

 Better:

```
Master's OS could not open this document.

The file may have been moved or deleted.

[Locate File]
[View Details]
```

---

 # 52\. Technical Error Details

 Provide:

```
View technical details
Copy error
Open log
```

 so debugging remains possible without overwhelming normal users.

---

 # 53\. Logging

 Create structured application logs.

 Include:

```
Timestamp
Component
Severity
Operation
Error
```

 Never log:

```
Passwords
API keys
Private tokens
Sensitive document contents
```

 unless explicitly required and safely handled.

---

 # 54\. Diagnostics Mode

 Provide:

```
Settings
→ Diagnostics
```

 showing:

```
Application version
OS
Database version
Available storage
GPU
AI provider
Index status
```

---

 # 55\. Support Bundle

 Allow:

```
Generate diagnostic bundle
```

 It should contain:

```
Logs
Version information
Configuration summary
Database health information
```

 but exclude private documents by default.

---

 # 56\. Security Audit

 Review:

```
File permissions
Database access
Secrets
API keys
External requests
Plugin execution
Shell commands
```

---

 # 57\. API Key Storage

 Never store API keys in plain text configuration files.

 Use the Linux desktop's secure credential/keyring system where practical.

---

 # 58\. External Command Security

 Be extremely careful with:

```
LaTeX
Python
MATLAB/Octave
Simulation tools
Shell commands
AI-generated commands
```

 Never blindly execute arbitrary AI-generated shell commands.

---

 # 59\. AI Command Safety

 If the assistant suggests:

```
Run this command
```

 show it to the user first.

 For potentially destructive commands:

```
rm
mv
overwrite
delete
```

 require explicit confirmation.

---

 # 60\. Plugin Architecture

 If plugins are already supported or planned, stabilize the API.

 Define:

```
Plugin metadata
Version
Permissions
Lifecycle
Capabilities
```

---

 # 61\. Plugin Permissions

 A plugin should declare permissions such as:

```
Read courses
Read documents
Write notes
Execute commands
Network access
```

 The user should be able to approve or deny them.

---

 # 62\. Testing Strategy

 Create automated tests for:

```
Unit
Integration
Database
UI
Import/export
Simulation
Search
AI retrieval
Permissions
Backup/restore
```

---

 # 63\. Regression Test Suite

 Every major bug fixed should receive a regression test.

 Example:

```
Bug:
Annotation disappears after reopening PDF.

Test:
Create annotation
Close PDF
Reopen
Verify annotation exists
```

---

 # 64\. Database Migration Tests

 For every migration:

```
Old database
↓
Migration
↓
New database
↓
Verify data
```

---

 # 65\. Import Tests

 Test malformed files:

```
Corrupt PDF
Invalid CSV
Malformed BibTeX
Broken Markdown
Incomplete metadata
```

 The application should fail gracefully.

---

 # 66\. Search Tests

 Test:

```
Exact match
Fuzzy match
Semantic match
Filters
Large workspace
Special characters
Unicode
LaTeX
Math symbols
```

---

 # 67\. AI Tests

 Create deterministic mocked AI tests.

 Test:

```
Correct retrieval
No-source behavior
Permission restrictions
Citation attribution
Tool calls
Action confirmation
```

 Do not rely exclusively on live model tests.

---

 # 68\. Engineering Tests

 Create numerical regression tests for:

```
Matrix operations
Transfer functions
State-space conversion
Stability
PID
Frequency response
Simulation
Optimization
Control design
```

 Use known reference cases.

---

 # 69\. Numerical Accuracy

 Document numerical tolerances.

 For example:

```
Floating-point comparison:
|a-b| < tolerance
```

 Do not compare floating-point values with naive exact equality.

---

 # 70\. Performance Testing

 Benchmark:

```
Startup
Search
PDF rendering
Annotation
Database queries
Simulation
Dataset loading
AI retrieval
Indexing
```

 Track regressions.

---

 # 71\. Memory Testing

 Test large:

```
PDFs
Datasets
Images
Plots
Knowledge graphs
```

 Look for memory leaks.

---

 # 72\. Storage Management

 Provide:

```
Settings
→ Storage
```

 showing:

```
Workspace
Documents
Cache
Search index
AI cache
Backups
```

---

 # 73\. Cache Management

 Allow clearing regenerable caches:

```
PDF cache
Embedding cache
Thumbnail cache
AI cache
Temporary files
```

 Never delete user data through a cache cleanup action.

---

 # 74\. Update System

 Provide an update mechanism appropriate to the Linux packaging strategy.

 Clearly show:

```
Current version
Available version
Release notes
```

---

 # 75\. Safe Updates

 Before major updates:

```
Check workspace health
Recommend backup
Apply migration
Verify database
```

---

 # 76\. Database Versioning

 Maintain explicit:

```
Application version
Database schema version
```

 Do not infer schema compatibility from application version strings.

---

 # 77\. Release Channels

 If useful:

```
Stable
Beta
Nightly
```

 Default to:

```
Stable
```

---

 # 78\. Crash Reporting

 If crash reporting is implemented, make it opt-in.

 Explain:

```
What is collected
Why it is collected
Where it goes
```

 Never upload workspace documents as crash reports.

---

 # 79\. Privacy Settings

 Create a centralized privacy page:

```
Privacy

☑ Local analytics
☐ Crash reporting
☐ Usage statistics
☑ Require confirmation before external AI requests
```

---

 # 80\. AI Privacy Review

 Clearly show:

```
Local AI:
Data remains on this machine.

Remote AI:
Selected context may be sent to the configured provider.
```

---

 # 81\. Documentation

 Create user documentation covering:

```
Getting Started
Courses
Documents
PDF Annotation
Notes
Study
Engineering Tools
Research
Experiments
Thesis
AI Assistant
Backup
Import/Export
Settings
Troubleshooting
```

---

 # 82\. First-Run Experience

 On first launch:

```
Welcome to Master's OS

1. Choose workspace
2. Import existing course directory
3. Configure document indexing
4. Configure tablet/PDF preferences
5. Configure AI
6. Choose theme
7. Finish
```

 Do not force AI setup.

---

 # 83\. Existing Directory Import

 Because the user already has a directory containing course files, create a strong import wizard.

 Example:

```
Import Existing Master's Directory

Detected:

📁 Control Systems
📁 Advanced Control
📁 Robotics
📁 Research
📁 Papers
📁 Assignments
```

 Allow mapping:

```
Folder → Course
Folder → Research Project
Folder → General Documents
```

---

 # 84\. Import Preview

 Before importing:

```
Found:

1,284 files
214 PDFs
312 images
87 Markdown files
23 LaTeX files
42 datasets
```

 Allow the user to confirm.

---

 # 85\. Duplicate Handling

 When importing:

```
Existing file found

[Keep Existing]
[Replace]
[Keep Both]
[Compare]
```

 Never overwrite silently.

---

 # 86\. Onboarding Tutorial

 Provide a short optional tutorial:

```
1. Create a course
2. Open a PDF
3. Annotate with tablet
4. Create a note
5. Link note to PDF
6. Create a task
7. Start a study session
8. Use the assistant
```

---

 # 87\. Empty States

 Every empty screen should explain what to do.

 Example:

```
No research projects yet.

Create your first research project
or import an existing project.
```

---

 # 88\. Contextual Help

 Use small help buttons for complex features:

```
?
```

 Examples:

```
Knowledge graph
Embedding index
Experiment provenance
Backup encryption
```

---

 # 89\. Avoid UI Overload

 Master's OS has many features.

 Do not put every feature in the main navigation.

 Use:

```
Primary navigation
Secondary navigation
Command palette
Context menus
```

 to keep the interface manageable.

---

 # 90\. Progressive Disclosure

 Basic interface:

```
Courses
Documents
Notes
Research
Thesis
Tasks
Assistant
```

 Advanced engineering tools appear when needed.

---

 # 91\. Contextual Toolbars

 When viewing a PDF:

```
Read
Annotate
Search
Notes
Assistant
```

 When viewing an experiment:

```
Run
Analyze
Plots
Dataset
Provenance
Assistant
```

 The UI should adapt to context.

---

 # 92\. Mobile Is Not a Requirement

 Optimize Phase 7 for:

```
Linux desktop
Large screens
Keyboard
Mouse
Writing tablet
External monitor
```

 Do not compromise the desktop experience to support mobile.

---

 # 93\. Multi-Monitor Support

 Support workflows such as:

```
Monitor 1:
PDF

Monitor 2:
Notes / Assistant
```

 Window state should persist.

---

 # 94\. Window State

 Remember:

```
Window size
Position
Panel widths
Open documents
Tabs
```

 Do not restore windows to invalid monitor coordinates.

---

 # 95\. Multiple Windows

 If supported:

```
Open document in new window
Open research project in new window
```

 Ensure state remains synchronized.

---

 # 96\. Tab System

 Provide tabs where appropriate.

 Example:

```
[Control Notes] [Paper X] [Experiment 12] [Thesis]
```

 Allow:

```
Close
Reorder
Detach
Restore
```

 if supported.

---

 # 97\. Autosave Indicator

 Clearly communicate:

```
Saved
Saving...
Unsaved changes
```

 Never leave uncertainty.

---

 # 98\. Sync Conflict Handling

 If the workspace is stored in a synchronized folder:

 Detect conflicting versions.

 Do not silently overwrite.

 Provide:

```
Version A
Version B
Compare
Keep A
Keep B
Merge
```

---

 # 99\. Accessibility Testing

 Test with:

```
Keyboard only
High DPI
Large fonts
Dark mode
Screen reader where supported
High contrast
```

---

 # 100\. Final End-to-End Test

 Perform a simulated semester.

 Create:

```
4 courses
100+ documents
50 papers
20 assignments
10 experiments
Several datasets
Thesis
```

 Then simulate:

```
Semester begins
↓
Import materials
↓
Attend lectures
↓
Annotate PDFs
↓
Create notes
↓
Study
↓
Complete assignments
↓
Run experiments
↓
Read papers
↓
Write thesis
↓
Prepare exams
↓
Export thesis
↓
Archive semester
```

 The application should survive the complete workflow.

---

 # 101\. Semester Archive

 Create:

```
Archive Semester
```

 Example:

```
2026–2027
Semester 1
```

 Archive:

```
Courses
Notes
Assignments
Documents
Study statistics
```

 without deleting research/thesis material.

---

 # 102\. Graduation Archive

 Eventually support:

```
Master's Archive
```

 with:

```
Courses
Research
Experiments
Datasets
Thesis
Bibliography
Notes
Final exports
```

 The archive should remain readable even if future versions change the application.

---

 # 103\. Portable Archive Format

 Document the archive structure.

 A user should be able to access their important files without Master's OS.

---

 # 104\. Final Security Review

 Before release:

 Check:

```
No plaintext secrets
No accidental document uploads
No unsafe shell execution
No unrestricted plugin execution
No destructive AI actions
No unsafe file deletion
```

---

 # 105\. Final Data Safety Review

 Ask:

```
Can the user recover their Master's data
if the application breaks?
```

 The answer must be:

```
Yes.
```

---

 # 106\. Final AI Safety Review

 Ask:

```
Can the AI accidentally:

modify thesis?
delete data?
invent citations?
invent experimental results?
execute destructive commands?
upload private files?
```

 Each answer should be:

```
Prevented
or
Requires explicit confirmation
```

---

 # 107\. Final UX Principle

 Every important action should answer:

```
What happened?
Where is my data?
Is it saved?
Can I undo it?
Can I recover it?
```

---

 # 108\. Release Checklist

 Before declaring Phase 7 complete:

 ## Core

```
☐ No critical crashes
☐ No data-loss bugs
☐ Database migrations tested
☐ Autosave works
☐ Undo/redo works
```

 ## Documents

```
☐ PDF reading stable
☐ Annotation stable
☐ Tablet input tested
☐ Import/export tested
```

 ## Study

```
☐ Courses stable
☐ Notes stable
☐ Tasks stable
☐ Flashcards stable
☐ Study sessions stable
```

 ## Engineering

```
☐ Calculations tested
☐ Simulation tested
☐ Plots tested
☐ Numerical regression tests passing
```

 ## Research

```
☐ Papers stable
☐ Citations stable
☐ Experiments stable
☐ Dataset handling stable
☐ Provenance stable
```

 ## Thesis

```
☐ LaTeX build works
☐ References work
☐ Figures work
☐ Export works
```

 ## AI

```
☐ Retrieval tested
☐ Permissions tested
☐ Source attribution tested
☐ No-source behavior tested
☐ AI actions require confirmation
☐ Privacy controls tested
```

 ## Data

```
☐ Backup works
☐ Restore works
☐ Export works
☐ Import works
☐ Corruption handling tested
```

 ## Linux

```
☐ Desktop integration
☐ File associations
☐ Themes
☐ Keyboard shortcuts
☐ High-DPI support
```

---

 # 109\. Release Build

 Create a reproducible production build.

 The build should:

```
Compile
Package
Run tests
Run migrations
Generate artifacts
```

---

 # 110\. Linux Packaging

 Choose packaging appropriate to the project's technology.

 Potential distribution formats:

```
AppImage
Flatpak
.deb
.rpm
```

 Do not require all formats initially.

 Choose the most appropriate primary distribution format and document the decision.

---

 # 111\. Versioning

 Use semantic versioning where appropriate:

```
MAJOR.MINOR.PATCH
```

 Example:

```
1.0.0
```

---

 # 112\. Release Notes

 Every release should have:

```
Added
Changed
Fixed
Known Issues
Migration Notes
```

---

 # 113\. Known Issues

 Do not hide known limitations.

 Provide:

```
Known Issues
```

 with workarounds where available.

---

 # 114\. Developer Documentation

 Document:

```
Architecture
Database
Plugin API
AI subsystem
Search subsystem
Engineering engine
Research model
Build process
Release process
Testing
```

---

 # 115\. Architecture Diagram

 Maintain an up-to-date architecture diagram.

 At minimum:

```
UI
 ↓
Application Services
 ↓
Domain Layer
 ↓
Persistence
 ↓
External Integrations
```

 and:

```
AI
Search
Engineering
Research
```

 as separate subsystems.

---

 # 116\. Code Quality

 Perform a codebase cleanup.

 Look for:

```
Duplicate code
Dead code
Large classes
Circular dependencies
Hardcoded paths
Hardcoded colors
Hardcoded configuration
Poor error handling
```

---

 # 117\. Configuration Management

 Move configurable values into proper configuration.

 Examples:

```
Paths
Theme
AI provider
Search settings
Autosave interval
Backup schedule
```

---

 # 118\. No Hardcoded User Paths

 Never assume:

```
/home/username/...
```

 Use Linux-standard path APIs.

---

 # 119\. Portable Workspace

 The workspace should work when moved between machines where possible.

 Avoid absolute paths when relative paths are sufficient.

---

 # 120\. Final Principle

 After Phase 7, Master's OS should feel like:

 > **A personal academic operating system for a Control Systems Engineering Master's degree.**

 Not:

 > A collection of unrelated productivity features.

 Every subsystem should reinforce the central workflow:

```
LEARN
  ↓
UNDERSTAND
  ↓
PRACTICE
  ↓
EXPERIMENT
  ↓
RESEARCH
  ↓
WRITE
  ↓
PRESENT
  ↓
ARCHIVE
```

 The application should connect these stages while preserving the user's ownership and control over their academic data.

---

 # 121\. Definition of Phase 7 Complete

 Phase 7 is complete when:

```
Master's OS can be installed on a fresh Linux machine
        ↓
User creates/imports a workspace
        ↓
Existing Master's directory is imported
        ↓
Courses are organized
        ↓
PDFs open correctly
        ↓
Tablet annotations work
        ↓
Notes are created and linked
        ↓
Tasks and study sessions work
        ↓
Engineering calculations and simulations work
        ↓
Research and experiments work
        ↓
Thesis workflow works
        ↓
AI assistant works safely
        ↓
Search works across the workspace
        ↓
Backup works
        ↓
Restore works
        ↓
Export works
        ↓
Application survives crashes/errors
        ↓
Workspace remains recoverable
```

 At that point, stop adding major functionality.

 Use the application during the actual Master's degree.

 Create a **Phase 8 / Future Roadmap** only from real problems discovered through daily use.

 The best next features should come from actual friction encountered during your studies rather than from endlessly expanding the feature list.