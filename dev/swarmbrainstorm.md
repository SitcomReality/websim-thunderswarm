

## Swarms in a Browser

The idea of a **massive, flock‑like swarm** that can be steered, upgraded, and pitted against other swarms is a solid playground for emergent behavior **and** for showing off a CPU‑bound, high‑performance engine. It feels instantly “alive” when you watch a few hundred (or thousand) agents move together, and it gives you plenty of knobs to turn (local rules, upgrades, macro‑commands) without having to build a whole biology textbook.


## 1. Core Appeal – Why a Swarm Game Could Be “That” Game

| What the player sees | Why it feels good |
|----------------------|-------------------|
| **A living sea of particles** that flow, split, and reform as you point‑click a target. | Instant visual feedback + a sense that “you’re controlling an organism.” |
| **Simple local rules** (align, separate, cohesion) that create complex macro‑behaviour. | The “aha!” moment when a basic instruction (e.g., “rally at point X”) suddenly yields a swirling vortex. |
| **Upgrade cards** that change the swarm’s personality (big tanks, fragile scouts, regeneration). | The feeling of *crafting* a new strain, not just grinding raw power. |

If you can land those three pillars—*instant visual payoff*, *rich emergent behaviour*, *meaningful progression*—you’ve got a solid foundation. The rest is polish and scope control.

---

## 2. Two Perspectives: “Micro‑Level” vs “Macro‑Level” Control

| Perspective | What you manage | Pros | Cons |
|-------------|-----------------|------|------|
| **Micro‑level** (each particle) | Health, damage, size, type (scout, soldier, tank). Player clicks individual agents or draws “paint” selection areas. | Deep customization; interesting micro‑optimisation (e.g., “10 % of particles get a 2× damage boost”). | UI becomes dense; control can feel like micromanagement. |
| **Macro‑level** (swarm as an organism) | Global stats: cohesion strength, max speed, regeneration rate, special abilities (shield, shockwave). Player issues high‑level commands (“charge”, “defend”, “scatter”). | Easy to learn and fun for a quick play session. | Less granular “build your own swarm” feeling. |
| **Hybrid** | Macro commands plus “mutations” that affect a **percentage** of particles (e.g., “Every 5th particle becomes a bomber”). | Gives the player a simple “paint‑brush” UI while still allowing emergent variety. | Needs careful UI design to make the percentage feel clear. |

*Recommendation:* Start with a **hybrid** system. Let the player paint a small “brush” that selects a **fraction** of the swarm (e.g., “apply upgrade to 15 % of agents”) and then give the swarm a set of default macro actions (rally, charge, disperse). It’s approachable, readable, and still lets you do the fun “percent‑of‑agents” upgrades you mentioned.

---

## 3. The Mechanics That Make Swarms “Feel Alive”

### 3.1 Local Rules (Boids‑style)

- **Separation** – avoid crowding.
- **Alignment** – match velocity of neighbours.
- **Cohesion** – move toward the average position of neighbours.
- **Leader Influence** – optional: a few “leader” particles have a larger perception radius and can pull the whole group in a desired direction.
- **Pheromone Trail** (optional) – particles leave a short‑lived chemical marker that attracts/repels others, useful for emergent “hive” tactics.

Tune the weights for each rule (e.g., cohesion 0.5, separation 1.2, alignment 0.3). The player can influence these weights with upgrades (“Increase cohesion by 20 %”) or with macro‑commands (“Hold tighter formation”).

### 3.2 Combat & Damage

- **Particle‑to‑particle contact**: simple circle‑collision checks; if two agents from opposing swarms overlap, deal damage based on each particle’s damage stat and maybe a “size” multiplier.
- **Area‑damage abilities**: e.g., “shockwave” that damages all particles within a radius for a short duration.
- **Regeneration**: either continuous (small health regen per second) or “burst” (when the swarm is below a health threshold).

### 3.3 Death & Re‑spawn

- When a particle’s health hits zero, remove it from the active list and increment a “casualties” counter.
- **Regeneration** upgrades can re‑spawn dead particles (new particles are spawned at the swarm’s centroid or at a rally point) at a cost (e.g., energy).
- This creates a classic “resource‑budget” decision: spend energy to reconstitute a lost unit vs letting the swarm shrink.

### 3.4 Environmental Interaction

- **Obstacles** (walls, rocks) that force path‑finding or wall‑sliding.
- **Pickups** that grant temporary buffs (e.g., “double speed for 10 s”) or permanent upgrades (e.g., “+5 % max health per particle”).

---

## 4. Performance – Getting 5 k–20 k Particles on a Single Thread

You said “no GPU tricks,” so here’s a CPU‑first, browser‑friendly checklist.

| Technique | Why it helps | Rough impact (typical numbers) |
|-----------|--------------|--------------------------------|
| **Typed arrays** (`Float32Array`, `Int16Array`) for positions, velocities, health, etc. | No object overhead; contiguous memory → fewer cache misses. | 2×–3× speed up over vanilla arrays of objects. |
| **Spatial hashing (uniform grid)** | Limits neighbour search to a single cell + its 8 neighbours → O(N) average. | Cuts O(N²) checks to ~O(N) for up to ~30 k agents. |
| **Quadtree** (optional) | More flexible when swarm density varies wildly; can handle larger swarms with fewer empty cells. | Slightly slower per query than a grid, but better when clusters are sparse. |
| **Pre‑allocate everything** | Avoid per‑frame allocations (no `push`, no `new`). | Eliminates GC spikes that cause stutter. |
| **Web Worker** | Run the entire simulation in a separate thread (the worker updates positions/velocities). The main thread only draws. | Keeps UI responsive; can handle 10 k–20 k particles on a decent CPU. |
| **Double‑buffered SharedArrayBuffer** (requires proper COOP/COEP headers) | Let the worker write into a buffer the renderer can read without copying. | Minimal overhead, but more setup. |
| **Render in batches** | Draw particles with a single `Path2D` or a single `fillRect` per particle (no per‑particle state changes). | Reduces JS‑to‑Canvas calls dramatically. |
| **Level‑of‑Detail (LOD)** | When particles are sufficiently small, replace groups of particles with a solid fill or a single “cloud” shape. | Keeps visual clutter manageable. |
| **Frame‑rate based updates** | Simulate fewer steps when FPS drops (e.g., use a fixed time step of 1/60 s, but skip steps if frame time is too long). | Smooths out spikes. |

A **well‑tuned grid** alone can comfortably handle **10 k–15 k boids** on a modern laptop in vanilla JS. If you push into the **20 k–30 k** range, you’ll want the worker + double‑buffer, but even that is doable on a mid‑range CPU.

---

## 5. Upgrade System – Making Each Run Feel Fresh

### 5.1 Rogue‑lite Progression

| Run Element | What it does | How it ties into swarm mechanics |
|-------------|--------------|----------------------------------|
| **Level‑up card** | Choose 1 of 3 upgrades after surviving a wave or earning “DNA points.” | Each card modifies either a **global stat** (e.g., +15 % cohesion) or a **micro stat** (e.g., 10 % of particles become “Bomber” that explode on death). |
| **Random mutation** | At the start of a run, a random mutation modifies one rule weight (e.g., separation weight +0.2). | Keeps each run a little different without added UI complexity. |

### 5.2 Upgrade Flavor Examples

| Upgrade | Description | Intended effect |
|---------|-------------|-----------------|
| **Thick Skin** | +20 % health to every particle. | Makes the swarm more resilient; slows down death. |
| **Berserk** | Every 5th particle deals double damage. | Encourages “mixed” composition; players can plan “high‑damage bursts.” |
| **Pheromone Trail** | Leaves a short‑lived attractant that pulls nearby particles. | Gives emergent “trail‑following” without complex pathfinding. |
| **Regeneration Core** | Particles regenerate 2 % health per second, but max speed is reduced by 10 %. | Trade‑off: survivability vs mobility. |
| **Scout Lens** | Increases perception radius of 30 % of particles. | Improves alignment/cohesion, making formations tighter. |
| **Energy Burst** | Once per wave, you can spend “energy” to double the whole swarm’s speed for 3 seconds. | Tactical “panic” button. |
| **Morph: Wall‑Huggers** | 20 % of particles cling to obstacles, reducing separation cost and acting as “anchors.” | Gives a defensive edge in narrow maps. |

### 5.3 Balancing – “Every Nth Agent” vs “Flat‑Boost”

- **Every Nth agent** upgrades create **heterogeneity** (some particles are stronger, others are “regular”). This is great for emergent combos (e.g., “Every 4th particle also heals nearby allies”) but can make UI less obvious unless you give the player a visual cue (a color change, a size halo, a small icon).
- **Flat boosts** (e.g., +10 % damage for all) are simple and clear, but they can become “dominant strategy” upgrades quickly.
- A **good middle ground** is “percentage of particles with a unique property” plus a **global multiplier** that is slightly smaller. This gives depth without overwhelming the player.

### 5.4 UI for Upgrades

- **Card‑draw interface** (like *Slay the Spire*) but limited to 3 choices per wave.
- **Hover tooltips** that show a quick “preview” of the effect on the swarm (e.g., a bar of health increase, or a small icon indicating a % of particles will become a bomber).
- **Mini‑graph overlay** showing current swarm “health, speed, damage” stats, updated in real‑time, so the player can see the impact instantly.

---

## 6. Game Loop – What a Typical Session Looks Like

1. **Start a Run**  
   - Player picks a **starting swarm** (a few default traits: “balanced”, “speedy”, “tanky”).  
   - An introductory wave of enemy swarms (simple AI, maybe just “charge straight at you”).  

2. **Wave‑Based Combat**  
   - The player issues macro commands (rally, attack, disperse).  
   - Enemy swarms follow a scripted pattern or use a simpler AI (e.g., always move toward the player’s centroid).  

3. **Level‑Up / Card Choice**  
   - After clearing a wave (or reaching a “DNA gain” threshold) the player draws 3 upgrade cards.  

4. **Escalation**  
   - Later waves add **environmental obstacles**, **resource pickups**, or **boss‑type enemy swarms** with unique behaviours (e.g., a “spike” swarm that emits damaging pulses).  

5. **Death or Escape**  
   - The swarm can be fully destroyed (run ends) or the player can **escape** (e.g., reach a portal) for a “victory” with higher meta‑currency.  

6. **Meta‑Progress**  
   - Earn **evolution points**, unlock new upgrade families, and unlock new map types or enemy archetypes.  

This loop is simple enough to prototype quickly, but it gives you room to grow: add new enemy types, new abilities, and new maps as you iterate.

---

## 7. Visual & UI Design – Keeping 10 k Dots Readable

- **Particle rendering:**  
  - Use a single `fillRect` or a small circle for each particle.  
  - **Color by health** (green → yellow → red) or **type** (different particle roles).  
  - **Occlusion grouping:** when the swarm is dense, draw a faint halo around the outer boundary to hint at size without showing every dot.

- **HUD:**  
  - **Swarm stats bar** (health, speed, damage, number of particles).  
  - **Action buttons** for macro‑commands (Rally, Charge, Defend, Disengage).  
  - **Upgrade preview** (maybe a mini‑graph showing how the next upgrade will change the swarm’s radar plot).

- **Minimap / Radar:**  
  - Top‑right or bottom‑left corner shows a low‑resolution 2‑D grid where the swarm is a heat map.  
  - Useful for larger maps where the swarm can stretch out far beyond the screen.

- **Particle Selection UI (optional):**  
  - Allow the player to click‑drag a **brush** that instantly applies a temporary buff (e.g., +10 % speed for 5 seconds).  
  - Show the brush radius and a visual cue (e.g., a semi‑transparent circle).

---

## 8. AI for Enemy Swarms (When You Add Them)

| AI Style | How it works | When to use |
|----------|--------------|-------------|
| **Simple steer‑to‑player** | Compute vector to player centroid, apply flocking rules, but bias toward player. | Great for early waves; cheap CPU. |
| **Flocking‑aware predator** | The enemy swarm has a “target particle” that attempts to cut off the player’s leaders. | Adds tactical depth; need slightly more neighbor checks. |
| **Swarm “morph” abilities** | Enemy can change its behaviour (e.g., from “charge” to “scatter”) when health drops. | Gives enemies personality without separate code paths. |
| **Co‑operative swarms** | Two enemy groups that coordinate (e.g., one lures, the other flanks). | Requires extra state, but adds interesting tactical situations. |

Start with the **steer‑to‑player** AI, then sprinkle in one “morph” ability per enemy type to keep CPU cost modest.

---

## 9. Prototype Roadmap – From “Zero” to “Playable”

| Milestone | Core Deliverable |
|-----------|------------------|--------------------------|
| **M0 – Flocking Core** | 2 k boids with grid neighbour search; basic canvas render; UI controls for rule weights. |
| **M1 – Health / Damage** | Particles have health, collision damage; particles die and respawn at a cost. |
| **M2 – Simple Enemy** | One AI swarm that just charges; victory condition: survive 60 s. |
| **M3 – Macro Commands** | Buttons for “Rally”, “Charge”, “Disperse” that tweak rule weights in real‑time. |
| **M4 – Upgrade System (basic)** | After each wave, draw 2 random upgrades from a pool of 5; apply to global stats. |
| **M5 – Worker + Typed Arrays** | Move simulation into a Web Worker; use Float32Array for positions/velocities; double‑buffer with postMessage. |
| **M6 – Visual Polish** | Particle color by health, halo around swarm, HUD stats, mini‑map. |

---

## 10. Final Thoughts – Where to Focus First

1. **Start with a *single* enemy wave** that just charges. Get the flocking feeling *right* before you layer on combat and upgrades.  
2. **Pick a grid** (uniform) over a quadtree for the first pass; it’s easier to reason about, and you can always swap later.  
3. **Keep the upgrade pool tiny** (maybe 6 cards) for the first iteration. You want to see if the “percent‑of‑agents” upgrades feel meaningful before you add more.  
4. **Visual clarity is king.** If the player can’t see what’s happening, the emergent behaviour won’t be rewarding. A small color change per health tier or a faint halo works wonders.  
5. **Polish the macro‑command UI.** A single click that makes the whole swarm suddenly tighten into a ball is extremely satisfying—make those buttons big, responsive, and give a short “charge‑up” animation.  

If after all this we still feel the swarm is “boring,” we can pivot to a **resource‑management** variant (collect “nutrient patches” that make the swarm grow), or a **territory‑control** mode (the swarm expands by claiming grid cells). The core engine stays the same; only the win/lose condition changes.

---

- **A pure endless run that just gets harder over time**  
  A pure roguelike run is easier to prototype; you can add hand‑crafted “boss” swarms later.

- **What’s your comfort level with Web Workers?**  
  If you’re comfortable, moving the simulation to a worker early will keep the UI snappy. If you’d rather keep everything on the main thread for simplicity, you can still hit 10 k boids with a good grid.