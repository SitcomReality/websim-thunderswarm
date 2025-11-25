import { GameConfig } from '../../config/GameConfig.js';

export class Collision {
    constructor() {
        this.radius = GameConfig.AGENT_RADIUS;
        // Collision distance is diameter (radius + radius)
        this.diameter = this.radius * 2;
        this.diameterSq = this.diameter * this.diameter;
    }

    apply(pool, spatialHash) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        
        const minDst = this.diameter;
        const minDstSq = this.diameterSq;
        const maxChecks = GameConfig.MAX_COLLISION_CHECKS || 10;
        
        let checks = 0;

        // Callback for spatial hash query
        const callback = (otherIdx, distSq) => {
            if (checks >= maxChecks) return true; // Stop searching if we've checked enough neighbors
            checks++;
            
            if (otherIdx === this.currentIdx) return;
            
            // Re-calc exact distance because spatial hash is coarse
            const dx = posX[otherIdx] - this.currentX;
            const dy = posY[otherIdx] - this.currentY;
            const dSq = dx * dx + dy * dy;

            if (dSq > 0 && dSq < minDstSq) {
                const dist = Math.sqrt(dSq);
                
                // Calculate penetration depth
                const penetration = minDst - dist;
                
                // Normal vector
                const nx = dx / dist;
                const ny = dy / dist;

                // Move 'current' agent away by half penetration (sharing the displacement)
                const move = penetration * 0.5;
                
                // Accumulate displacement
                this.accumDX -= nx * move;
                this.accumDY -= ny * move;
            }
        };

        for (let i = 0; i < count; i++) {
            this.currentIdx = i;
            this.currentX = posX[i];
            this.currentY = posY[i];
            this.accumDX = 0;
            this.accumDY = 0;
            checks = 0;

            // Query spatial hash for neighbors
            spatialHash.query(this.currentX, this.currentY, minDst, callback);

            // Apply displacement immediately (iterative solver)
            // This helps break symmetries in the same frame
            posX[i] += this.accumDX;
            posY[i] += this.accumDY;
        }
    }
}