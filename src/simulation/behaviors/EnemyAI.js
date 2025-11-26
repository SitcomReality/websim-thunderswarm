import { GameConfig } from '../../config/GameConfig.js';

export class EnemyAI {
    apply(pool, targetX, targetY, terrain) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction;

        const enemyFaction = GameConfig.FACTION_ENEMY;
        const force = GameConfig.ENEMY_SEEK_FORCE;

        // Tunable local pathing parameters
        const LOOK_AHEAD = 40;      // How far ahead to probe for walls
        const NORMAL_SAMPLE = 10;   // Offset distance when estimating wall normal

        for (let i = 0; i < count; i++) {
            if (faction[i] !== enemyFaction) continue;

            const dx = targetX - posX[i];
            const dy = targetY - posY[i];
            const distSq = dx * dx + dy * dy;

            if (distSq <= 0) continue;

            const dist = Math.sqrt(distSq);
            let dirX = dx / dist;
            let dirY = dy / dist;

            let steerX = dirX;
            let steerY = dirY;

            // Simple wall-aware steering: if the direct path ahead hits a wall, slide along it
            if (terrain) {
                const probeX = posX[i] + dirX * LOOK_AHEAD;
                const probeY = posY[i] + dirY * LOOK_AHEAD;

                if (terrain.isWall(probeX, probeY)) {
                    // Estimate wall normal by sampling around the agent
                    let nX = 0;
                    let nY = 0;
                    const offsets = [
                        [ NORMAL_SAMPLE, 0],
                        [-NORMAL_SAMPLE, 0],
                        [0,  NORMAL_SAMPLE],
                        [0, -NORMAL_SAMPLE]
                    ];

                    for (let k = 0; k < offsets.length; k++) {
                        const ox = posX[i] + offsets[k][0];
                        const oy = posY[i] + offsets[k][1];
                        if (terrain.isWall(ox, oy)) {
                            // Wall in this direction, so normal points opposite
                            nX -= offsets[k][0];
                            nY -= offsets[k][1];
                        }
                    }

                    const nLenSq = nX * nX + nY * nY;
                    if (nLenSq > 0.0001) {
                        const nLen = Math.sqrt(nLenSq);
                        nX /= nLen;
                        nY /= nLen;

                        // Tangent is perpendicular to normal
                        const t1X = -nY;
                        const t1Y =  nX;
                        const t2X =  nY;
                        const t2Y = -nX;

                        // Choose tangent that best aligns with desired direction
                        const dot1 = t1X * dirX + t1Y * dirY;
                        const dot2 = t2X * dirX + t2Y * dirY;
                        if (dot1 >= dot2) {
                            steerX = t1X;
                            steerY = t1Y;
                        } else {
                            steerX = t2X;
                            steerY = t2Y;
                        }
                    }
                }
            }

            accX[i] += steerX * force;
            accY[i] += steerY * force;
        }
    }
}