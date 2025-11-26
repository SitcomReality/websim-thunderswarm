import { GameConfig } from '../../config/GameConfig.js';

export class Density {
    // Tunable Parameters
    static GRADIENT_COEFFICIENT = 1.5;     // Strength of density gradient flow (higher = stronger pressure to spread)
    static EXPANSION_STRENGTH_MULT = 4;  // Multiplier for expansion force when overcrowded
    static EXPANSION_CAP = 300;          // Maximum expansion force magnitude
    static JITTER_STRENGTH = 1.2;           // Nudge amount for singularity breaking
    
    apply(pool, spatialHash) {
        const cellHead = spatialHash.cellHead;
        const nextAgent = spatialHash.nextAgent;
        const cols = spatialHash.cols;
        const rows = spatialHash.rows;
        const gridSize = cols * rows;

        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction; 

        const playerFaction = GameConfig.FACTION_PLAYER;
        const enemyFaction = GameConfig.FACTION_ENEMY;
        
        const maxPerCell = GameConfig.MAX_AGENTS_PER_CELL;
        const pushForce = GameConfig.DENSITY_PUSH_FORCE;
        const gradCoeff = Density.GRADIENT_COEFFICIENT;
        const expansionMult = Density.EXPANSION_STRENGTH_MULT;
        const expansionCap = Density.EXPANSION_CAP;
        const jitterStrength = Density.JITTER_STRENGTH;

        // Step 1: Calculate Faction Density and Centroids per cell
        // We calculate counts and spatial sums in the first pass
        const playerCounts = new Int32Array(gridSize).fill(0);
        const enemyCounts = new Int32Array(gridSize).fill(0);
        
        const playerSumX = new Float32Array(gridSize).fill(0);
        const playerSumY = new Float32Array(gridSize).fill(0);
        const enemySumX = new Float32Array(gridSize).fill(0);
        const enemySumY = new Float32Array(gridSize).fill(0);


        for (let i = 0; i < gridSize; i++) {
            let agentIndex = cellHead[i];
            while (agentIndex !== -1) {
                const f = faction[agentIndex];
                if (f === playerFaction) {
                    playerCounts[i]++;
                    playerSumX[i] += posX[agentIndex];
                    playerSumY[i] += posY[agentIndex];
                } else if (f === enemyFaction) {
                    enemyCounts[i]++;
                    enemySumX[i] += posX[agentIndex];
                    enemySumY[i] += posY[agentIndex];
                }
                agentIndex = nextAgent[agentIndex];
            }
        }


        // Step 2: Apply Faction-specific Density Forces
        
        // Helper function defined outside the loop for reusability
        const applyFactionDensity = (cellIndex, cx, cy, currentFaction, counts, sumX, sumY) => {
            const count = counts[cellIndex];
            if (count === 0) return;

            // 1. Calculate Density Gradient 
            const left = (cx > 0) ? counts[cellIndex - 1] : 0;
            const right = (cx < cols - 1) ? counts[cellIndex + 1] : 0;
            const up = (cy > 0) ? counts[cellIndex - cols] : 0;
            const down = (cy < rows - 1) ? counts[cellIndex + cols] : 0;

            // If this cell and all immediate neighbors are comfortably under the cap,
            // skip density forces entirely to avoid grid-shaped structuring in sparse areas.
            if (
                count <= maxPerCell &&
                left <= maxPerCell &&
                right <= maxPerCell &&
                up <= maxPerCell &&
                down <= maxPerCell
            ) {
                return;
            }

            // Gradient force points away from high density
            const gradX = right - left;
            const gradY = down - up;

            const fx_grad = -gradX * gradCoeff;
            const fy_grad = -gradY * gradCoeff;

            // 2. Calculate Local Expansion
            let applyExpansion = false;
            let expansionStrength = 0;
            let centerX = 0;
            let centerY = 0;

            if (count > maxPerCell) {
                applyExpansion = true;
                centerX = sumX[cellIndex] / count;
                centerY = sumY[cellIndex] / count;
                
                // Force scales with overcrowding
                const overload = count - maxPerCell;
                expansionStrength = Math.min(overload * expansionMult, expansionCap);
            }

            // Apply forces to all agents of this faction in this cell
            let agentIndex = cellHead[cellIndex];
            while (agentIndex !== -1) {
                if (faction[agentIndex] === currentFaction) {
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
                            accX[agentIndex] += Math.cos(angle) * expansionStrength * jitterStrength;
                            accY[agentIndex] += Math.sin(angle) * expansionStrength * jitterStrength;
                        }
                    }
                }
                agentIndex = nextAgent[agentIndex];
            }
        };


        // Iterate over the grid to apply forces
        for (let cy = 0; cy < rows; cy++) {
            for (let cx = 0; cx < cols; cx++) {
                const i = cx + cy * cols;
                
                // Optimization: skip if cell is totally empty
                if (cellHead[i] === -1) continue;
                
                applyFactionDensity(i, cx, cy, playerFaction, playerCounts, playerSumX, playerSumY);
                applyFactionDensity(i, cx, cy, enemyFaction, enemyCounts, enemySumX, enemySumY);
            }
        }
    }
}