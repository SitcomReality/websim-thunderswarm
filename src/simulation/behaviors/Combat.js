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

            spatialHash.query(this.currentX, this.currentY, queryRadius, callback);

            if (this.accumulatedDamage > 0) {
                health[i] -= this.accumulatedDamage;
                if (simulation && Math.random() < 0.3) {
                    simulation.addEvent(GameConfig.FX_EVENT_HIT, this.currentX, this.currentY, this.accumulatedDamage);
                }
            }
        }
    }
}