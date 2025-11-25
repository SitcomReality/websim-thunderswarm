import { GameConfig } from '../../config/GameConfig.js';

export class Interaction {
    // Tunable Parameters
    static FALLOFF_POWER = 1.0;  // Curve of force falloff (1.0 = linear, >1 = sharper drop-off, <1 = gentler)
    
    constructor() {
        this.radiusSq = GameConfig.INTERACTION_RADIUS * GameConfig.INTERACTION_RADIUS;
        this.radiusForce = GameConfig.INTERACTION_RADIUS;
    }

    apply(pool, input, spatialHash) {
        if (!input) return;

        const attract = input.isDown;
        const repel = input.isRightDown;

        if (!attract && !repel) return;

        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction;

        const mouseX = input.x;
        const mouseY = input.y;

        // Force Values
        const forceVal = attract ? GameConfig.MOUSE_ATTRACT_FORCE : -GameConfig.MOUSE_REPEL_FORCE;
        const falloffPower = Interaction.FALLOFF_POWER;
        
        const callback = (i, distSq) => {
            // Only player responds to mouse
            if (faction[i] !== GameConfig.FACTION_PLAYER) return;

            const dx = mouseX - posX[i];
            const dy = mouseY - posY[i];
            const realDistSq = dx * dx + dy * dy;

            if (realDistSq < this.radiusSq && realDistSq > 0) {
                // Customizable falloff curve
                const dist = Math.sqrt(realDistSq);
                const falloff = Math.pow(1.0 - (dist / this.radiusForce), falloffPower);
                const f = forceVal * falloff;

                accX[i] += (dx / dist) * f;
                accY[i] += (dy / dist) * f;
            }
        };

        if (spatialHash) {
            spatialHash.query(mouseX, mouseY, GameConfig.INTERACTION_RADIUS, callback);
        } else {
            const count = pool.count;
            for (let i = 0; i < count; i++) {
                callback(i);
            }
        }
    }
}