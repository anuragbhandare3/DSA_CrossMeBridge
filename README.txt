CROSS ME — BRIDGE CROSSING CHALLENGE
======================================

An educational Data Structures & Algorithms (DSA) puzzle game teaching
Queue (FIFO) and Stack (LIFO) operations.

FILES
-----
- index.html : Game screens, bridge scene, Queue/Stack UI, and modals
- style.css  : Cartoon arcade visual styling (offline, zero external assets)
- script.js  : Queue & Stack classes, SVG characters, game rules, and scoring
- README.txt : Project documentation

HOW TO LAUNCH
-------------
Option 1 (Direct):
  Double-click index.html to open it in Chrome, Opera GX, or Edge.

Option 2 (Local Server):
  cd CrossMe
  python -m http.server 8000
  Open http://localhost:8000 in your browser.

HOW TO PLAY
-----------
1. Seven people (P1 to P7) start in the Queue (FRONT -> P1..P7 <- REAR).
2. Normal people (P1-P4, P6-P7) cost 5% bridge health (+10 pts).
3. P5 is HEAVY and costs 50% bridge health (+25 pts).
4. Recommended strategy:
   - CROSS P1, P2, P3, P4
   - PUSH P5 onto the Stack
   - CROSS P6, P7
   - POP P5 into Holding, then REAR to enqueue P5 at the back
   - CROSS P5 last (+50 Stack Bonus, ending with 20% bridge health)
