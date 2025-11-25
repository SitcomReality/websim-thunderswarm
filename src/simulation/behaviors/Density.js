import { GameConfig } from '../../config/GameConfig.js';

export class Density {
    apply(pool, spatialHash) {
        const cellCount = spatialHash.cellCount;
        const cellHead = spatialHash.cellHead;
        const nextAgent = spatialHash.nextAgent;

        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;

        const maxPerCell = GameConfig.MAX_AGENTS_PER_CELL;
        const baseForce = GameConfig.DENSITY_PUSH_FORCE;
        
        // Iterate linear memory for better performance
        const len = cellCount.length;

        for (let i = 0; i < len; i++) {
            const count = cellCount[i];
            if (count <= maxPerCell) continue;

            // 1. Calculate Centroid of agents in this cell
            // By pushing away from the actual center of mass rather than the grid cell center,
            // we avoid artificial grid lines appearing in dense clusters.
            let avgX = 0;
            let avgY = 0;
            let agentIndex = cellHead[i];
            
            while (agentIndex !== -1) {
                avgX += posX[agentIndex];
                avgY += posY[agentIndex];
                agentIndex = nextAgent[agentIndex];
            }
            
            avgX /= count;
            avgY /= count;

            // 2. Apply Push Force
            const overload = (count - maxPerCell) / maxPerCell;
            const force = baseForce * Math.min(overload, 2.0); 

            agentIndex = cellHead[i];
            while (agentIndex !== -1) {
                const dx = posX[agentIndex] - avgX;
                const dy = posY[agentIndex] - avgY;
                const distSq = dx * dx + dy * dy;

                if (distSq > 0.0001) {
                    const dist = Math.sqrt(distSq);
                    const fx = (dx / dist) * force;
                    const fy = (dy / dist) * force;
                    accX[agentIndex] += fx;
                    accY[agentIndex] += fy;
                } else {
                    const angle = Math.random() * Math.PI * 2;
                    accX[agentIndex] += Math.cos(angle) * force;
                    accY[agentIndex] += Math.sin(angle) * force;
                }

                agentIndex = nextAgent[agentIndex];
            }
        }
    }
}