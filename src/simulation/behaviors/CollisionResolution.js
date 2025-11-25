import { GameConfig } from '../../config/GameConfig.js';

export class CollisionResolution {
    constructor() {
        const diameter = GameConfig.AGENT_RADIUS * 2;
        this.collisionDist = diameter;
        this.collisionDistSq = diameter * diameter;
        // How strongly to push per frame (0–1); smaller = softer, more stable
        this.pushStrength = 0.5;
    }

    apply(pool, spatialHash) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;

        const radius = this.collisionDist;
        const radiusSq = this.collisionDistSq;
        const pushFactor = this.pushStrength;

        // Reused in query callback
        const callback = (otherIdx) => {
            if (otherIdx <= this.currentIdx) return; // avoid double work and self

            const dx = posX[otherIdx] - this.currentX;
            const dy = posY[otherIdx] - this.currentY;
            const distSq = dx * dx + dy * dy;

            if (distSq > 0 && distSq < radiusSq) {
                const dist = Math.sqrt(distSq);
                const overlap = radius - dist;
                if (overlap > 0) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const push = (overlap * 0.5) * pushFactor;

                    // Move both agents apart along the normal
                    posX[this.currentIdx] -= nx * push;
                    posY[this.currentIdx] -= ny * push;
                    posX[otherIdx]      += nx * push;
                    posY[otherIdx]      += ny * push;
                }
            }
        };

        for (let i = 0; i < count; i++) {
            this.currentIdx = i;
            this.currentX = posX[i];
            this.currentY = posY[i];

            spatialHash.query(this.currentX, this.currentY, radius, callback);
        }
    }
}