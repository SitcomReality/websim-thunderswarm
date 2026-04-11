import { GameConfig } from '../../config/GameConfig.js';

// Module-level constants — allocated once, never GC'd
const WALL_PROBE_OFFSETS = [
    [ 1, 0],
    [-1, 0],
    [ 0, 1],
    [ 0,-1]
];

const STUCK_ANGLES = new Float32Array(12);
const STUCK_SAMPLES = 12;
for (let s = 0; s < STUCK_SAMPLES; s++) {
    STUCK_ANGLES[s] = (Math.PI * 2 * s) / STUCK_SAMPLES;
}

export class Integrator {
    static update(pool, dt, width, height, terrain) {
        const count  = pool.count;
        const posX   = pool.posX;
        const posY   = pool.posY;
        const velX   = pool.velX;
        const velY   = pool.velY;
        const accX   = pool.accX;
        const accY   = pool.accY;
        const type   = pool.type;
        const faction = pool.faction;
        
        const baseMaxSpeed = GameConfig.MAX_SPEED;
        const friction     = GameConfig.FRICTION;

        const WALL_PROBE_DIST    = GameConfig.TERRAIN_CELL_SIZE * 0.6;
        const WALL_REPEL_STRENGTH = 900;
        const ENEMY_REPEL_MULT   = 1.5;
        const PLAYER_REPEL_MULT  = 1.0;

        // Scale probe offsets by WALL_PROBE_DIST (avoids per-agent multiplication)
        const px0 =  WALL_PROBE_DIST; const py0 = 0;
        const px1 = -WALL_PROBE_DIST; const py1 = 0;
        const px2 = 0;               const py2 =  WALL_PROBE_DIST;
        const px3 = 0;               const py3 = -WALL_PROBE_DIST;

        const sampleRadius = 6;

        for (let i = 0; i < count; i++) {
            // Anti-Stuck: if currently inside a wall, nudge toward nearest open space
            if (terrain && terrain.isWall(posX[i], posY[i])) {
                let freed = false;

                for (let s = 0; s < STUCK_SAMPLES; s++) {
                    const angle = STUCK_ANGLES[s];
                    const tx = posX[i] + Math.cos(angle) * sampleRadius;
                    const ty = posY[i] + Math.sin(angle) * sampleRadius;
                    if (!terrain.isWall(tx, ty)) {
                        posX[i] = tx;
                        posY[i] = ty;
                        velX[i] *= 0.1;
                        velY[i] *= 0.1;
                        freed = true;
                        break;
                    }
                }

                if (!freed) {
                    const centerX = width  * 0.5;
                    const centerY = height * 0.5;
                    const dx   = centerX - posX[i];
                    const dy   = centerY - posY[i];
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1.0;
                    posX[i] += (dx / dist);
                    posY[i] += (dy / dist);
                    velX[i] *= 0.1;
                    velY[i] *= 0.1;
                }

                continue;
            }

            // Wall-proximity repulsion
            if (terrain) {
                let repelX = 0;
                let repelY = 0;
                const ax = posX[i], ay = posY[i];

                if (terrain.isWall(ax + px0, ay + py0)) { repelX -= px0; repelY -= py0; }
                if (terrain.isWall(ax + px1, ay + py1)) { repelX -= px1; repelY -= py1; }
                if (terrain.isWall(ax + px2, ay + py2)) { repelX -= px2; repelY -= py2; }
                if (terrain.isWall(ax + px3, ay + py3)) { repelX -= px3; repelY -= py3; }

                const repelLenSq = repelX * repelX + repelY * repelY;
                if (repelLenSq > 0.0001) {
                    const repelLen  = Math.sqrt(repelLenSq);
                    const factionMult = (faction[i] === GameConfig.FACTION_ENEMY) ? ENEMY_REPEL_MULT : PLAYER_REPEL_MULT;
                    const impulse   = WALL_REPEL_STRENGTH * factionMult * dt;
                    velX[i] += (repelX / repelLen) * impulse;
                    velY[i] += (repelY / repelLen) * impulse;
                }
            }

            // Integrate velocity
            velX[i] += accX[i] * dt;
            velY[i] += accY[i] * dt;

            // Friction
            velX[i] *= friction;
            velY[i] *= friction;

            // Speed cap
            const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
            const maxSpeed = baseMaxSpeed * typeStat.speedMult;
            const speedSq  = velX[i] * velX[i] + velY[i] * velY[i];
            if (speedSq > maxSpeed * maxSpeed) {
                const scale = maxSpeed / Math.sqrt(speedSq);
                velX[i] *= scale;
                velY[i] *= scale;
            }

            let startX = posX[i];
            let startY = posY[i];
            let nextX  = startX + velX[i] * dt;
            let nextY  = startY + velY[i] * dt;

            accX[i] = 0;
            accY[i] = 0;

            // Terrain collision with binary-search segment clamping
            if (terrain) {
                if (terrain.isWall(nextX, nextY)) {
                    let tMin = 0.0, tMax = 1.0;
                    let safeX = startX, safeY = startY;

                    for (let iter = 0; iter < 6; iter++) {
                        const tMid  = (tMin + tMax) * 0.5;
                        const testX = startX + (nextX - startX) * tMid;
                        const testY = startY + (nextY - startY) * tMid;
                        if (terrain.isWall(testX, testY)) {
                            tMax = tMid;
                        } else {
                            tMin = tMid;
                            safeX = testX;
                            safeY = testY;
                        }
                    }

                    nextX = safeX;
                    nextY = safeY;
                    velX[i] *= 0.4;
                    velY[i] *= 0.4;
                }

                if (terrain.isWall(nextX, nextY)) {
                    nextX = startX;
                    nextY = startY;
                    velX[i] *= 0.2;
                    velY[i] *= 0.2;
                }
            }

            // Screen bounds
            if (nextX < 0)      { nextX = 0;      velX[i] *= -1; }
            if (nextX > width)  { nextX = width;  velX[i] *= -1; }
            if (nextY < 0)      { nextY = 0;      velY[i] *= -1; }
            if (nextY > height) { nextY = height; velY[i] *= -1; }

            posX[i] = nextX;
            posY[i] = nextY;
        }
    }
}
