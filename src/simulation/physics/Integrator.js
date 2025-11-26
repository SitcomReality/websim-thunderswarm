import { GameConfig } from '../../config/GameConfig.js';

export class Integrator {
    static update(pool, dt, width, height, terrain) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const velX = pool.velX;
        const velY = pool.velY;
        const accX = pool.accX;
        const accY = pool.accY;
        const type = pool.type;
        
        const baseMaxSpeed = GameConfig.MAX_SPEED;
        const friction = GameConfig.FRICTION;

        for (let i = 0; i < count; i++) {
            // Anti-Stuck: If currently inside a wall, nudge toward nearest open space instead of toward map center
            if (terrain && terrain.isWall(posX[i], posY[i])) {
                let freed = false;
                const sampleRadius = 6;
                const samples = 12;

                for (let s = 0; s < samples; s++) {
                    const angle = (Math.PI * 2 * s) / samples;
                    const tx = posX[i] + Math.cos(angle) * sampleRadius;
                    const ty = posY[i] + Math.sin(angle) * sampleRadius;
                    if (!terrain.isWall(tx, ty)) {
                        // Move directly toward this nearby free point
                        posX[i] = tx;
                        posY[i] = ty;
                        velX[i] *= 0.1;
                        velY[i] *= 0.1;
                        freed = true;
                        break;
                    }
                }

                if (!freed) {
                    // Fallback: gently nudge toward map center if no local free space found
                    const centerX = width * 0.5;
                    const centerY = height * 0.5;
                    const dx = centerX - posX[i];
                    const dy = centerY - posY[i];
                    const dist = Math.sqrt(dx * dx + dy * dy) || 1.0;
                    
                    const nudge = 1.0; 
                    posX[i] += (dx / dist) * nudge;
                    posY[i] += (dy / dist) * nudge;
                    
                    velX[i] *= 0.1;
                    velY[i] *= 0.1;
                }

                // Skip normal integration for this particle this frame
                continue;
            }

            // Apply acceleration to velocity
            velX[i] += accX[i] * dt;
            velY[i] += accY[i] * dt;

            // Apply Friction / Damping
            velX[i] *= friction;
            velY[i] *= friction;

            // Speed limit with type modifier
            const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
            const maxSpeed = baseMaxSpeed * typeStat.speedMult;
            const speedSq = velX[i] * velX[i] + velY[i] * velY[i];
            if (speedSq > maxSpeed * maxSpeed) {
                const scale = maxSpeed / Math.sqrt(speedSq);
                velX[i] *= scale;
                velY[i] *= scale;
            }

            // Calculate next position
            let startX = posX[i];
            let startY = posY[i];
            let nextX = startX + velX[i] * dt;
            let nextY = startY + velY[i] * dt;

            // Reset acceleration
            accX[i] = 0;
            accY[i] = 0;

            // Terrain Collision (Walls) with segment clamping to prevent corner tunneling
            if (terrain) {
                if (terrain.isWall(nextX, nextY)) {
                    // Binary search along the movement segment to find last non-wall point
                    let tMin = 0.0;
                    let tMax = 1.0;
                    let safeX = startX;
                    let safeY = startY;

                    // Limit iterations to keep this cheap
                    for (let iter = 0; iter < 6; iter++) {
                        const tMid = (tMin + tMax) * 0.5;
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

                    // Damp velocity when hitting a wall
                    velX[i] *= 0.4;
                    velY[i] *= 0.4;
                }

                // If we somehow still ended up inside a wall (e.g. teleported by another system),
                // snap back to previous safe position.
                if (terrain.isWall(nextX, nextY)) {
                    nextX = startX;
                    nextY = startY;
                    velX[i] *= 0.2;
                    velY[i] *= 0.2;
                }
            }

            // Screen Bounds (Backup, though Terrain should handle edges)
            if (nextX < 0) { nextX = 0; velX[i] *= -1; }
            if (nextX > width) { nextX = width; velX[i] *= -1; }
            if (nextY < 0) { nextY = 0; velY[i] *= -1; }
            if (nextY > height) { nextY = height; velY[i] *= -1; }
            
            posX[i] = nextX;
            posY[i] = nextY;
        }
    }
}

