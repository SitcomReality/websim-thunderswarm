import { GameConfig } from '../config/GameConfig.js';

export class Renderer {
    constructor(containerId = 'game-container') {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        document.body.appendChild(this.canvas);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.initColorPalettes();

        // Offscreen canvas for terrain
        this.terrainCanvas = document.createElement('canvas');
        this.terrainCtx = this.terrainCanvas.getContext('2d');
        this.terrainValid = false;
    }

    updateTerrain(terrainData) {
        // terrainData: { width, height, cellSize, grid (Uint8Array) }
        this.terrainCanvas.width = this.width;
        this.terrainCanvas.height = this.height;
        
        const { cols, rows, cellSize, grid } = terrainData;
        const ctx = this.terrainCtx;
        
        // Fill Background
        ctx.fillStyle = GameConfig.BG_COLOR;
        ctx.fillRect(0, 0, this.width, this.height);

        // Perturb Vertices for Natural Look
        // We create a grid of offsets for every corner
        const vertexRows = rows + 1;
        const vertexCols = cols + 1;
        const offsets = new Float32Array(vertexRows * vertexCols * 2);
        
        // Max wobble is 40% of cell size
        const wobble = cellSize * 0.4;
        
        // Seeded randomness (using simple sine/cos to be deterministic for this frame draw)
        for (let i = 0; i < offsets.length / 2; i++) {
            const vx = i % vertexCols;
            const vy = Math.floor(i / vertexCols);
            
            // Edges should stay fixed to avoid gaps at screen borders
            if (vx === 0 || vx === vertexCols - 1 || vy === 0 || vy === vertexRows - 1) {
                offsets[i * 2] = 0;
                offsets[i * 2 + 1] = 0;
            } else {
                offsets[i * 2] = (Math.random() - 0.5) * wobble;
                offsets[i * 2 + 1] = (Math.random() - 0.5) * wobble;
            }
        }
        
        const getX = (c, r) => c * cellSize + offsets[(r * vertexCols + c) * 2];
        const getY = (c, r) => r * cellSize + offsets[(r * vertexCols + c) * 2 + 1];

        // Draw Walls
        ctx.fillStyle = GameConfig.TERRAIN_WALL_COLOR || '#222';
        
        ctx.beginPath();
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (grid[y * cols + x] === 1) {
                    const x1 = getX(x, y);
                    const y1 = getY(x, y);
                    const x2 = getX(x + 1, y);
                    const y2 = getY(x + 1, y);
                    const x3 = getX(x + 1, y + 1);
                    const y3 = getY(x + 1, y + 1);
                    const x4 = getX(x, y + 1);
                    const y4 = getY(x, y + 1);

                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.lineTo(x3, y3);
                    ctx.lineTo(x4, y4);
                    ctx.lineTo(x1, y1); // Close loop
                }
            }
        }
        ctx.fill();
        
        // Draw Borders
        ctx.strokeStyle = GameConfig.TERRAIN_WALL_BORDER || '#333';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.3; // Low alpha to hint at texture without ruining contiguous look
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        this.terrainValid = true;
    }

    initColorPalettes() {
        this.playerColorPalette = [];
        this.enemyColorPalette = [];
        
        // Base colors (full health)
        const basePlayerR = 0, basePlayerG = 255, basePlayerB = 204;   // #00ffcc
        const baseEnemyR = 255, baseEnemyG = 68, baseEnemyB = 68;     // #ff4444
        
        // Generate 8 brightness levels: 0.5 (50% dark at 0 health) to 1.0 (full brightness)
        for (let level = 0; level < 8; level++) {
            const brightness = 0.5 + (level / 7) * 0.5;
            
            const playerColor = `rgb(${Math.floor(basePlayerR * brightness)},${Math.floor(basePlayerG * brightness)},${Math.floor(basePlayerB * brightness)})`;
            const enemyColor = `rgb(${Math.floor(baseEnemyR * brightness)},${Math.floor(baseEnemyG * brightness)},${Math.floor(baseEnemyB * brightness)})`;
            
            this.playerColorPalette.push(playerColor);
            this.enemyColorPalette.push(enemyColor);
        }
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        // Invalidate terrain cache on resize
        this.terrainValid = false; 
    }

    draw(pool) {
        const { width, height, ctx } = this;
        
        if (!pool || pool.count === 0) {
            console.log('[Renderer] Empty pool, drawing background only');
        }
        
        // Draw Terrain (Background)
        if (this.terrainValid) {
            ctx.drawImage(this.terrainCanvas, 0, 0);
        } else {
            // Fallback
            ctx.fillStyle = GameConfig.BG_COLOR;
            ctx.fillRect(0, 0, width, height);
        }

        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const health = pool.health;
        const faction = pool.faction;
        
        const radius = GameConfig.AGENT_RADIUS;
        const size = radius * 2;
        const maxHealth = GameConfig.AGENT_HEALTH;

        // Render by (faction, brightness_level) to batch fillStyle calls
        for (let brightnessLevel = 0; brightnessLevel < 8; brightnessLevel++) {
            // Draw players at this brightness level
            ctx.fillStyle = this.playerColorPalette[brightnessLevel];
            ctx.beginPath();
            for (let i = 0; i < count; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER) {
                    const healthRatio = health[i] / maxHealth;
                    const level = Math.max(0, Math.min(7, Math.floor(healthRatio * 8)));
                    if (level === brightnessLevel) {
                        ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
                    }
                }
            }
            ctx.fill();

            // Draw enemies at this brightness level
            ctx.fillStyle = this.enemyColorPalette[brightnessLevel];
            ctx.beginPath();
            for (let i = 0; i < count; i++) {
                if (faction[i] === GameConfig.FACTION_ENEMY) {
                    const healthRatio = health[i] / maxHealth;
                    const level = Math.max(0, Math.min(7, Math.floor(healthRatio * 8)));
                    if (level === brightnessLevel) {
                        ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
                    }
                }
            }
            ctx.fill();
        }
    }
}