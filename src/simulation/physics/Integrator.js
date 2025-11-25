import { GameConfig } from '../../config/GameConfig.js';

export class Integrator {
    static update(pool, dt, width, height) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const velX = pool.velX;
        const velY = pool.velY;
        const accX = pool.accX;
        const accY = pool.accY;
        
        const maxSpeed = GameConfig.MAX_SPEED;
        const friction = GameConfig.FRICTION;

        for (let i = 0; i < count; i++) {
            // Apply acceleration to velocity
            velX[i] += accX[i] * dt;
            velY[i] += accY[i] * dt;

            // Apply Friction / Damping
            velX[i] *= friction;
            velY[i] *= friction;

            // Speed limit
            const speedSq = velX[i] * velX[i] + velY[i] * velY[i];
            if (speedSq > maxSpeed * maxSpeed) {
                const scale = maxSpeed / Math.sqrt(speedSq);
                velX[i] *= scale;
                velY[i] *= scale;
            }

            // Apply velocity to position
            posX[i] += velX[i] * dt;
            posY[i] += velY[i] * dt;

            // Reset acceleration
            accX[i] = 0;
            accY[i] = 0;

            // Simple bounce bounds
            if (posX[i] < 0) { posX[i] = 0; velX[i] *= -1; }
            if (posX[i] > width) { posX[i] = width; velX[i] *= -1; }
            if (posY[i] < 0) { posY[i] = 0; velY[i] *= -1; }
            if (posY[i] > height) { posY[i] = height; velY[i] *= -1; }
        }
    }
}

