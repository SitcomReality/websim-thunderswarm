import { GameConfig } from '../config/GameConfig.js';

export class SpatialHash {
    constructor(width, height, cellSize, capacity) {
        this.cellSize = cellSize;
        this.cols = Math.ceil(width / cellSize);
        this.rows = Math.ceil(height / cellSize);
        this.gridSize = this.cols * this.rows;

        // Linked list approach
        // cellHead stores the index of the first agent in the cell
        // nextAgent stores the index of the next agent in the chain for a given agent
        this.cellHead = new Int32Array(this.gridSize).fill(-1);
        this.nextAgent = new Int32Array(capacity).fill(-1);

        // Per-cell occupancy count for density control
        // this.cellCount = new Int32Array(this.gridSize).fill(0);
    }

    clear() {
        this.cellHead.fill(-1);
        // nextAgent doesn't strictly need clearing if we rebuild every frame from scratch,
        // but resetting it can be safer for debugging.
        // For pure speed, we might skip clearing nextAgent if we overwrite it reliably.
        // this.cellCount.fill(0);
    }

    add(agentIndex, x, y) {
        const cx = Math.floor(x / this.cellSize);
        const cy = Math.floor(y / this.cellSize);

        // Boundary checks
        if (cx < 0 || cx >= this.cols || cy < 0 || cy >= this.rows) return;

        const cellIndex = cx + cy * this.cols;
        
        // Point the current agent to whatever was at the head
        this.nextAgent[agentIndex] = this.cellHead[cellIndex];
        
        // Make the head point to the current agent
        this.cellHead[cellIndex] = agentIndex;

        // Track occupancy
        // this.cellCount[cellIndex]++;
    }

    // Query callback optimization:
    // Instead of returning an array, we execute a callback for every neighbor found.
    // This avoids allocation during the loop.
    query(x, y, radius, callback) {
        const cx = Math.floor(x / this.cellSize);
        const cy = Math.floor(y / this.cellSize);
        const searchDist = Math.ceil(radius / this.cellSize);

        const startX = Math.max(0, cx - searchDist);
        const endX = Math.min(this.cols - 1, cx + searchDist);
        const startY = Math.max(0, cy - searchDist);
        const endY = Math.min(this.rows - 1, cy + searchDist);

        const rSq = radius * radius;

        for (let gy = startY; gy <= endY; gy++) {
            for (let gx = startX; gx <= endX; gx++) {
                const cellIndex = gx + gy * this.cols;
                let agentIndex = this.cellHead[cellIndex];

                while (agentIndex !== -1) {
                    // Allow callback to return true to abort search (optimization)
                    if (callback(agentIndex, rSq)) return;
                    agentIndex = this.nextAgent[agentIndex];
                }
            }
        }
    }
}