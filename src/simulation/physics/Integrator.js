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
            // Anti-Stuck: Check if currently inside a wall
            if (terrain && terrain.isWall(posX[i], posY[i])) {
                // Apply a gentle force towards the map center to guide them out
                const centerX = width * 0.5;
                const centerY = height * 0.5;
                const dx = centerX - posX[i];
                const dy = centerY - posY[i];
                const dist = Math.sqrt(dx * dx + dy * dy) || 1.0;
                
                // Nudge position directly
                const nudge = 1.0; 
                posX[i] += (dx / dist) * nudge;
                posY[i] += (dy / dist) * nudge;
                
                // Dampen velocity to prevent erratic bouncing while stuck
                velX[i] *= 0.1;
                velY[i] *= 0.1;
                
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
            let nextX = posX[i] + velX[i] * dt;
            let nextY = posY[i] + velY[i] * dt;

            // Reset acceleration
            accX[i] = 0;
            accY[i] = 0;

            // Terrain Collision (Walls)
            if (terrain && terrain.isWall(nextX, nextY)) {
                // Simple bounce: Check X and Y independently to determine normal roughly
                const isWallX = terrain.isWall(nextX, posY[i]);
                const isWallY = terrain.isWall(posX[i], nextY);
                
                if (isWallX) {
                    velX[i] *= -0.8; // Bounce with energy loss
                    nextX = posX[i]; // Stay at previous valid X
                }
                if (isWallY) {
                    velY[i] *= -0.8;
                    nextY = posY[i];
                }
                
                // If checking independent axes didn't trigger (e.g. diagonal corner case), bounce both
                if (!isWallX && !isWallY) {
                    velX[i] *= -0.8;
                    velY[i] *= -0.8;
                    nextX = posX[i];
                    nextY = posY[i];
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

