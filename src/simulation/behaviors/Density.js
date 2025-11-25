import { GameConfig } from '../../config/GameConfig.js';

export class Density {
    apply(pool, spatialHash) {
        const cellCount = spatialHash.cellCount;
        const cellHead = spatialHash.cellHead;
        const nextAgent = spatialHash.nextAgent;
        const cols = spatialHash.cols;
        const rows = spatialHash.rows;
        const cellSize = spatialHash.cellSize;

        const posX = pool.posX;
        const posY = pool.posY;
        const accX = pool.accX;
        const accY = pool.accY;

        const maxPerCell = GameConfig.MAX_AGENTS_PER_CELL;
        const baseForce = GameConfig.DENSITY_PUSH_FORCE;

        const halfCell = cellSize * 0.5;

        // Iterate over all cells and resolve overcrowding
        for (let cy = 0; cy < rows; cy++) {
            for (let cx = 0; cx < cols; cx++) {
                const cellIndex = cx + cy * cols;
                const count = cellCount[cellIndex];
                if (count <= maxPerCell || count === 0) continue;

                // Overcrowded cell: push agents outward from cell center
                const centerX = cx * cellSize + halfCell;
                const centerY = cy * cellSize + halfCell;

                // Strength scales with how overcrowded the cell is
                const overload = (count - maxPerCell) / maxPerCell;
                const force = baseForce * Math.min(overload, 2.0); // Clamp so it doesn't explode

                let agentIndex = cellHead[cellIndex];
                while (agentIndex !== -1) {
                    const dx = posX[agentIndex] - centerX;
                    const dy = posY[agentIndex] - centerY;
                    let dist = Math.sqrt(dx * dx + dy * dy);

                    // If an agent is exactly at center, give it a random direction
                    if (dist === 0) {
                        const angle = Math.random() * Math.PI * 2;
                        accX[agentIndex] += Math.cos(angle) * force;
                        accY[agentIndex] += Math.sin(angle) * force;
                    } else {
                        const fx = (dx / dist) * force;
                        const fy = (dy / dist) * force;
                        accX[agentIndex] += fx;
                        accY[agentIndex] += fy;
                    }

                    agentIndex = nextAgent[agentIndex];
                }
            }
        }
    }
}