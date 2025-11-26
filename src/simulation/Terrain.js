import { createNoise2D } from 'https://esm.sh/simplex-noise@4.0.1';
import { GameConfig } from '../config/GameConfig.js';

export class Terrain {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.cellSize = GameConfig.TERRAIN_CELL_SIZE;
        this.cols = Math.ceil(width / this.cellSize);
        this.rows = Math.ceil(height / this.cellSize);
        this.grid = new Uint8Array(this.cols * this.rows); // 1 = Wall, 0 = Empty
    }

    generate(seed) {
        // Use default Math.random for now to ensure valid noise distribution
        // (passing a constant function to createNoise2D can result in poor permutations)
        const noise2D = createNoise2D(); 

        // Settings for "Cavities and Caverns"
        // Lower scale = larger caves
        const scale = 0.003; 

        // Reset grid
        this.grid.fill(0);

        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                // World coords
                const wx = x * this.cellSize;
                const wy = y * this.cellSize;

                // 1. Force walls at edges (Border)
                if (x <= 1 || x >= this.cols - 2 || y <= 1 || y >= this.rows - 2) {
                    this.grid[y * this.cols + x] = 1;
                    continue;
                }

                // 2. Noise generation
                // Primary low frequency for big caves
                let val = noise2D(wx * scale, wy * scale);
                // Secondary higher frequency for roughness
                val += 0.5 * noise2D(wx * scale * 2.5, wy * scale * 2.5);

                // Threshold: > 0.4 becomes wall
                // Adjusting this controls open-ness. 
                // Higher threshold = more open space, fewer walls.
                if (val > 0.4) {
                    this.grid[y * this.cols + x] = 1;
                }
            }
        }

        // 3. Smooth / Despeckle (Remove single isolated walls and holes)
        for (let y = 1; y < this.rows - 1; y++) {
            for (let x = 1; x < this.cols - 1; x++) {
                const idx = y * this.cols + x;
                const isWall = this.grid[idx] === 1;
                
                // Count cardinal neighbors (up, down, left, right)
                let cardinalWalls = 0;
                if (this.grid[idx - 1] === 1) cardinalWalls++; // Left
                if (this.grid[idx + 1] === 1) cardinalWalls++; // Right
                if (this.grid[idx - this.cols] === 1) cardinalWalls++; // Up
                if (this.grid[idx + this.cols] === 1) cardinalWalls++; // Down
                
                if (isWall && cardinalWalls === 0) {
                    this.grid[idx] = 0; // Remove isolated wall
                } else if (!isWall && cardinalWalls === 4) {
                    this.grid[idx] = 1; // Fill isolated hole
                }
            }
        }

        // 4. Clear Spawn Zones
        // Player Left: Center-ish Left
        this.clearZone(this.width * 0.15, this.height * 0.5, 300);

        // Enemy Right: Center-ish Right
        this.clearZone(this.width * 0.85, this.height * 0.5, 300);

        // 5. Enforce minimum 2-cell thickness: Every wall must have at least one
        // neighbor on each axis (vertical AND horizontal)
        let changed = true;
        let iterations = 0;
        const maxIterations = 10;

        while (changed && iterations < maxIterations) {
            changed = false;
            iterations++;

            for (let y = 1; y < this.rows - 1; y++) {
                for (let x = 1; x < this.cols - 1; x++) {
                    const idx = y * this.cols + x;
                    if (this.grid[idx] === 1) { // It's a wall
                        // Check for vertical neighbors (up or down)
                        const hasVerticalNeighbor = 
                            this.grid[idx - this.cols] === 1 || // Up
                            this.grid[idx + this.cols] === 1;   // Down

                        // Check for horizontal neighbors (left or right)
                        const hasHorizontalNeighbor =
                            this.grid[idx - 1] === 1 || // Left
                            this.grid[idx + 1] === 1;   // Right

                        // Remove wall if it doesn't satisfy both conditions
                        if (!hasVerticalNeighbor || !hasHorizontalNeighbor) {
                            this.grid[idx] = 0;
                            changed = true;
                        }
                    }
                }
            }
        }
    }

    clearZone(cx, cy, radius) {
        // Clear a circular area in the grid
        const centerCol = Math.floor(cx / this.cellSize);
        const centerRow = Math.floor(cy / this.cellSize);
        const radiusCells = Math.ceil(radius / this.cellSize);
        const rSq = radiusCells * radiusCells;

        for (let r = -radiusCells; r <= radiusCells; r++) {
            for (let c = -radiusCells; c <= radiusCells; c++) {
                if (r*r + c*c <= rSq) {
                    const gy = centerRow + r;
                    const gx = centerCol + c;
                    if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) {
                        this.grid[gy * this.cols + gx] = 0;
                    }
                }
            }
        }
    }

    isWall(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return true;

        const gx = Math.floor(x / this.cellSize);
        const gy = Math.floor(y / this.cellSize);

        if (gx < 0 || gx >= this.cols || gy < 0 || gy >= this.rows) return true;

        const idx = gy * this.cols + gx;
        if (this.grid[idx] === 1) return true;

        // Corner / edge inflation: treat walls as slightly thicker so agents
        // can’t squeeze through diagonal gaps at corners.
        //
        // We don't actually change the grid; we only expand collision checks
        // by one agent radius around neighboring wall cells.
        const cols = this.cols;
        const rows = this.rows;
        const grid = this.grid;
        const cellSize = this.cellSize;

        const inflate = GameConfig.AGENT_RADIUS;
        const inflateSq = inflate * inflate;

        // Check 8 neighboring cells for walls and see if we're within an
        // inflated radius of their centers.
        for (let oy = -1; oy <= 1; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
                if (ox === 0 && oy === 0) continue;

                const nx = gx + ox;
                const ny = gy + oy;

                if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;

                const nIdx = ny * cols + nx;
                if (grid[nIdx] !== 1) continue;

                const centerX = nx * cellSize + cellSize * 0.5;
                const centerY = ny * cellSize + cellSize * 0.5;

                const dx = x - centerX;
                const dy = y - centerY;
                const distSq = dx * dx + dy * dy;

                if (distSq < inflateSq) {
                    return true;
                }
            }
        }

        return false;
    }

    // Helper to find valid spawn points within a radius
    getRandomOpenPoint(centerX, centerY, radius) {
        let attempts = 0;
        while (attempts < 50) {
            const r = Math.random() * radius;
            const theta = Math.random() * Math.PI * 2;
            const x = centerX + Math.cos(theta) * r;
            const y = centerY + Math.sin(theta) * r;

            if (!this.isWall(x, y)) {
                return { x, y };
            }
            attempts++;
        }
        return { x: centerX, y: centerY }; // Fallback
    }
}