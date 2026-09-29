Absolutely. **Phase 5 should build on the engineering toolkit and turn Master's OS into an actual research/study environment**: better project organization, literature/research management, references, experiments, data, reports, and eventually thesis preparation.

 The key is to **not jump into AI yet**. First make the underlying research workflow solid.

 # Master's OS — Phase 5: Research & Thesis Workspace

 You are continuing development of **Master's OS**, a Linux desktop application designed specifically for managing a Master's degree in Control Systems Engineering.

 The application already contains the foundations from previous phases.

 ## Existing functionality

 ### Phase 1

 - Linux desktop application
- Course management
- SQLite database
- Filesystem indexing
- Documents
- Tasks
- Search
- Dashboard
- Settings

 ### Phase 2

 - Internal PDF reader
- PDF navigation
- Tablet/stylus support
- Handwritten annotations
- Highlights
- Bookmarks
- Page notes
- Annotation persistence
- Annotated PDF export

 ### Phase 3

 - Markdown notes
- LaTeX/math
- Handwritten notebooks
- Mixed-content pages
- PDF ↔ note references
- PDF snippets
- Backlinks
- Study sessions
- Workspace layouts
- Unified academic search

 ### Phase 4

 - Control systems engineering toolkit
- Transfer functions
- State-space models
- Stability analysis
- Controllability
- Observability
- Time-domain analysis
- Bode plots
- Nyquist plots
- Root locus
- Pole-zero maps
- PID
- State feedback
- Observer design
- Basic Kalman filtering
- Simulation
- Engineering experiments
- Engineering plots
- Engineering data
- Course/experiment/PDF/note links
- Python/MATLAB interoperability foundations

---

 # Phase 5 Goal

 Turn Master's OS from a course-management and engineering-analysis application into a **research and thesis workspace**.

 The central workflow should become:

```
Research Question
      ↓
Literature
      ↓
Papers
      ↓
Reading
      ↓
Annotations
      ↓
Research Notes
      ↓
Ideas
      ↓
Experiments
      ↓
Simulation Results
      ↓
Analysis
      ↓
Figures
      ↓
Report / Thesis
```

 Everything should remain interconnected.

 The user should never have to remember:

 > "Where did I find that equation?"

 or:

 > "Which paper did this result come from?"

 or:

 > "Which experiment generated this plot?"

---

 # 1\. Research Project

 Introduce a first-class `Research Project`.

 Example:

```
Research Project

Title:
Robust Control of a Nonlinear System

Description:
Investigation of robust control strategies
for a nonlinear dynamic system.

Supervisor:
...

Status:
Active

Start date:
...

Expected completion:
...
```

 A research project should contain:

```
Literature
Research Questions
Notes
Experiments
Simulations
Datasets
Figures
Tasks
Meetings
Reports
References
```

---

 # 2\. Research Project Dashboard

 Create a dedicated research dashboard.

 Example:

```
┌──────────────────────────────────────────────────────────┐
│ Robust Control Research                                  │
├──────────────────────────────────────────────────────────┤
│ Progress                                                 │
│ ███████████████░░░░░ 72%                                │
│                                                          │
│ Research Questions       4                               │
│ Papers                    37                              │
│ Experiments               18                              │
│ Datasets                  6                               │
│ Figures                   24                              │
│ Open Tasks                9                               │
│                                                          │
│ Recent Activity                                          │
│ • Added paper                                            │
│ • Completed experiment                                   │
│ • Updated research note                                  │
└──────────────────────────────────────────────────────────┘
```

 Do not make the progress percentage artificially intelligent.

 Allow the user to define milestones or calculate progress from explicitly defined tasks.

---

 # 3\. Research Questions

 Create a structured research-question system.

 Example:

```
RQ1:
How does controller X perform under parameter uncertainty?

RQ2:
How robust is the controller to measurement noise?
```

 Each research question should be linkable to:

 - Papers
- Notes
- Experiments
- Results
- Figures
- Thesis sections
- Tasks

---

 # 4\. Research Hypotheses

 Allow optional hypotheses.

 Example:

```
Hypothesis:

Controller A will maintain acceptable
performance under ±20% parameter variation.
```

 Status:

```
Untested
Testing
Supported by current results
Not supported by current results
Inconclusive
```

 These should be user-controlled states.

 Do not automatically claim that an experiment proves a hypothesis.

---

 # 5\. Literature Library

 Create a dedicated literature library.

 Example:

```
Literature

All Papers
Unread
Reading
Read
Important
Starred
Recently Added
```

 Each paper should support:

```
Title
Authors
Year
Journal / Conference
DOI
URL
Abstract
Keywords
PDF
Notes
Tags
Status
```

---

 # 6\. PDF as First-Class Research Object

 A paper PDF should integrate directly with the existing PDF reader.

 Example:

```
Paper
  ↓
Open PDF
  ↓
Highlight equation
  ↓
Write annotation
  ↓
Create research note
  ↓
Link note to page
```

 Reuse the Phase 2 annotation system.

 Do not build a second PDF reader.

---

 # 7\. Bibliographic Metadata

 Implement structured bibliographic metadata.

 Support:

```
Title
Authors
Publication
Year
Volume
Issue
Pages
DOI
ISBN
URL
Publisher
Keywords
Abstract
```

 Allow fields to be missing.

 Do not require every paper to have complete metadata.

---

 # 8\. DOI

 If a paper has a DOI, store it separately.

 Example:

```
DOI:
10.xxxx/xxxxx
```

 Allow copying it.

 If online metadata lookup is later implemented, it must be explicit and user-controlled.

 Do not automatically upload private notes or PDFs.

---

 # 9\. Citation Identifier

 Generate an internal citation key.

 Example:

```
smith2024robust
```

 Allow users to edit it.

 This key can be used inside notes and reports.

---

 # 10\. BibTeX

 Support BibTeX import and export.

 Example:

```
@article{smith2024robust,
  author = {...},
  title = {...},
  journal = {...},
  year = {2024}
}
```

 The user should be able to:

```
Import BibTeX
Export BibTeX
Copy BibTeX
```

---

 # 11\. Citation Manager

 Allow papers to be cited from notes.

 Example:

```
This method was introduced in [Smith2024].
```

 The citation should link back to the paper.

---

 # 12\. Citation Picker

 Inside the Markdown/LaTeX editor, provide:

```
Insert Citation
```

 Search:

```
robust control
Smith
2024
```

 Then select:

```
Smith et al. — Robust Control of ...
```

 Insert the citation key.

---

 # 13\. Citation Preview

 Hovering or clicking a citation should show:

```
Smith et al. (2024)

Robust Control of ...

Journal:
...

DOI:
...
```

 Allow:

```
Open Paper
Open PDF
Open Research Notes
```

---

 # 14\. References Section

 Allow a research note or report to automatically generate a bibliography.

 Example:

```
References

[1] Smith et al., 2024.
[2] Zhang et al., 2023.
[3] ...
```

 Do not manually duplicate bibliography information.

 Generate it from the citation database.

---

 # 15\. Citation Styles

 Design the system so multiple styles can be supported.

 Potential styles:

```
IEEE
APA
Chicago
Numeric
Author-Year
```

 For Control Systems Engineering, IEEE-style citation support should be particularly well integrated.

 Do not hardcode one citation format into the document engine.

---

 # 16\. Paper Reading Status

 Each paper should have a reading status:

```
Unread
Skimmed
Reading
Read
Reviewed
```

 Allow custom statuses later.

---

 # 17\. Reading Progress

 For PDFs, store reading progress.

 Example:

```
Paper:
Adaptive Control...

Progress:
Page 37 / 112
```

 When reopening:

```
Resume from page 37
```

 This should work alongside the existing PDF reader state.

---

 # 18\. Paper Importance

 Allow:

```
Star
Important
Core paper
Background
Method
Review
Dataset
```

 Do not make the application decide which papers are important automatically.

---

 # 19\. Paper Tags

 Allow tags such as:

```
#adaptive-control
#robust-control
#sliding-mode
#pid
#state-feedback
#kalman
#nonlinear
#review
```

 Tags should work globally across:

 - Papers
- Notes
- Experiments
- Projects
- Tasks

---

 # 20\. Research Collections

 Allow custom collections.

 Example:

```
Literature
│
├── Foundational Papers
├── Controller Design
├── Robust Control
├── Experimental Methods
├── Related Work
└── Thesis References
```

 A paper may belong to multiple collections.

 Avoid forcing a paper into exactly one folder.

---

 # 21\. Literature Matrix

 Create a research literature matrix.

 Example:

```
┌─────────────┬─────────┬─────────────┬───────────┬──────────┐
│ Paper       │ Method  │ System      │ Dataset   │ Result   │
├─────────────┼─────────┼─────────────┼───────────┼──────────┤
│ Smith 2024  │ MPC     │ Nonlinear   │ Sim       │ ...      │
│ Zhang 2023  │ PID     │ Linear      │ Hardware  │ ...      │
│ Lee 2022    │ LQR     │ MIMO        │ Sim       │ ...      │
└─────────────┴─────────┴─────────────┴───────────┴──────────┘
```

 The user should be able to define custom columns.

---

 # 22\. Literature Comparison

 Allow papers to be compared side by side.

 Potential fields:

```
Method
Plant
Controller
Model
Assumptions
Dataset
Sampling rate
Noise
Performance metric
Limitations
```

 The application should store the user's notes rather than automatically generating scientific conclusions.

---

 # 23\. Paper Notes

 Each paper should have structured notes.

 Example:

```
Paper Notes

Summary
Method
Important Equations
Assumptions
Results
Limitations
Questions
Related Work
My Thoughts
```

 These are editable sections.

---

 # 24\. Atomic Research Notes

 Allow small standalone notes.

 Example:

```
The Lyapunov function must be positive definite.
```

 Metadata:

```
Source:
Paper X
Page:
7
Topic:
Stability
```

 Atomic notes should be linkable to multiple projects.

---

 # 25\. Source Provenance

 This is one of the most important features of Phase 5.

 Every research claim/note should optionally have a source.

 Example:

```
Statement:
The controller remains stable under parameter uncertainty.

Source:
Smith 2024
Page 8
Figure 4
```

 Do not lose source information.

---

 # 26\. Page-Level Paper References

 Allow a note to reference:

```
Paper
Page
Paragraph/section if available
```

 Example:

```
Smith 2024 — p. 8
```

 Clicking the reference should open the PDF at that page.

---

 # 27\. Figure-Level References

 Allow:

```
Smith 2024 — Figure 4
```

 If the PDF viewer supports it, remember the page containing the figure.

---

 # 28\. Equation References

 Allow notes to reference:

```
Smith 2024 — Equation (12)
```

 The application does not need to perform OCR.

 The user can manually specify the equation identifier.

---

 # 29\. Research Graph

 Create an optional graph view.

 Example:

```
                Paper A
                   │
                   ▼
               Note 1
              /      \
             ▼        ▼
       Experiment   Paper B
             │
             ▼
          Figure 3
             │
             ▼
        Thesis Section
```

 Nodes can represent:

```
Paper
Note
Experiment
Dataset
Figure
Task
Thesis Section
```

 Edges can represent:

```
references
supports
derived-from
related-to
generated-by
cited-by
```

---

 # 30\. Backlinks

 Every object should show backlinks where relevant.

 Example:

```
This experiment is referenced by:

• Thesis — Section 4.2
• Note — PID robustness
• Paper comparison
• Research Question 2
```

 Reuse the backlink system from Phase 3.

---

 # 31\. Research Timeline

 Create a timeline.

 Example:

```
September
│
├── Literature review
├── Model development
├── Experiment 1
├── Experiment 2
└── Draft methodology
```

 Events can be linked to objects.

---

 # 32\. Research Milestones

 Allow:

```
Literature Review Complete
System Model Complete
Baseline Controller Complete
Experiments Complete
Thesis Draft
Final Revision
```

 Each milestone can contain:

```
Due date
Tasks
Notes
Documents
```

---

 # 33\. Thesis Workspace

 Create a dedicated thesis project.

 Example:

```
Master's Thesis

01 Introduction
02 Literature Review
03 System Model
04 Control Method
05 Simulation
06 Experimental Results
07 Discussion
08 Conclusion
References
Appendices
```

 The structure should be customizable.

---

 # 34\. Thesis Sections as Objects

 Each section should be a first-class object.

 For example:

```
Thesis Section

Title:
Control Methodology

Status:
Drafting

Word count:
2,431

References:
14

Figures:
6

Equations:
18
```

---

 # 35\. Thesis Editor

 Reuse the existing Markdown/LaTeX editor.

 Do not build an unrelated editor.

 Add thesis-specific functionality:

```
Citation insertion
Figure insertion
Equation numbering
Cross references
Section references
Bibliography
```

---

 # 36\. Cross References

 Support references such as:

```
See Section 4.2.

As shown in Figure 7.

From Equation (12).

As discussed in Chapter 3.
```

 The system should maintain internal IDs.

 If a section changes location, references should remain valid.

---

 # 37\. Equation Numbering

 Support:

```
(1)
(2)
(3)
...
```

 Allow labels:

```
eq:state-space
eq:closed-loop
eq:lyapunov
```

 Then reference:

```
Equation (12)
```

 without manually hardcoding the number.

---

 # 38\. Figure Management

 Create a figure library.

 Example:

```
Figures

Figure 1 — System Architecture
Figure 2 — Plant Model
Figure 3 — Step Response
Figure 4 — Bode Plot
```

 Metadata:

```
Caption
Source
Experiment
Created date
File
Thesis section
```

---

 # 39\. Automatic Figure Numbering

 If the thesis contains:

```
Figure 1
Figure 2
Figure 3
```

 and Figure 2 is removed, renumber automatically.

 Do not require manual renumbering.

---

 # 40\. Table Management

 Create a table object or structured table support.

 Example:

```
Table 3:
Controller Parameters

Kp | Ki | Kd
---|----|---
...
```

 Allow references:

```
Table 3
```

---

 # 41\. Thesis Asset Manager

 Provide:

```
Figures
Tables
Equations
References
Datasets
Experiments
```

 in one panel.

 This makes thesis construction much easier.

---

 # 42\. Research Dataset Manager

 Create a dataset object.

 Metadata:

```
Dataset name
Description
Source
File
Format
Size
Created
Modified
Experiment
```

 Support:

```
CSV
JSON
MAT
NPY
Parquet
```

 only where appropriate for the chosen implementation.

 Do not require every format immediately.

---

 # 43\. Dataset Preview

 For tabular datasets:

```
time | input | output
-----|-------|-------
0.00 | 0     | 0.0
0.01 | 1     | 0.2
...
```

 Show:

```
Rows
Columns
Missing values
Data types
```

---

 # 44\. Dataset Plotting

 Allow:

```
Plot column
Compare columns
Scatter
Time series
Histogram
```

 Use the Phase 4 plotting infrastructure.

---

 # 45\. Dataset Provenance

 A dataset should know:

```
Where did it come from?
Which experiment generated it?
Which paper provided it?
Which script processed it?
```

 This is essential for research reproducibility.

---

 # 46\. Data Processing History

 If feasible, track transformations.

 Example:

```
Raw dataset
    ↓
Removed invalid samples
    ↓
Filtered noise
    ↓
Normalized
    ↓
Final dataset
```

 Each stage should optionally be saved.

 Do not silently overwrite raw research data.

---

 # 47\. Raw vs Processed Data

 Explicitly distinguish:

```
Raw Data
Processed Data
Derived Data
```

 Never overwrite raw experimental data by default.

---

 # 48\. Experiment Versioning

 Allow an experiment to have versions.

 Example:

```
PID Experiment

v1
Kp = 1
Ki = 0.5

v2
Kp = 2
Ki = 0.5

v3
Kp = 2
Ki = 1
```

 The user should be able to compare versions.

---

 # 49\. Result Comparison

 Allow experiments to be compared.

 Example:

```
Experiment A
Experiment B
Experiment C
```

 Compare:

```
Response
Overshoot
Settling time
Control effort
Tracking error
```

 Use overlays and tables.

 Do not automatically declare a winner.

---

 # 50\. Research Metrics

 Allow user-defined metrics.

 Examples:

```
RMSE
MAE
ISE
IAE
ITAE
Control energy
Settling time
Overshoot
Peak error
```

 The user should be able to choose which metrics matter for a specific experiment.

---

 # 51\. Custom Metric

 Allow a mathematical expression where practical.

 Example:

```
RMSE = sqrt(mean((y - r)^2))
```

 Use a safe mathematical expression engine.

 Do not execute arbitrary code.

---

 # 52\. Experiment Configuration Snapshot

 Every experiment result must save its exact configuration.

 Example:

```
Plant:
...

Controller:
...

Sampling:
0.01 s

Noise:
σ = 0.02

Simulation:
0–20 s

Solver:
...
```

 The user should be able to reproduce it later.

---

 # 53\. Reproducibility Report

 Provide:

```
Generate Reproducibility Report
```

 Example:

```
Experiment:
PID robustness test

System:
...

Controller:
...

Parameters:
...

Software version:
...

Date:
...

Dataset:
...

Simulation:
...
```

 Export as Markdown/PDF later.

---

 # 54\. Research Scripts

 Allow a research project to contain scripts.

 Example:

```
research/
    scripts/
        simulate_pid.py
        plot_results.py
        analyze_noise.py
```

 The application should not require scripts to be used.

 They are an optional advanced workflow.

---

 # 55\. Script Association

 A script can be associated with:

```
Experiment
Dataset
Figure
Research Project
```

 Example:

```
Figure 12
Generated by:
scripts/plot_results.py
```

---

 # 56\. Environment Information

 For reproducibility, optionally store:

```
Python version
Library versions
OS
Master's OS version
```

 Do not automatically upload this information.

---

 # 57\. Research Meetings

 Add a meeting object.

 Example:

```
Supervisor Meeting

Date:
...

Agenda:
...

Notes:
...

Decisions:
...

Action Items:
...
```

 Link meetings to:

```
Research Project
Tasks
Papers
Experiments
Thesis Sections
```

---

 # 58\. Meeting Action Items

 Allow:

```
Action Item

"Test controller with ±10% parameter uncertainty."

Due:
Friday

Related experiment:
Robustness Test
```

 This becomes a task automatically.

---

 # 59\. Research Tasks

 Extend the existing task system with research context.

 Example:

```
Task

Read Smith 2024
    ↓
Research Project

Implement baseline controller
    ↓
Experiment

Write methodology section
    ↓
Thesis
```

 Do not create a completely separate task system.

---

 # 60\. Literature Review Workflow

 Create a useful workflow:

```
Paper discovered
      ↓
Added to library
      ↓
Metadata completed
      ↓
Skimmed
      ↓
Read
      ↓
Annotated
      ↓
Research notes created
      ↓
Relevant findings extracted
      ↓
Linked to research question
```

 The UI should make this progression easy.

---

 # 61\. Literature Review Status Board

 Optional board:

```
┌──────────┬──────────┬──────────┬──────────┐
│ To Read  │ Reading  │ Read     │ Reviewed │
├──────────┼──────────┼──────────┼──────────┤
│ Paper A  │ Paper C  │ Paper E  │ Paper G  │
│ Paper B  │ Paper D  │ Paper F  │           │
└──────────┴──────────┴──────────┴──────────┘
```

 Dragging a paper changes its status.

---

 # 62\. Research Inbox

 Create a research inbox.

 This is where quickly captured material goes.

 Example:

```
Research Inbox

• Interesting paper about MPC
• Try this Lyapunov function
• Ask supervisor about observer design
• Check equation in Smith 2024
• Possible thesis experiment
```

 Each item can later be converted into:

```
Note
Task
Paper
Experiment
Research Question
```

---

 # 63\. Quick Capture

 Global shortcut:

```
Ctrl + Shift + Space
```

 or an appropriate configurable shortcut.

 Allow:

```
Capture Note
Capture Task
Capture Paper
Capture Idea
```

 The user should be able to capture something without leaving their current application.

---

 # 64\. Research Ideas

 Create an idea object.

 Example:

```
Idea:

Compare LQR and MPC under actuator saturation.
```

 Metadata:

```
Status:
Idea

Related:
Control project
Paper X
Experiment Y
```

 Ideas can later become experiments or tasks.

---

 # 65\. Idea Lifecycle

 Support:

```
Idea
Exploring
Planned
Implemented
Rejected
Completed
```

 The user controls the status.

---

 # 66\. Research Search

 Extend global search to include:

```
Papers
Authors
DOIs
Notes
Research questions
Experiments
Datasets
Thesis sections
Meetings
Tasks
Figures
```

---

 # 67\. Advanced Search

 Support queries such as:

```
author:smith
year:2024
tag:robust-control
status:unread
project:thesis
```

 Keep the syntax simple.

---

 # 68\. Search Within Papers

 If text extraction is available, allow:

```
Search in PDF
```

 Example:

```
Lyapunov stability
```

 Highlight matches.

 Do not require OCR for normal text-based PDFs.

---

 # 69\. Research Knowledge Graph

 Extend the Phase 3 linking system into a research graph.

 Example:

```
Paper
 ↓
Method
 ↓
Experiment
 ↓
Dataset
 ↓
Result
 ↓
Figure
 ↓
Thesis Section
```

 This should be navigable.

---

 # 70\. "Where Did This Come From?"

 Every derived object should have an ancestry view.

 Example:

```
Figure 18

Generated from:
Experiment 42

Experiment 42 used:
Controller A
Plant B
Dataset C

Dataset C came from:
Experiment 17

Experiment 17 references:
Smith 2024
```

 This could become one of the most valuable features of the application.

---

 # 71\. "What Uses This?"

 The inverse should also work.

 For a paper:

```
Smith 2024

Used by:
• Note 12
• Experiment 4
• Thesis Section 2.3
• Figure 7
```

---

 # 72\. Thesis Export

 Provide a first thesis export pipeline.

 Potential targets:

```
Markdown
PDF
LaTeX
```

 LaTeX is particularly important for engineering Master's theses.

---

 # 73\. LaTeX Export

 Generate:

```
main.tex
chapters/
figures/
references.bib
```

 Use the user's thesis structure.

 Do not destroy manually edited LaTeX files.

 Generated output should be clearly separated from user-owned source files.

---

 # 74\. Thesis Build

 If LaTeX is installed, allow:

```
Build Thesis
```

 Run the external compiler in a controlled process.

 Capture:

```
Errors
Warnings
Output PDF
```

 Do not freeze the UI during compilation.

---

 # 75\. Thesis Preview

 Show the generated thesis PDF inside the existing PDF reader.

 This gives:

```
Edit
 ↓
Build
 ↓
Preview
 ↓
Fix
 ↓
Build
```

---

 # 76\. Build Errors

 Display useful errors.

 Example:

```
LaTeX build failed

Chapter 4:
Undefined reference:
fig:controller-results
```

 Allow clicking the error to navigate to the relevant source when possible.

---

 # 77\. Thesis Word Count

 Display:

```
Current:
18,421 words

Target:
25,000 words
```

 Break down by:

```
Chapter
Section
```

 Do not count bibliography or code as normal prose unless explicitly configured.

---

 # 78\. Thesis Progress

 Track:

```
Chapter 1 ✓
Chapter 2 ✓
Chapter 3 ███████░░
Chapter 4 ██░░░░░░░
Chapter 5 ○
```

 This should be based on user-defined status, not inferred quality.

---

 # 79\. Thesis Checklist

 Create a configurable checklist:

```
☐ Research question finalized
☐ Literature review complete
☐ Methodology complete
☐ Experiments complete
☐ Results analyzed
☐ Discussion written
☐ References checked
☐ Figures checked
☐ Formatting checked
☐ Final PDF generated
```

---

 # 80\. Research Backup

 Research data is important.

 Create a backup/export system.

 Allow:

```
Export Research Project
```

 including:

```
Database data
Notes
Metadata
Experiments
Datasets
Figures
References
```

 Do not silently sync research data to the cloud.

---

 # 81\. Portable Research Project

 Design an optional portable format.

 Example:

```
MyResearchProject/
    project.json
    papers/
    notes/
    datasets/
    experiments/
    figures/
    thesis/
    references/
```

 The goal is that the user can understand the files outside Master's OS.

 Avoid creating a proprietary binary archive as the only storage method.

---

 # 82\. File Integrity

 For important files, optionally store hashes.

 Example:

```
paper.pdf
SHA-256:
...
```

 This allows the application to detect unexpected changes.

---

 # 83\. Missing File Detection

 If a referenced paper or dataset disappears:

```
File missing

Expected:
papers/smith2024.pdf

[Locate File]
```

 Do not delete the metadata automatically.

---

 # 84\. File Relocation

 Allow:

```
Move Project
Relink Files
Choose New Root Directory
```

 Update references safely.

---

 # 85\. Research Project Archive

 Allow projects to be archived.

 Example:

```
Active
Archived
```

 Archived projects remain searchable.

---

 # 86\. Privacy

 Research data may be confidential.

 Therefore:

 - No automatic cloud upload.
- No automatic paper upload to third-party services.
- No automatic sharing.
- No background transmission of research documents.
- Clearly show when an external service is being accessed.

---

 # 87\. Optional Online Metadata

 If online metadata lookup is implemented:

```
Search Online Metadata
```

 should be an explicit user action.

 The application may retrieve bibliographic metadata.

 It should not upload:

 - Private notes
- Personal annotations
- Research drafts
- Experimental data

 unless the user explicitly initiates such an action.

---

 # 88\. Database Additions

 Extend the existing database with appropriate migrations.

 Potential entities:

```
research_projects
research_questions
hypotheses
papers
authors
paper_authors
citations
collections
research_notes
research_ideas
datasets
dataset_versions
meetings
milestones
thesis_projects
thesis_sections
figures
tables
research_links
```

 Do not blindly create every table.

 Normalize where it provides real value.

 Avoid unnecessary database complexity.

---

 # 89\. Domain Model

 Separate the research domain from the UI.

 Conceptually:

```
Academic
│
├── Course
├── Document
├── Note
└── Task

Engineering
│
├── System
├── Experiment
├── Simulation
└── Result

Research
│
├── Project
├── Paper
├── ResearchQuestion
├── Dataset
├── ResearchNote
└── Hypothesis

Thesis
│
├── Section
├── Figure
├── Table
└── Citation
```

 These domains should be able to reference one another.

---

 # 90\. Unified Link Model

 Rather than creating custom linking logic everywhere, create a generic relationship model.

 Conceptually:

```
source
target
relationship_type
created_at
metadata
```

 Relationship examples:

```
references
derived_from
supports
contradicts
generated_by
belongs_to
cites
contains
related_to
```

 Keep relationship types explicit.

---

 # 91\. Auditability

 For important research objects, track:

```
Created
Modified
Version
Source
```

 Avoid silently modifying historical results.

---

 # 92\. Versioning

 Do not implement full Git replacement.

 Instead, provide lightweight application-level versions for:

 - Research notes
- Experiments
- Thesis sections
- Datasets

 Potentially integrate with Git later.

---

 # 93\. Git Integration Foundation

 Design for future Git integration.

 Do not automatically initialize Git repositories everywhere.

 Potential future workflow:

```
Research Project
    ↓
Git Repository
    ↓
Commit
    ↓
Version history
```

 Phase 5 only needs architecture that will not prevent this.

---

 # 94\. Research Project Templates

 Provide templates:

```
Control Research
Simulation Study
Experimental Study
Literature Review
Thesis
Course Project
```

 Example "Control Research" template:

```
Research Questions
Literature
Plant Models
Controllers
Experiments
Datasets
Results
Discussion
```

---

 # 95\. Literature Review Template

 Provide:

```
Paper
Summary
Problem
Method
Model
Assumptions
Results
Limitations
Relevance
Questions
```

 This makes literature review much more systematic.

---

 # 96\. Research Experiment Template

 Provide:

```
Objective
System
Controller
Parameters
Experiment Setup
Input
Metrics
Results
Observations
Conclusion
```

 Again, the user fills in the conclusions.

 The application must not fabricate scientific conclusions.

---

 # 97\. Research Note Template

 Provide:

```
Question

Observation

Evidence

Mathematical Derivation

Related Work

My Interpretation

Open Questions
```

---

 # 98\. Thesis Section Template

 Allow:

```
Purpose
Introduction
Main Content
Figures
Equations
Discussion
References
```

 but keep it customizable.

---

 # 99\. Research Calendar

 Integrate research milestones with the existing calendar/task functionality if present.

 Show:

```
Supervisor meeting
Paper deadline
Experiment deadline
Thesis milestone
Conference deadline
```

 Do not create an independent calendar system if an existing calendar system already exists.

---

 # 100\. Notifications

 Provide optional local notifications for:

```
Research task due
Supervisor meeting
Milestone approaching
Paper review reminder
```

 All notifications must be user-configurable.

---

 # 101\. "Study → Research" Connection

 A particularly important workflow:

 A course concept can become a research idea.

 Example:

```
Control Theory Lecture
       ↓
Research Idea
"Can this stability condition be extended
to uncertain systems?"
       ↓
Research Project
       ↓
Experiment
```

 Allow the user to create a research object directly from a course note.

---

 # 102\. "Research → Course" Connection

 The reverse should also work.

 A research experiment may become useful for coursework.

 Example:

```
Research Experiment
       ↓
Insert into Course Notebook
       ↓
Control Systems
       ↓
Study Material
```

---

 # 103\. Research-to-Thesis Pipeline

 A complete pipeline should be possible:

```
Paper
 ↓
Research Note
 ↓
Experiment
 ↓
Result
 ↓
Figure
 ↓
Thesis Section
 ↓
Citation
 ↓
LaTeX
 ↓
PDF
```

 This is the core Phase 5 achievement.

---

 # 104\. "Open in Context"

 Every object should offer contextual navigation.

 For a figure:

```
Open Figure
Open Experiment
Open Dataset
Open Thesis Section
```

 For an experiment:

```
Open System
Open Dataset
Open Results
Open Notes
Open Thesis Usage
```

 For a paper:

```
Open PDF
Open Notes
Open Citations
Open Research Questions
Open Thesis Usage
```

---

 # 105\. Global Command Palette

 If not already present, introduce a command palette.

 Example:

```
Ctrl + K
```

 Commands:

```
Open Paper
Create Research Note
Create Experiment
Open Thesis
Search Literature
Insert Citation
Create Task
Create Research Question
Open Dataset
```

 This becomes the primary navigation system for power users.

---

 # 106\. Keyboard-First Workflow

 Support shortcuts for common research operations.

 Examples:

```
Ctrl+K
Command palette

Ctrl+Shift+N
New note

Ctrl+Shift+P
New paper

Ctrl+Shift+E
New experiment

Ctrl+Shift+T
New task

Ctrl+Shift+C
Insert citation
```

 Make shortcuts configurable.

---

 # 107\. Performance Requirements

 The research library should remain responsive with:

```
10,000+ notes
5,000+ papers
1,000+ experiments
100,000+ links
```

 Do not load everything into memory at startup.

 Use indexed database queries.

---

 # 108\. Search Performance

 Index:

```
Paper titles
Authors
Abstracts
Tags
Notes
Research questions
Experiments
Datasets
Thesis sections
```

 Use full-text search where appropriate.

---

 # 109\. Testing

 Add comprehensive tests for:

 ### Literature

 - Paper creation
- Metadata
- BibTeX import/export
- Citation relationships

 ### Research

 - Projects
- Questions
- Notes
- Links

 ### Thesis

 - Sections
- References
- Figures
- Cross references

 ### Data

 - Dataset import
- Dataset versions
- Provenance

 ### Export

 - Research project export
- LaTeX export
- BibTeX export

---

 # 110\. Integration Testing

 Test the complete workflow:

```
Create paper
 ↓
Attach PDF
 ↓
Annotate PDF
 ↓
Create research note
 ↓
Create citation
 ↓
Create experiment
 ↓
Generate result
 ↓
Create figure
 ↓
Insert figure into thesis
 ↓
Insert citation
 ↓
Export LaTeX
 ↓
Build PDF
```

 This workflow should work without manually editing database records.

---

 # 111\. Failure Handling

 If something fails:

```
Paper metadata lookup failed
```

 the paper should remain usable.

 If:

```
LaTeX compilation fails
```

 the thesis source must remain intact.

 If:

```
Python experiment fails
```

 the application must remain responsive.

 Never lose research data because an external computation failed.

---

 # 112\. External Tool Isolation

 External processes such as:

```
Python
LaTeX
MATLAB
```

 should run outside the main UI process.

 Capture:

```
stdout
stderr
exit code
```

 and show useful logs.

---

 # 113\. No AI Yet

 Do NOT implement:

 - AI literature summaries
- AI paper recommendations
- AI-generated research questions
- AI-generated thesis text
- AI-generated conclusions
- AI-generated citations
- AI-generated experimental claims

 Phase 5 should first establish trustworthy research infrastructure.

 AI can be introduced later as an optional layer over this structured data.

---

 # 114\. No Automatic Scientific Conclusions

 This is critical.

 If an experiment produces:

```
Overshoot = 8.3%
```

 the application can report:

```
Overshoot = 8.3%
```

 It should not automatically write:

```
Therefore controller A is superior.
```

 The application provides measurements and relationships.

 The researcher interprets them.

---

 # 115\. Phase 5 Definition of Done

 Phase 5 is complete when the user can:

 ### Research

 - Create research projects.
- Define research questions.
- Track hypotheses.
- Capture research ideas.
- Manage research tasks.
- Track milestones.

 ### Literature

 - Store papers.
- Attach PDFs.
- Annotate papers.
- Track reading progress.
- Tag papers.
- Organize collections.
- Import/export BibTeX.
- Insert citations.

 ### Research notes

 - Create source-linked notes.
- Link notes to paper pages.
- Link notes to experiments.
- Search research knowledge.

 ### Experiments

 - Link experiments to research projects.
- Store configurations.
- Version experiments.
- Store results.
- Track provenance.

 ### Data

 - Store datasets.
- Import CSV.
- Preview data.
- Plot data.
- Preserve raw data.
- Track processing history.

 ### Thesis

 - Create thesis projects.
- Create sections.
- Insert citations.
- Manage figures.
- Manage tables.
- Number equations.
- Create cross-references.
- Export LaTeX.
- Build thesis PDF.

 ### Knowledge graph

 - Navigate relationships.
- View backlinks.
- View provenance.
- Trace results to experiments.
- Trace experiments to source material.

---

 # 116\. The Most Important User Workflow

 The finished Phase 5 system should support this:

```
I read a paper
       ↓
I highlight something
       ↓
I write a note
       ↓
The note remembers:
Paper + page + location
       ↓
I turn the idea into an experiment
       ↓
Experiment stores:
Plant + controller + parameters + dataset
       ↓
I generate a plot
       ↓
The plot remembers:
Experiment + configuration
       ↓
I insert the plot into my thesis
       ↓
The thesis remembers:
Figure + experiment
       ↓
I cite the original paper
       ↓
The citation remembers:
Paper + bibliography metadata
       ↓
I export the thesis
       ↓
Everything remains traceable.
```

---

 # 117\. Final Architectural Principle

 Phase 5 should make **provenance and relationships** first-class concepts.

 The most important feature is not another editor.

 It is this:

```
                    ┌──────────────┐
                    │    PAPER     │
                    └──────┬───────┘
                           │
                       references
                           │
                           ▼
                    ┌──────────────┐
                    │     NOTE     │
                    └──────┬───────┘
                           │
                      motivates
                           │
                           ▼
                    ┌──────────────┐
                    │ EXPERIMENT   │
                    └──────┬───────┘
                           │
                       generates
                           │
                           ▼
                    ┌──────────────┐
                    │    RESULT    │
                    └──────┬───────┘
                           │
                       generates
                           │
                           ▼
                    ┌──────────────┐
                    │    FIGURE    │
                    └──────┬───────┘
                           │
                       included in
                           │
                           ▼
                    ┌──────────────┐
                    │    THESIS    │
                    └──────────────┘
```

 At any point, the user should be able to move forward or backward through this chain.

---

 # 118\. Implementation Strategy

 Before writing Phase 5 code:

 1. Inspect the existing Phase 1–4 architecture.
2. Do not rewrite functioning systems.
3. Identify reusable components.
4. Design the research domain model.
5. Design the generic relationship/provenance system.
6. Design database migrations.
7. Implement literature management.
8. Implement citation management.
9. Implement research projects.
10. Implement research notes and provenance.
11. Implement datasets.
12. Implement thesis objects.
13. Implement cross-references.
14. Implement LaTeX export.
15. Implement research project export.
16. Add integration tests.
17. Test the complete paper → note → experiment → figure → thesis workflow.

 Implement in small, testable increments.

---

 # 119\. Final Product Vision

 At the end of Phase 5, Master's OS should no longer feel like:

 > "A collection of tools for students."

 It should feel like:

 > **A personal engineering research environment.**

 The user should be able to go from:

```
Lecture
```

 to:

```
Concept
```

 to:

```
Mathematics
```

 to:

```
Simulation
```

 to:

```
Experiment
```

 to:

```
Research
```

 to:

```
Thesis
```

 without breaking the chain of context.

 The application should preserve **what was done, why it was done, where the information came from, what data produced the result, and where that result was ultimately used.**

 That traceability is the defining feature of Phase 5.