import { GameConfig } from '../../config/GameConfig.js';

export class Collision {
    // Tunable Parameters
    static PENETRATION_SHARE = 0.5;      // Fraction of penetration depth pushed (0.5 = split evenly, lower = less displacement)
    static SINGULARITY_NUDGE = 0.1;      // Jitter amount for exact overlaps
    static MAX_CHECKS = 20;               // Max collisions to resolve per agent
    static MAX_SCANS = 200;               // Max neighbors to scan
    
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
        const maxChecks = Collision.MAX_CHECKS;
        const maxScans = Collision.MAX_SCANS;
        const penetrationShare = Collision.PENETRATION_SHARE;
        const singularityNudge = Collision.SINGULARITY_NUDGE;
        
        let checks = 0;
        let scans = 0;

        // Callback for spatial hash query
        const callback = (otherIdx, limitSq) => {
            if (checks >= maxChecks) return true; // Stop searching if we've resolved enough
            
            scans++;
            if (scans >= maxScans) return true; // Stop searching if checking too many non-colliders

            if (otherIdx === this.currentIdx) return;
            
            // Re-calc exact distance because spatial hash is coarse
            const dx = posX[otherIdx] - this.currentX;
            const dy = posY[otherIdx] - this.currentY;
            const dSq = dx * dx + dy * dy;

            // Check collision
            if (dSq < minDstSq) {
                // We found a collision, so we count it towards resolutions
                checks++;

                if (dSq > 0) {
                    const dist = Math.sqrt(dSq);
                    
                    // Calculate penetration depth
                    const penetration = minDst - dist;
                    
                    // Normal vector
                    const nx = dx / dist;
                    const ny = dy / dist;

                    // Move 'current' agent away by penetration share (configurable split)
                    const move = penetration * penetrationShare;
                    
                    // Accumulate displacement
                    this.accumDX -= nx * move;
                    this.accumDY -= ny * move;
                } else {
                    // Exact overlap (Singularity): Apply random jitter
                    const angle = Math.random() * Math.PI * 2;
                    const nudge = singularityNudge;
                    this.accumDX += Math.cos(angle) * nudge;
                    this.accumDY += Math.sin(angle) * nudge;
                }
            }
        };

        for (let i = 0; i < count; i++) {
            this.currentIdx = i;
            this.currentX = posX[i];
            this.currentY = posY[i];
            this.accumDX = 0;
            this.accumDY = 0;
            checks = 0;
            scans = 0;

            // Query spatial hash for neighbors
            spatialHash.query(this.currentX, this.currentY, minDst, callback);

            // Apply displacement immediately (iterative solver)
            // This helps break symmetries in the same frame
            if (this.accumDX !== 0 || this.accumDY !== 0) {
                posX[i] += this.accumDX;
                posY[i] += this.accumDY;
            }
        }
    }
}