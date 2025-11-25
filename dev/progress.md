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

### Next Steps
1. **Prevent input lag spiral by further syncing worker updates.**
   - Currently handling back-pressure via `isBusy` flag. Monitor if more smoothing is needed.
2. Add simple collision resolution (circles) so agents don't stack perfectly on top of each other.
   - *Note: This helps performance by naturally reducing density.*
3. Implement Wave Manager (spawn enemies in waves).
4. Implement "Scout" or specialized agent types.


