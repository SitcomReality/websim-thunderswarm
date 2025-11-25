import { GameConfig } from '../../config/GameConfig.js';

export class EnemyAI {
    apply(pool, targetX, targetY) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction;

        const enemyFaction = GameConfig.FACTION_ENEMY;
        const force = GameConfig.ENEMY_SEEK_FORCE;

        for (let i = 0; i < count; i++) {
            if (faction[i] !== enemyFaction) continue;

            const dx = targetX - posX[i];
            const dy = targetY - posY[i];
            const distSq = dx * dx + dy * dy;

            if (distSq > 0) {
                const dist = Math.sqrt(distSq);

                // Seek target (Player Centroid)
                // Normalize and apply force
                accX[i] += (dx / dist) * force;
                accY[i] += (dy / dist) * force;
            }
        }
    }
}