Absolutely. **Phase 4 is where Master's OS starts becoming specifically useful for Control Systems Engineering**, rather than being a general academic workspace.

 I would make Phase 4 focus on **engineering tools, simulations, plots, equations, MATLAB/Python integration, and control-system-specific workspaces**—while keeping everything connected to the courses, PDFs, notes, and tasks from Phases 1–3.

 # Master's OS — Phase 4: Control Systems Engineering Toolkit

 You are continuing development of **Master's OS**, a Linux desktop application for managing and studying a Master's degree in Control Systems Engineering.

 Previous phases established:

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
- Handwriting
- PDF annotations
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

 Now implement **Phase 4**.

---

 # 1\. Phase 4 Goal

 Transform Master's OS into a genuine **Control Systems Engineering workstation**.

 The user should be able to study theory and immediately experiment with the mathematics and systems being studied.

 The core workflow should become:

```
Lecture PDF
    ↓
Understand concept
    ↓
Open engineering workspace
    ↓
Define system
    ↓
Analyze system
    ↓
Generate plots
    ↓
Experiment
    ↓
Write observations
    ↓
Save results
    ↓
Link results back to course / note / PDF
```

 The application should support the most common control-engineering workflows without trying to replace MATLAB, Simulink, Python, or specialized engineering software entirely.

---

 # 2\. Most Important Principle

 Do NOT build a giant monolithic "Control Systems Calculator."

 Instead, create a modular engineering toolkit.

 Conceptually:

```
Engineering Tools
│
├── Signals
├── Transfer Functions
├── State Space
├── Stability
├── Frequency Response
├── Time Response
├── Root Locus
├── PID
├── Discrete Systems
├── State Feedback
├── Observers
├── Kalman Filtering
├── Control Design
└── Simulation
```

 Each tool should use shared mathematical infrastructure.

---

 # 3\. Architecture

 Create a reusable engineering computation layer.

 Conceptually:

```
UI
 │
 ├── Control Workspace
 │
 ├── Plotting
 │
 └── Editors
        │
        ▼
Engineering Domain
 │
 ├── TransferFunction
 ├── StateSpace
 ├── Polynomial
 ├── Signal
 ├── System
 ├── Controller
 └── Simulation
        │
        ▼
Numerical Backend
 │
 ├── Linear Algebra
 ├── ODE Solvers
 ├── FFT
 ├── Optimization
 └── Numerical Methods
```

 Do not place mathematical calculations directly inside UI components.

---

 # 4\. Technology Investigation

 Before implementing the engineering engine, investigate suitable numerical libraries for the chosen programming language.

 The implementation should prioritize:

 - Numerical correctness
- Mature libraries
- Good linear algebra
- Complex numbers
- Matrix operations
- ODE solving
- FFT
- Optimization
- Plotting
- Performance

 Do not reinvent:

 - matrix multiplication
- eigenvalue algorithms
- numerical integration
- FFT
- polynomial roots

 unless there is a very specific reason.

---

 # 5\. Engineering Workspace

 Create a dedicated engineering workspace.

 Example:

```
┌──────────────────────────────────────────────────────────────┐
│ Control Systems Workspace                         ⋮          │
├──────────────┬───────────────────────────────┬───────────────┤
│ System       │                               │ Properties    │
│              │                               │               │
│ G(s)         │          Plot                │ Poles         │
│              │                               │ Zeros         │
│ Controller   │                               │ Gain          │
│              │                               │ Stability     │
│ Input        │                               │               │
│              │                               │               │
├──────────────┴───────────────────────────────┴───────────────┤
│ Console / Results                                            │
└──────────────────────────────────────────────────────────────┘
```

 The layout should be customizable.

---

 # 6\. Project / Experiment Concept

 Introduce an engineering experiment/project.

 Example:

```
Control Project

Name:
DC Motor Speed Control

Course:
Control Systems

Description:
Design and analyze a speed controller.
```

 Project fields:

```
id
name
course_id
description
created_at
updated_at
```

 A project can contain:

```
Systems
Controllers
Simulations
Plots
Experiments
Notes
Results
```

---

 # 7\. Saved Engineering Objects

 Allow engineering objects to be saved.

 Examples:

```
DC Motor
Plant G(s)
PID Controller
Closed Loop
State Space Model
Step Response
Bode Plot
Root Locus
```

 The user should not need to recreate the same system every time.

---

 # 8\. Mathematical Core

 Implement reusable mathematical objects.

 At minimum:

```
Polynomial
TransferFunction
StateSpace
ZeroPoleGain
Signal
```

 Potential future objects:

```
DiscreteTransferFunction
NonlinearSystem
Observer
KalmanFilter
Controller
```

---

 # 9\. Polynomial

 Implement a robust polynomial representation.

 Support:

```
p(s) = s² + 3s + 2
```

 Operations:

 - Addition
- Subtraction
- Multiplication
- Division
- Evaluation
- Derivative
- Roots
- Degree

 Do not create a fragile string-only representation.

 The internal representation must be numerical.

---

 # 10\. Transfer Function

 Implement:

```
G(s) = N(s) / D(s)
```

 Example:

```
G(s) = 10 / (s² + 3s + 2)
```

 Support:

 - Numerator
- Denominator
- Poles
- Zeros
- Gain
- Evaluation
- Simplification where safe

---

 # 11\. Transfer Function Operations

 Support:

 ### Series

```
G1(s)G2(s)
```

 ### Parallel

```
G1(s) + G2(s)
```

 ### Feedback

 Unity negative feedback:

```
T(s) = G(s) / (1 + G(s)H(s))
```

 General feedback:

```
T(s) = G(s) / (1 + G(s)H(s))
```

 with configurable sign where appropriate.

---

 # 12\. Transfer Function UI

 Allow users to enter systems naturally.

 Example:

```
Transfer Function

Numerator:
[ 10 ]

Denominator:
[ s² + 3s + 2 ]

[Analyze]
```

 Prefer structured polynomial editing where practical.

 Do not require the user to write a custom programming expression for basic systems.

---

 # 13\. Expression Parser

 Implement a safe mathematical expression parser if necessary.

 Support:

```
s^2 + 3*s + 2
10
(s + 1)/(s^2 + 2*s + 5)
```

 Do NOT evaluate arbitrary code.

 Never pass user input directly into a programming-language evaluator.

---

 # 14\. State-Space Model

 Implement:

```
ẋ = Ax + Bu
y = Cx + Du
```

 Represent:

```
A
B
C
D
```

 as matrices.

 Example:

```
A =
[ 0   1
 -2  -3 ]

B =
[ 0
   1 ]

C =
[ 1  0 ]

D =
[ 0 ]
```

---

 # 15\. Matrix Editor

 Provide a usable matrix editor.

 Example:

```
A

┌───────┬───────┐
│  0    │  1    │
├───────┼───────┤
│ -2    │ -3    │
└───────┴───────┘
```

 Support:

 - Add row
- Remove row
- Add column
- Remove column
- Copy/paste matrices
- Keyboard navigation

---

 # 16\. Matrix Input

 Support pasting common formats.

 For example:

```
[[0, 1],
 [-2, -3]]
```

 and potentially:

```
0  1
-2 -3
```

 Parse safely.

---

 # 17\. State-Space Operations

 Implement:

 - Eigenvalues
- Eigenvectors where appropriate
- Stability
- Controllability
- Observability
- State transition matrix where practical
- Conversion to transfer function
- Basic canonical forms where numerically reliable

---

 # 18\. Controllability

 Implement controllability matrix:

```
𝒞 = [B AB A²B ... Aⁿ⁻¹B]
```

 Display:

```
Controllability

Rank:
2

System order:
2

Result:
Controllable
```

 Important:

 Do not merely display a boolean.

 Show the mathematical result so the user can understand it.

---

 # 19\. Observability

 Implement:

```
𝒪 =
[C
 CA
 CA²
 ...
 CAⁿ⁻¹]
```

 Display:

```
Observability

Rank:
2

System order:
2
```

---

 # 20\. Stability Analysis

 For continuous systems:

 Analyze eigenvalues/poles.

 Display:

```
Stability

Poles:

-1.5 + 0.5j
-1.5 - 0.5j

Classification:
Stable
```

 Be careful with terminology around marginal stability and numerical tolerances.

 Expose the actual eigenvalues/poles.

 Do not hide the mathematical basis.

---

 # 21\. Discrete-Time Systems

 Support:

```
x[k+1] = Ax[k] + Bu[k]
```

 and:

```
G(z)
```

 Introduce a sampling time:

```
Ts = 0.01 s
```

 Stability should be based on pole magnitude relative to the unit circle.

---

 # 22\. Continuous / Discrete Toggle

 Where appropriate:

```
System Type:

○ Continuous
● Discrete
```

 The UI should clearly display whether the system is continuous or discrete.

---

 # 23\. Time-Domain Analysis

 Implement:

 - Impulse response
- Step response
- Ramp response
- Arbitrary input where practical

 Example:

```
Step Response

Amplitude
  │
1 │             ______
  │           /
  │        __/
  │______/
  └──────────────────── Time
```

---

 # 24\. Step Response Metrics

 Automatically calculate useful metrics when meaningful:

```
Rise Time
Peak Time
Overshoot
Settling Time
Steady-State Value
Steady-State Error
```

 Display the definitions used.

 For example:

```
Settling time:
Time after which response remains within ±2%
```

 Allow the tolerance to be changed:

```
2%
5%
1%
```

 Do not silently assume a definition.

---

 # 25\. Initial Conditions

 Allow:

```
Initial condition:
x₀
```

 for state-space systems.

 Support zero and nonzero initial conditions.

---

 # 26\. Input Signals

 Create a signal abstraction.

 Initially support:

```
Step
Impulse
Ramp
Sine
Cosine
Square
Triangle
Constant
Custom
```

 Example:

```
Input

Type:
Sine

Amplitude:
1

Frequency:
2 Hz

Phase:
0°
```

---

 # 27\. Custom Signals

 Allow users to define a sampled signal.

 Example:

```
Time       Value

0.00       0
0.10       1
0.20       0.5
0.30       2
...
```

 Import CSV.

---

 # 28\. Signal Plotting

 Provide high-quality plots.

 Features:

 - Zoom
- Pan
- Cursor
- Grid
- Axis labels
- Legend
- Export
- Copy image

 The plotting system should be reusable throughout the application.

---

 # 29\. Plot Interaction

 Allow:

```
Hover → show x/y
Click → place cursor
Drag → zoom region
Scroll → zoom
```

 Show coordinates precisely.

 For engineering use, numerical precision matters.

---

 # 30\. Bode Plot

 Implement Bode analysis.

 Generate:

```
Magnitude
dB

Phase
degrees
```

 with:

```
frequency
```

 on a logarithmic axis.

---

 # 31\. Bode Features

 Display:

 - Gain
- Phase
- Gain crossover frequency
- Phase crossover frequency
- Gain margin
- Phase margin

 Where meaningful.

 Show markers:

```
GM
PM
ωgc
ωpc
```

---

 # 32\. Bode Plot Interaction

 Allow:

```
Frequency cursor
```

 Example:

```
ω = 10 rad/s

Magnitude = -12.4 dB
Phase = -134.2°
```

 This is useful for understanding frequency response.

---

 # 33\. Nyquist Plot

 Implement Nyquist plots.

 Show:

```
Real
Imaginary
```

 and the critical point:

```
-1 + j0
```

 Allow zoom and cursor inspection.

---

 # 34\. Root Locus

 Implement root-locus analysis.

 Given:

```
G(s)H(s)
```

 display pole trajectories as gain varies.

 Support:

```
Kmin
Kmax
```

 and configurable resolution.

---

 # 35\. Root-Locus Interaction

 Allow the user to click a point on the root locus.

 Display approximately:

```
Gain:
K = 12.43

Closed-loop poles:
-1.23 + 2.45j
-1.23 - 2.45j
```

 If exact inverse calculations are numerically unstable, clearly indicate approximate values.

---

 # 36\. Pole-Zero Map

 Implement:

```
○ zeros
× poles
```

 with:

 - Real axis
- Imaginary axis
- Grid
- Coordinates
- Zoom

 For discrete systems optionally display the unit circle.

---

 # 37\. Step Response + Pole Map

 Allow the user to switch between:

```
Time Response
Pole-Zero Map
Bode
Nyquist
Root Locus
```

 without recreating the system.

---

 # 38\. Control Design

 Implement basic controller design.

 Start with:

```
P
PI
PD
PID
```

 Allow:

```
Kp
Ki
Kd
```

 to be changed interactively.

---

 # 39\. PID Workspace

 Example:

```
Plant:

G(s) = 10 / (s² + 3s + 2)

PID:

Kp = 2.0
Ki = 1.0
Kd = 0.1
```

 Show immediately:

```
Closed-loop step response
```

 and metrics.

---

 # 40\. PID Comparison

 Allow saving multiple controller configurations.

 Example:

```
PID A
Kp = 1
Ki = 0.5
Kd = 0

PID B
Kp = 2
Ki = 1
Kd = 0.1
```

 Overlay their responses.

 Use a legend.

---

 # 41\. Interactive Controller Tuning

 If performance allows, provide sliders:

```
Kp ─────●────────
Ki ────●─────────
Kd ──●───────────
```

 Changing a parameter should update plots.

 Do not perform expensive calculations synchronously on every UI event.

 Use throttling/debouncing where appropriate.

---

 # 42\. Controller Comparison

 Show metrics:

```
             PID A       PID B

Rise Time     1.24s       0.82s
Overshoot     18%         7%
Settling      4.2s        2.8s
```

 Do not label one controller as "best."

 The user should decide based on requirements.

---

 # 43\. Requirements Panel

 Allow users to specify engineering requirements:

```
Maximum overshoot:
10%

Maximum settling time:
3 s

Steady-state error:
< 1%
```

 Then display whether the current design satisfies each requirement.

 Example:

```
✓ Overshoot < 10%
✓ Settling time < 3 s
✗ Rise time < 0.5 s
```

 This is an engineering constraint checker, not a ranking system.

---

 # 44\. State Feedback

 Implement basic state-feedback design.

 Given:

```
u = -Kx
```

 allow the user to specify desired poles.

 Example:

```
Desired poles:

-2
-3
```

 Calculate a gain matrix using an appropriate numerical method.

 Show:

```
K = [ ... ]
```

 and resulting closed-loop poles.

---

 # 45\. Pole Placement

 Provide a pole-placement tool.

 Input:

```
A
B
Desired poles
```

 Output:

```
K
```

 and verification:

```
eig(A - BK)
```

 The user must be able to see the resulting eigenvalues.

---

 # 46\. Controllability Check

 Before pole placement:

```
Check controllability
```

 If the system is not controllable, explain that arbitrary pole placement cannot be performed.

 Do not simply throw a generic numerical error.

---

 # 47\. Observer Design

 Implement basic Luenberger observer design.

 Model:

```
x̂_dot = Ax̂ + Bu + L(y - Cx̂)
```

 Allow desired observer poles.

 Calculate:

```
L
```

 and show resulting observer eigenvalues.

 Check observability first.

---

 # 48\. Kalman Filter Foundation

 Implement a basic linear Kalman filter if the numerical backend supports it reliably.

 Support:

```
A
B
C
Q
R
```

 Do not attempt advanced nonlinear filtering yet.

---

 # 49\. Kalman Filter Visualization

 Show:

```
True State
Measured State
Estimated State
```

 on the same plot.

 Allow noise parameters to be changed.

 The purpose is educational and experimental.

---

 # 50\. Simulation Engine

 Create a generic simulation abstraction.

 Conceptually:

```
System
+
Input
+
Initial Condition
+
Simulation Time
        ↓
Simulation Engine
        ↓
Time Series
        ↓
Plot
```

 Do not tie the simulation engine directly to the PID UI.

---

 # 51\. Numerical Solver

 For state-space simulations, use a mature numerical solver.

 Support at minimum:

 - Fixed-step method appropriate for linear systems
- A reliable adaptive method if available

 Document solver behavior.

 Do not implement an unsafe custom solver merely to avoid a dependency.

---

 # 52\. Simulation Settings

 Allow:

```
Start time
End time
Step size
Solver
Initial condition
```

 Example:

```
t₀ = 0
tf = 10
Δt = 0.01
```

---

 # 53\. Simulation Results

 A simulation result should be a reusable object.

 Store:

```
time
input
output
states
parameters
system reference
created_at
```

 This allows plots and notes to reference the same result.

---

 # 54\. Save Experiment

 Allow:

```
Save Experiment
```

 Example:

```
DC Motor PID Experiment

Plant:
DC Motor Model

Controller:
PID

Parameters:
Kp = 2
Ki = 1
Kd = 0.1

Results:
Step response
Bode plot
Pole-zero map
```

---

 # 55\. Experiment Notes

 Every engineering experiment should allow notes.

 Example:

```
Observation:

Increasing Kp reduced rise time but increased overshoot.

Increasing Kd reduced overshoot.
```

 This should be stored with the experiment.

---

 # 56\. Link Experiment to Course

 An experiment can belong to:

```
Course
```

 Example:

```
Control Systems
    ↓
Week 6
    ↓
PID Experiment
```

---

 # 57\. Link Experiment to PDF

 Allow:

```
Experiment source:

Lecture 08.pdf
Page 42
```

 This creates:

```
PDF
↔
Experiment
```

---

 # 58\. Link Experiment to Notebook

 Allow:

```
Insert Experiment Result
```

 into a notebook.

 Example:

```
PID tuning experiment

[Step response plot]

Observation:
...
```

 The plot should retain a reference to the original experiment.

---

 # 59\. Plot Export

 Allow:

```
Export PNG
Export SVG
Copy image
Insert into note
```

 SVG is particularly useful for technical notes and reports.

---

 # 60\. Plot Annotation

 Allow basic annotations:

```
Text
Arrow
Vertical marker
Horizontal marker
```

 Example:

```
              Overshoot
                  ↓
             ___/\
          __/     \____
─────────/───────────────
```

 Do not build a full graphics editor.

---

 # 61\. Engineering Calculator

 Add a lightweight engineering calculator.

 Support:

```
Matrix
Complex numbers
Polynomial
Transfer functions
Units
```

 Example:

```
eig([[0,1],[-2,-3]])
```

 Output:

```
-1
-2
```

 Do not allow arbitrary programming execution here.

---

 # 62\. Units

 Implement a basic units system if practical.

 Support common engineering units:

```
seconds
milliseconds
minutes

Hz
rad/s

meters
millimeters

degrees
radians

volts
amps
watts
```

 The architecture should allow expansion.

 Do not silently convert units without showing the conversion.

---

 # 63\. Unit-Aware Input

 Example:

```
Frequency:
10 Hz
```

 internally converts appropriately when needed.

 Display:

```
10 Hz
≈ 62.83 rad/s
```

 where useful.

---

 # 64\. Dimension Checking

 If feasible, provide basic dimensional consistency checking.

 For example:

```
5 m + 2 s
```

 should be rejected.

 This is optional if it introduces excessive complexity.

 Correctness is more important than having a partial unit system.

---

 # 65\. Python Integration

 Do not embed arbitrary Python execution directly into the main application process.

 Instead, investigate a controlled external process architecture.

 Conceptually:

```
Master's OS
     │
     ▼
Python Worker
     │
     ▼
Numerical libraries
```

 This isolates failures.

---

 # 66\. Python Environment

 Allow users to configure:

```
Python executable
Python environment
```

 Example:

```
/usr/bin/python3
```

 or a virtual environment.

 Do not assume a particular Python installation.

---

 # 67\. Python Export

 Allow an engineering experiment to generate a Python script.

 Example:

```
Export → Python Script
```

 The generated script should reproduce:

 - System
- Controller
- Simulation
- Plots

 where possible.

---

 # 68\. Python Import

 If practical, allow importing a simple supported experiment format.

 Do NOT attempt to execute arbitrary downloaded scripts automatically.

 Clearly distinguish:

```
Import Data
```

 from:

```
Execute Code
```

---

 # 69\. MATLAB Compatibility

 Do not attempt to recreate MATLAB.

 Provide useful interoperability instead.

 Potential exports:

```
MATLAB script
CSV
JSON
```

 A generated MATLAB script could contain:

```
G = tf(...);
step(G);
```

 Use the appropriate syntax for the generated model.

---

 # 70\. Simulink Compatibility

 Do NOT attempt to build a Simulink replacement in Phase 4.

 However, design the system so a future block-diagram editor can reuse:

```
System
Signal
Input
Output
Controller
Simulation
```

---

 # 71\. CSV Import / Export

 Support:

```
Time
Input
Output
State variables
```

 Example:

```
time,output
0.00,0.00
0.01,0.14
0.02,0.27
```

 Import and plot it.

---

 # 72\. Engineering Data Browser

 Add a section:

```
Engineering

Systems
Experiments
Controllers
Simulations
Plots
```

 Example:

```
Systems
  DC Motor
  Inverted Pendulum
  Mass Spring Damper

Experiments
  PID Tuning
  State Feedback

Controllers
  PID #1
  State Feedback #1
```

---

 # 73\. Engineering Object Search

 Global search should find:

```
DC Motor
PID
controllability
Kp = 2
```

 where applicable.

---

 # 74\. Engineering Workspace Templates

 Provide templates.

 Examples:

```
Transfer Function Analysis
State Space Analysis
PID Design
Pole Placement
Observer Design
Kalman Filter
Frequency Response
```

 Selecting a template creates the appropriate workspace.

---

 # 75\. Example: Transfer Function Workspace

 The user should be able to open:

```
Transfer Function Analysis
```

 and see:

```
G(s)

Numerator:
[10]

Denominator:
[s² + 3s + 2]

────────────────────────────

[Step]
[Bode]
[Nyquist]
[Root Locus]
[Pole-Zero]
```

 The resulting plots should use the same underlying system object.

---

 # 76\. Example: State Space Workspace

```
State Space

A       B       C       D

[ ... ] [ ... ] [ ... ] [ ... ]

────────────────────────────

[Stability]
[Controllability]
[Observability]
[Transfer Function]
[Simulate]
```

---

 # 77\. Example: PID Workspace

```
Plant
G(s) = ...

Controller

Kp [ 2.00 ]
Ki [ 1.00 ]
Kd [ 0.10 ]

────────────────────────────

Step Response

────────────────────────────

Rise Time:     ...
Overshoot:     ...
Settling Time: ...
```

 Changing the controller should update the analysis.

---

 # 78\. Educational Explanations

 Engineering tools should expose mathematics.

 For example, for controllability:

```
Controllability Matrix

𝒞 = [B AB]

B =
[...]

AB =
[...]

rank(𝒞) = 2
```

 This is more useful for a Master's student than simply:

```
✓ Controllable
```

 Do not hide intermediate mathematical results.

---

 # 79\. Numerical Warnings

 Numerical computation has edge cases.

 If a result may be unreliable, clearly communicate it.

 Example:

```
Numerical warning:

The system is close to marginal stability.
Results may be sensitive to numerical precision.
```

 Do not present questionable numerical results as exact.

---

 # 80\. Precision

 Display enough digits for engineering work.

 Allow configurable display precision:

```
3 digits
5 digits
8 digits
```

 Internal calculations should use appropriate numerical precision.

 Do not round values before calculations.

---

 # 81\. Complex Numbers

 Support complex values throughout the engineering engine.

 Display:

```
-1.25 + 3.42j
```

 or an appropriate mathematical representation.

 Support:

```
magnitude
phase
real
imaginary
conjugate
```

---

 # 82\. Engineering Object Serialization

 Engineering objects must be serializable.

 A saved experiment should remain usable after application restart.

 Use versioned schemas.

 Example:

```
engineering_schema_version = 1
```

 Future versions must be migratable.

---

 # 83\. Reproducibility

 An experiment must store enough information to reproduce its results.

 Store:

```
System
Parameters
Input
Simulation settings
Solver settings
Controller
Initial conditions
```

 Do not save only the resulting graph.

---

 # 84\. Result Provenance

 Every generated result should know:

```
Which system created it?
Which parameters?
Which simulation?
Which version?
```

 This will become extremely important when the user has many experiments.

---

 # 85\. Engineering Notes

 A user should be able to create:

```
Note:
Why does increasing Kp reduce rise time?
```

 directly from an experiment.

 Provide:

```
Create Note from Experiment
```

 The generated note should reference the experiment.

---

 # 86\. "Insert Result Into Note"

 From any plot:

```
Insert into Note
```

 Choose:

```
Existing note
New note
Notebook page
```

 The result should be embedded or referenced appropriately.

 Prefer references where possible so results remain reproducible.

---

 # 87\. Engineering Dashboard

 Upgrade the main dashboard.

 Example:

```
Engineering

Recent Systems
  DC Motor
  Mass Spring Damper

Recent Experiments
  PID Tuning
  State Feedback

Recent Results
  Step Response
  Bode Plot
```

 Keep it compact.

---

 # 88\. Course Engineering View

 Inside a Control Systems course:

```
Modern Control Theory

Documents
Notes
Tasks
Notebooks

Engineering

Systems
Experiments
Controllers
Simulations
```

 This makes engineering work feel naturally connected to the course.

---

 # 89\. Example Complete Workflow

 The final Phase 4 workflow should support:

```
Open:
Lecture 8.pdf

Read:
PID tuning

Highlight:
"Increase Kp to reduce rise time"

Create:
Engineering Experiment

Plant:
10/(s²+3s+2)

Add:
PID

Kp = 2
Ki = 1
Kd = 0.1

Run:
Step response

Observe:
Overshoot = ...

Modify:
Kd = 0.2

Run again.

Compare responses.

Create note:

"Effect of derivative gain"

Insert:
Step response plot

Link:
Lecture 8.pdf, Page 42

Save experiment.

Create task:
"Review PID tuning before exam."
```

 Everything should remain connected.

---

 # 90\. Phase 4 Database Additions

 Extend the database using migrations.

 Potential entities:

```
engineering_projects
systems
transfer_functions
state_space_models
controllers
experiments
simulation_results
plots
engineering_references
```

 Do not blindly create every table.

 Prefer domain-specific storage where appropriate.

---

 # 91\. Separation of Computation and Persistence

 The numerical engine should not know about SQLite.

 For example:

```
TransferFunction
```

 should be a mathematical/domain object.

 Persistence should be handled separately.

 This allows:

```
UI
Python
Tests
Future CLI
```

 to reuse the engineering engine.

---

 # 92\. No Arbitrary Code Execution

 This is extremely important.

 Do not allow the engineering expression field to execute arbitrary:

```
Python
Shell
JavaScript
```

 code.

 Expressions should be parsed by a safe mathematical parser.

 If Python execution is introduced, it must happen through an explicitly controlled external execution mechanism.

---

 # 93\. Testing

 Create extensive mathematical tests.

 Test known examples for:

 ### Transfer functions

 - Series
- Parallel
- Feedback
- Poles
- Zeros

 ### State space

 - Eigenvalues
- Controllability
- Observability
- Transfer-function conversion

 ### Stability

 - Stable
- Unstable
- Marginal/near-boundary cases

 ### PID

 - Closed-loop construction
- Step response

 ### Frequency response

 - Bode
- Nyquist

 ### Pole placement

 - Desired poles
- Resulting poles

 ### Simulation

 - Known analytical systems

---

 # 94\. Numerical Validation

 Where possible, validate results against trusted numerical references.

 Do not rely solely on visual correctness.

 For example, a second-order system with known poles should produce expected poles within an appropriate numerical tolerance.

 Document tolerances.

---

 # 95\. UI Testing

 Test:

 - Editing matrices
- Editing transfer functions
- Changing PID parameters
- Switching plots
- Saving experiments
- Reopening experiments
- Exporting data
- Inserting plots into notes

---

 # 96\. Performance Testing

 Test systems with:

```
1st order
2nd order
10th order
50th order
```

 Do not optimize prematurely for absurdly large systems.

 The application should remain responsive for realistic Master's-level engineering problems.

---

 # 97\. Plot Performance

 Test plots with:

```
100 points
1,000 points
10,000 points
100,000 points
```

 Use appropriate downsampling/rendering if necessary.

 Do not discard meaningful engineering features during downsampling.

---

 # 98\. Engineering Workspace Persistence

 When closing a workspace, save:

```
system
parameters
plots
selected tab
zoom
panel layout
```

 When reopening:

```
restore workspace
```

 The user should be able to continue exactly where they stopped.

---

 # 99\. Import / Export

 Support at minimum:

```
JSON
CSV
PNG
SVG
```

 And where practical:

```
MATLAB script
Python script
```

 Do not make proprietary formats the only way to access user data.

---

 # 100. Phase 4 Definition of Done

 Phase 4 is complete when the user can:

 ### Transfer functions

 Create and analyze transfer functions.

 ### State space

 Create and analyze state-space systems.

 ### Stability

 Analyze poles/eigenvalues and stability.

 ### Controllability

 Calculate and display controllability.

 ### Observability

 Calculate and display observability.

 ### Time response

 Generate step, impulse, ramp, and custom responses.

 ### Frequency response

 Generate Bode and Nyquist plots.

 ### Root locus

 Generate and interact with root-locus plots.

 ### Pole-zero

 View poles and zeros.

 ### PID

 Create and tune PID controllers.

 ### State feedback

 Perform basic pole placement.

 ### Observer

 Perform basic observer design.

 ### Kalman

 Run a basic linear Kalman filter experiment if implemented reliably.

 ### Simulation

 Run reproducible simulations.

 ### Engineering notes

 Insert results into notes/notebooks.

 ### Course integration

 Link systems and experiments to courses.

 ### PDF integration

 Link engineering work to lecture PDF pages.

 ### Persistence

 Save and restore engineering workspaces.

 ### Export

 Export plots, data, and reproducible scripts.

---

 # 101\. What NOT to Implement Yet

 Do NOT implement:

 - AI tutor
- AI-generated explanations
- AI-generated controllers
- automatic homework solving
- handwriting recognition
- OCR
- full Simulink replacement
- nonlinear control toolbox
- MPC
- reinforcement learning
- robotics simulator
- hardware-in-the-loop
- ROS integration
- real-time hardware control
- cloud execution
- collaborative editing

 These can be future phases.

---

 # 102\. Safety Around Hardware

 Do not connect Master's OS directly to physical control hardware in Phase 4.

 No:

```
Arduino control
Motor control
DAQ output
Robot actuation
PLC control
```

 The Phase 4 simulation environment must remain computationally isolated.

 Hardware integration can be designed later with explicit safety mechanisms.

---

 # 103\. Final Architecture Principle

 The most important architectural distinction is:

```
Academic Layer
       │
       ├── Courses
       ├── Documents
       ├── Notes
       ├── Tasks
       └── Study Sessions
              │
              ▼
Engineering Layer
       │
       ├── Systems
       ├── Controllers
       ├── Experiments
       ├── Simulations
       └── Results
              │
              ▼
Numerical Layer
       │
       ├── Linear Algebra
       ├── Numerical Methods
       ├── ODE
       ├── FFT
       └── Optimization
```

 Keep these layers separate.

---

 # 104\. Final Instruction

 Start by inspecting the completed Phase 1–3 implementation.

 Before coding:

 1. Review the existing architecture.
2. Identify what can be reused.
3. Evaluate numerical libraries.
4. Evaluate plotting libraries.
5. Design the engineering domain model.
6. Design persistence.
7. Define numerical accuracy requirements.
8. Create tests using known analytical systems.

 Then implement incrementally.

 Do not rewrite the existing PDF, annotation, notes, or notebook systems unnecessarily.

 Reuse existing components.

---

 # 105\. The Main Success Criterion

 At the end of Phase 4, the user should be able to sit down for a Control Systems lecture and do this entirely inside Master's OS:

```
Lecture PDF
      ↓
Read concept
      ↓
Annotate PDF
      ↓
Open engineering workspace
      ↓
Create mathematical model
      ↓
Analyze poles
      ↓
Check controllability
      ↓
Design controller
      ↓
Simulate response
      ↓
Inspect plots
      ↓
Change parameters
      ↓
Compare results
      ↓
Write observations
      ↓
Insert plot into notebook
      ↓
Link everything to the lecture
      ↓
Save experiment
      ↓
Create follow-up task
```

 The goal is not to make Master's OS another MATLAB.

 The goal is:

 > **Build a personal Control Systems Engineering environment where theory, mathematics, simulation, experiments, handwritten work, PDFs, notes, and coursework all live in one connected workspace.**