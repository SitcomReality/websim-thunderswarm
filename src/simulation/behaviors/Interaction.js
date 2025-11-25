import { GameConfig } from '../../config/GameConfig.js';

export class Interaction {
    constructor() {
        this.radiusSq = GameConfig.INTERACTION_RADIUS * GameConfig.INTERACTION_RADIUS;
    }

    apply(pool, input) {
        if (!input) return;

        const attract = input.isDown;
        const repel = input.isRightDown;

        if (!attract && !repel) return;

        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction;

        const mouseX = input.x;
        const mouseY = input.y;

        // Force Values
        const forceVal = attract ? GameConfig.MOUSE_ATTRACT_FORCE : -GameConfig.MOUSE_REPEL_FORCE;

        for (let i = 0; i < count; i++) {
            // Only player responds to mouse
            if (faction[i] !== GameConfig.FACTION_PLAYER) continue;

            const dx = mouseX - posX[i];
            const dy = mouseY - posY[i];
            const distSq = dx * dx + dy * dy;

            if (distSq < this.radiusSq && distSq > 0) {
                const dist = Math.sqrt(distSq);

                // Normalised vector * force
                // We scale force by distance (stronger at center? or stronger at edge?)
                // Standard steering seek is uniform, but for "gravity" feel:
                // Let's make it stronger when closer, but clamped to avoid infinite kick.

                // Simple seek:
                // const f = forceVal;

                // Gravity-like falloff:
                // let f = forceVal / (dist * 0.1); 

                // Linear falloff (strongest at center, 0 at edge)
                const falloff = 1.0 - (dist / GameConfig.INTERACTION_RADIUS);
                const f = forceVal * falloff;

                accX[i] += (dx / dist) * f;
                accY[i] += (dy / dist) * f;
            }
        }
    }
}