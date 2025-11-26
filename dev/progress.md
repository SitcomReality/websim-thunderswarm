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
- **Implemented Agent Type System: Scout, Tank, Bomber, Soldier with distinct stat multipliers.**
- **Added Type-based Upgrades: Mutation cards convert percentages of swarm to specialized types.**
- **Visual Differentiation: Agents render with type-specific colors and sizes.**
- **Extended Combat & Physics: Damage and speed vary by agent type; Scouts perceive 30% further.**
- **Implemented Area-of-Effect Abilities: Shockwave (damage nearby enemies) and Healing Aura (restore allies).**
- **Added ability-granting upgrades: Explosive Protocol and Regenerative Symbiosis unlock tactical abilities.**
- **Improved Density Control: Implemented Density Gradient Flow to eliminate grid alignment artifacts. Agents now flow organically from high-density cells to low-density neighbors, removing the "square cluster" effect.**
- **Reworked upgrade rewards into two categories: "mutation" (swarm-wide rules/stat changes) and "reinforcement" (adds concrete counts of new units by type).**
- **Updated wave reward UI flow: after each wave you now pick one mutation and then one reinforcement card, which spawns new agents into the player spawn area instead of converting existing units.**
- **Added a global regeneration mutation: a new upgrade unlocks passive health regen for all player units each frame, scaling with type health.**

### Next Steps
1. Begin Visual Overhaul (Stormpunk / Luminous Monochrome)
   - Replace legacy neon/arcade color choices with the new electric-blue / rust-red palette.
   - Update global UI variables and base layout styles to match the new atmospheric dark theme.
   - Refresh terrain rendering to feel like a storm-battered, circuit-like battlefield instead of generic caves.
   - Introduce luminous accents and subtle glows for player units, enemies, and FX rings/impacts.
   - Harmonize upgrade and splash screen UI with the new palette (cards, overlays, buttons, typography).
   - Iterate on contrast/readability tweaks based on in-game screenshots and playtest feedback.

2. Add more upgrade synergies and exotic agent abilities (pierce, stealth; regeneration baseline mutation implemented).
3. Implement ability visualization (visual effects on ability trigger).
4. Polish UI to show swarm composition and type stats breakdown.
5. Add environmental hazards and interactive obstacles.
6. Expand reinforcement options (different mixes/counts per wave depth) and potentially bias mutation vs reinforcement card rarity based on current swarm composition.
7. Consider surfacing chosen reinforcements in UI (e.g. temporary toast or stat panel) so you can better track how your swarm composition is evolving.

