import { GameConfig } from '../../config/GameConfig.js';

export class Interaction {
    constructor() {
        this.radiusSq = GameConfig.INTERACTION_RADIUS * GameConfig.INTERACTION_RADIUS;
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

        // Optimized: Use SpatialHash to only affect agents near mouse
        // Note: This relies on Simulation passing spatialHash
        
        const callback = (i, distSq) => {
            // Only player responds to mouse
            if (faction[i] !== GameConfig.FACTION_PLAYER) return;

            // SpatialHash is coarse, so we double check actual radius
            // distSq passed from SpatialHash is just a placeholder or cell-check, 
            // we calculate real distance relative to mouse
            
            const dx = mouseX - posX[i];
            const dy = mouseY - posY[i];
            const realDistSq = dx * dx + dy * dy;

            if (realDistSq < this.radiusSq && realDistSq > 0) {
                // Linear falloff (strongest at center, 0 at edge)
                const dist = Math.sqrt(realDistSq);
                const falloff = 1.0 - (dist / GameConfig.INTERACTION_RADIUS);
                const f = forceVal * falloff;

                accX[i] += (dx / dist) * f;
                accY[i] += (dy / dist) * f;
            }
        };

        if (spatialHash) {
            spatialHash.query(mouseX, mouseY, GameConfig.INTERACTION_RADIUS, callback);
        } else {
            // Fallback for linear scan if no spatial hash provided
            const count = pool.count;
            for (let i = 0; i < count; i++) {
                callback(i);
            }
        }
    }
}