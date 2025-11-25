import { GameConfig } from '../../config/GameConfig.js';

export class Density {
    apply(pool, spatialHash) {
        const cellCount = spatialHash.cellCount;
        const cellHead = spatialHash.cellHead;
        const nextAgent = spatialHash.nextAgent;
        const cols = spatialHash.cols;
        const rows = spatialHash.rows;

        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;

        const maxPerCell = GameConfig.MAX_AGENTS_PER_CELL;
        const pushForce = GameConfig.DENSITY_PUSH_FORCE;
        
        // Gradient strength: Controls how strongly agents flow from high to low density areas
        // A value around 20-30 provides enough pressure to prevent agents from stacking
        // without causing violent explosions.
        const gradCoeff = 30.0; 

        // Iterate over the grid
        for (let cy = 0; cy < rows; cy++) {
            for (let cx = 0; cx < cols; cx++) {
                const i = cx + cy * cols;
                
                // Skip empty cells
                if (cellHead[i] === -1) continue;

                const count = cellCount[i];

                // 1. Calculate Density Gradient (High -> Low Pressure)
                // We check cardinal neighbors to determine the "slope" of density.
                // This creates a continuous pressure field approximation that directs agents
                // away from dense neighbors, preventing them from getting stuck on grid lines.
                const left = (cx > 0) ? cellCount[i - 1] : 0;
                const right = (cx < cols - 1) ? cellCount[i + 1] : 0;
                const up = (cy > 0) ? cellCount[i - cols] : 0;
                const down = (cy < rows - 1) ? cellCount[i + cols] : 0;

                // Gradient vector points from Low to High density
                // We want force in opposite direction (High to Low)
                const gradX = right - left;
                const gradY = down - up;

                const fx_grad = -gradX * gradCoeff;
                const fy_grad = -gradY * gradCoeff;

                // 2. Calculate Local Expansion (Explode from Cell Centroid)
                // This handles local maxima where gradient is zero (flat peak)
                let centerX = 0;
                let centerY = 0;
                let applyExpansion = false;
                let expansionStrength = 0;

                if (count > maxPerCell) {
                    applyExpansion = true;
                    let agentIndex = cellHead[i];
                    while (agentIndex !== -1) {
                        centerX += posX[agentIndex];
                        centerY += posY[agentIndex];
                        agentIndex = nextAgent[agentIndex];
                    }
                    centerX /= count;
                    centerY /= count;
                    
                    // Force scales with overcrowding
                    const overload = count - maxPerCell;
                    expansionStrength = Math.min(overload * 20.0, pushForce);
                }

                // Apply accumulated forces to all agents in this cell
                let agentIndex = cellHead[i];
                while (agentIndex !== -1) {
                    // Apply Gradient Force
                    accX[agentIndex] += fx_grad;
                    accY[agentIndex] += fy_grad;

                    // Apply Expansion Force
                    if (applyExpansion) {
                        const dx = posX[agentIndex] - centerX;
                        const dy = posY[agentIndex] - centerY;
                        const distSq = dx * dx + dy * dy;

                        if (distSq > 0.001) {
                            const dist = Math.sqrt(distSq);
                            accX[agentIndex] += (dx / dist) * expansionStrength;
                            accY[agentIndex] += (dy / dist) * expansionStrength;
                        } else {
                            // Jitter to break singularities
                            const angle = Math.random() * Math.PI * 2;
                            accX[agentIndex] += Math.cos(angle) * expansionStrength;
                            accY[agentIndex] += Math.sin(angle) * expansionStrength;
                        }
                    }

                    agentIndex = nextAgent[agentIndex];
                }
            }
        }
    }
}