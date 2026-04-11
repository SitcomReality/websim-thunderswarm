import { GameConfig } from '../../config/GameConfig.js';

// Module-level constant — allocated once, never GC'd per enemy per frame
const NORMAL_OFFSETS = [
    [ 1, 0],
    [-1, 0],
    [ 0, 1],
    [ 0,-1]
];

export class EnemyAI {
    apply(pool, targetX, targetY, terrain) {
        const count   = pool.count;
        const posX    = pool.posX;
        const posY    = pool.posY;
        const accX    = pool.accX;
        const accY    = pool.accY;
        const faction = pool.faction;

        const enemyFaction = GameConfig.FACTION_ENEMY;
        const force        = GameConfig.ENEMY_SEEK_FORCE;

        const LOOK_AHEAD     = 40;
        const NORMAL_SAMPLE  = 10;

        for (let i = 0; i < count; i++) {
            if (faction[i] !== enemyFaction) continue;

            const dx     = targetX - posX[i];
            const dy     = targetY - posY[i];
            const distSq = dx * dx + dy * dy;

            if (distSq <= 0) continue;

            const dist = Math.sqrt(distSq);
            let dirX = dx / dist;
            let dirY = dy / dist;

            let steerX = dirX;
            let steerY = dirY;

            if (terrain) {
                const probeX = posX[i] + dirX * LOOK_AHEAD;
                const probeY = posY[i] + dirY * LOOK_AHEAD;

                if (terrain.isWall(probeX, probeY)) {
                    let nX = 0;
                    let nY = 0;

                    for (let k = 0; k < 4; k++) {
                        const ox = NORMAL_OFFSETS[k][0] * NORMAL_SAMPLE;
                        const oy = NORMAL_OFFSETS[k][1] * NORMAL_SAMPLE;
                        if (terrain.isWall(posX[i] + ox, posY[i] + oy)) {
                            nX -= ox;
                            nY -= oy;
                        }
                    }

                    const nLenSq = nX * nX + nY * nY;
                    if (nLenSq > 0.0001) {
                        const nLen = Math.sqrt(nLenSq);
                        nX /= nLen;
                        nY /= nLen;

                        const t1X = -nY, t1Y =  nX;
                        const t2X =  nY, t2Y = -nX;

                        const dot1 = t1X * dirX + t1Y * dirY;
                        const dot2 = t2X * dirX + t2Y * dirY;
                        if (dot1 >= dot2) {
                            steerX = t1X; steerY = t1Y;
                        } else {
                            steerX = t2X; steerY = t2Y;
                        }
                    }
                }
            }

            accX[i] += steerX * force;
            accY[i] += steerY * force;
        }
    }
}