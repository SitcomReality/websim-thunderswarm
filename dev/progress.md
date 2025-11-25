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
- Added Physics Damping (Friction) for smoother movement.
- Added Velocity-based visualization (Fast agents are orange).
- Added UI System with macro command buttons (Rally, Scatter, Flow).
- Added Faction System (Player vs Enemy).
- Implemented Enemy AI (Steer to Player Centroid).
- Updated Flocking to respect factions.
- Implemented Health and Damage system with contact-based combat.
- Visualized Health states.
- Implemented Swap-Remove for efficient O(1) agent death handling.
- **Implemented Upgrade System Architecture (UpgradeManager, Data).**
- **Added Card Selection UI with pause/resume functionality.**
- **Added "Mutate" dev button to test upgrades.**
- **Created a set of 6 initial upgrades (Speed, Health, Cohesion, etc.).**
- **Moved Simulation to Web Worker for performance stability.**
- **Performance Optimization: Capped Combat neighbor checks (O(N) stability).**
- **Performance Optimization: Updated Interaction to use SpatialHash.**
- **Implemented Collision Resolution behavior to prevent stacking.**
- **Implemented Wave Manager to spawn enemies in waves with scaling difficulty.**
- **Implemented Rogue-lite Progression: Upgrades trigger automatically between waves.**
- **Fixed critical bug: Resolved Web Worker module import crash (Simplex Noise) causing "Wave 0" stall.**

### Next Steps
1. Implement "Scout" or specialized agent types.
2. Polish visual effects for combat and death.
3. Add more upgrade variety and synergy mechanics.

