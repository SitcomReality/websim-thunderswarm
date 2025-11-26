import { GameConfig } from '../../config/GameConfig.js';

export class Combat {
    constructor() {
        // Distance at which collision damage occurs (touching)
        // 2 * AGENT_RADIUS
        const diameter = GameConfig.AGENT_RADIUS * 2;
        this.collisionDistSq = diameter * diameter;
    }

    apply(pool, spatialHash, simulation) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const faction = pool.faction;
        const health = pool.health;
        const type = pool.type;

        const baseDamage = GameConfig.COLLISION_DAMAGE;
        const maxChecks = GameConfig.MAX_COMBAT_CHECKS;
        let checks = 0;

        // Capture spatial hash data for dense-cell checks
        const cellSize = spatialHash.cellSize;
        const cols = spatialHash.cols;
        const rows = spatialHash.rows;
        const cellHead = spatialHash.cellHead;
        const nextAgent = spatialHash.nextAgent;
        const cellCount = spatialHash.cellCount;
        const denseThreshold = GameConfig.MAX_AGENTS_PER_CELL || 25;

        // Callback reused
        const callback = (otherIdx, distSq) => {
            if (checks >= maxChecks) return true; // Abort search if we've checked enough neighbors
            checks++;

            if (otherIdx === this.currentIdx) return;

            // Only interact with enemies
            if (faction[otherIdx] === this.currentFaction) return;

            // Accurate Distance Check
            const dx = posX[otherIdx] - this.currentX;
            const dy = posY[otherIdx] - this.currentY;
            const dSq = dx * dx + dy * dy;

            if (dSq < this.collisionDistSq) {
                // Apply type-based damage multiplier
                const dmg = baseDamage * GameConfig.AGENT_TYPE_STATS[this.currentType].damageMult;
                this.accumulatedDamage += dmg;
            }
        };

        const queryRadius = GameConfig.AGENT_RADIUS * 2;

        for (let i = 0; i < count; i++) {
            this.currentIdx = i;
            this.currentFaction = faction[i];
            this.currentType = type[i];
            this.currentX = posX[i];
            this.currentY = posY[i];
            this.accumulatedDamage = 0;
            checks = 0;

            // Primary collision detection via spatial hash query
            spatialHash.query(this.currentX, this.currentY, queryRadius, callback);

            // If we are in a very dense cell and haven't registered any damage yet,
            // perform a stricter intra-cell enemy check.
            if (this.accumulatedDamage === 0 && cellCount) {
                const cx = Math.floor(this.currentX / cellSize);
                const cy = Math.floor(this.currentY / cellSize);
                if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
                    const cellIndex = cx + cy * cols;
                    if (cellCount[cellIndex] > denseThreshold) {
                        let otherIdx = cellHead[cellIndex];
                        while (otherIdx !== -1) {
                            if (otherIdx !== this.currentIdx && faction[otherIdx] !== this.currentFaction) {
                                const dx = posX[otherIdx] - this.currentX;
                                const dy = posY[otherIdx] - this.currentY;
                                const dSq = dx * dx + dy * dy;

                                if (dSq < this.collisionDistSq) {
                                    const dmg = baseDamage * GameConfig.AGENT_TYPE_STATS[this.currentType].damageMult;
                                    this.accumulatedDamage += dmg;
                                    // We can break early once we know this agent should take damage
                                    break;
                                }
                            }
                            otherIdx = nextAgent[otherIdx];
                        }
                    }
                }
            }

            if (this.accumulatedDamage > 0) {
                health[i] -= this.accumulatedDamage;
                if (simulation && Math.random() < 0.3) {
                    simulation.addEvent(GameConfig.FX_EVENT_HIT, this.currentX, this.currentY, this.accumulatedDamage);
                }
            }
        }
    }
}