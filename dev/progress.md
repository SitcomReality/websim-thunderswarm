# Development Log

## Phase 1: Foundations
Goal: Establish a modular, high-performance architecture for the swarm engine.

### Current Status
- Created project structure.
- Implemented `AgentPool` using TypedArrays for memory efficiency.
- Implemented `GameLoop` for stable time-stepping.
- Set up basic `Renderer` canvas context.
- Set up `Simulation` entry point.
- Created `SpatialHash` skeleton.
- Created `Config` for central tuning.
- Implemented `Input` handling (Mouse/Touch).
- Implemented `Interaction` behavior (Attract/Repel).
- **Added Physics Damping (Friction) for smoother movement.**
- **Added Velocity-based visualization (Fast agents are orange).**
- **Added UI System with macro command buttons (Rally, Scatter, Flow).**
- **Added Faction System (Player vs Enemy).**
- **Implemented Enemy AI (Steer to Player Centroid).**
- **Updated Flocking to respect factions (Enemies flock with enemies, players with players).**
- **Implemented Health and Damage system with contact-based combat.**
- **Visualized Health states (Green > Yellow > Orange) for players.**
- **Implemented Swap-Remove for efficient O(1) agent death handling.**

### Next Steps
1. Add a "Upgrade" card selection mock-up.
2. Move simulation to Web Worker for higher agent counts (>5k).
3. Add simple collision resolution (circles) so agents don't stack perfectly on top of each other.
4. Implement Wave Manager (spawn enemies in waves).



