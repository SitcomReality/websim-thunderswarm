import { GameConfig } from '../config/GameConfig.js';

export class Renderer {
    constructor(containerId = 'game-container') {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'game-canvas';
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        document.body.appendChild(this.canvas);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.initColorPalettes();

        // Offscreen canvas for terrain
        this.terrainCanvas = document.createElement('canvas');
        this.terrainCtx = this.terrainCanvas.getContext('2d');
        this.terrainValid = false;

        // Store last terrainData so we can re-render on resize
        this._lastTerrainData = null;
    }

    updateTerrain(terrainData) {
        // Store a copy/reference of the terrain data so we can re-draw on resize
        this._lastTerrainData = terrainData;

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
        
        // NOTE: removed stroke pass to avoid visible grid lines between cells,
        // keeping walls as solid contiguous shapes.
 
        this.terrainValid = true;
    }

    initColorPalettes() {
        this.playerColorPalettes = {};
        this.enemyColorPalettes = {};
        
        // Generate color palettes for each agent type
        const typeCount = Object.keys(GameConfig.AGENT_TYPE_STATS).length;
        for (let typeId = 0; typeId < typeCount; typeId++) {
            const baseColor = GameConfig.AGENT_TYPE_STATS[typeId].color;
            const rgb = this.hexToRgb(baseColor);
            
            this.playerColorPalettes[typeId] = [];
            this.enemyColorPalettes[typeId] = [];
            
            // Generate 8 brightness levels: 0.5 to 1.0
            for (let level = 0; level < 8; level++) {
                const brightness = 0.5 + (level / 7) * 0.5;
                
                const playerColor = `rgb(${Math.floor(rgb.r * brightness)},${Math.floor(rgb.g * brightness)},${Math.floor(rgb.b * brightness)})`;
                
                // Enemies use the rust red base color for immediate hostile visual readout
                const enemyBaseRgb = this.hexToRgb(GameConfig.ENEMY_COLOR || '#ff4444');
                const enemyColor = `rgb(${Math.floor(enemyBaseRgb.r * brightness)},${Math.floor(enemyBaseRgb.g * brightness)},${Math.floor(enemyBaseRgb.b * brightness)})`;
                
                this.playerColorPalettes[typeId].push(playerColor);
                this.enemyColorPalettes[typeId].push(enemyColor);
            }
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 255, b: 204 };
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        // Invalidate terrain cache on resize
        this.terrainValid = false; 

        // If we have terrain data from the simulation, re-render it to the offscreen canvas
        // so the terrain remains visible after a resize.
        if (this._lastTerrainData) {
            // Re-use the stored terrain data (it contains cols, rows, cellSize, grid)
            this.updateTerrain(this._lastTerrainData);
        }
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
            // Fallback with stormpunk gradient
            const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.hypot(width, height) / 2);
            gradient.addColorStop(0, '#0a0e1a');
            gradient.addColorStop(1, '#050607');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }

        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const health = pool.health;
        const faction = pool.faction;
        const type = pool.type;
        
        const radius = GameConfig.AGENT_RADIUS;
        const maxHealth = GameConfig.AGENT_HEALTH;

        const typeCount = Object.keys(GameConfig.AGENT_TYPE_STATS).length;

        // Render by (type, brightness_level) to batch fillStyle calls
        for (let typeId = 0; typeId < typeCount; typeId++) {
            for (let brightnessLevel = 0; brightnessLevel < 8; brightnessLevel++) {
                // Draw players at this type and brightness level
                ctx.fillStyle = this.playerColorPalettes[typeId][brightnessLevel];
                ctx.shadowColor = GameConfig.THEME_SPARK_GLOW;
                ctx.shadowBlur = brightnessLevel >= 6 ? 8 : 2; // Luminous glow for healthier units
                
                for (let i = 0; i < count; i++) {
                    if (faction[i] === GameConfig.FACTION_PLAYER && type[i] === typeId) {
                        const typeStat = GameConfig.AGENT_TYPE_STATS[typeId];
                        const maxHealthForType = GameConfig.AGENT_HEALTH * typeStat.healthMult;
                        const healthRatio = health[i] / maxHealthForType;
                        const level = Math.max(0, Math.min(7, Math.floor(healthRatio * 8)));
                        if (level === brightnessLevel) {
                            const drawRadius = radius * typeStat.radiusMult;
                            ctx.fillRect(posX[i] - drawRadius, posY[i] - drawRadius, drawRadius * 2, drawRadius * 2);
                        }
                    }
                }

                // Draw enemies at this type and brightness level
                ctx.fillStyle = this.enemyColorPalettes[typeId][brightnessLevel];
                ctx.shadowColor = GameConfig.THEME_GLITCH_GLOW;
                ctx.shadowBlur = brightnessLevel >= 6 ? 6 : 1;
                
                for (let i = 0; i < count; i++) {
                    if (faction[i] === GameConfig.FACTION_ENEMY && type[i] === typeId) {
                        const typeStat = GameConfig.AGENT_TYPE_STATS[typeId];
                        const maxHealthForType = GameConfig.AGENT_HEALTH * typeStat.healthMult;
                        const healthRatio = health[i] / maxHealthForType;
                        const level = Math.max(0, Math.min(7, Math.floor(healthRatio * 8)));
                        if (level === brightnessLevel) {
                            const drawRadius = radius * typeStat.radiusMult;
                            ctx.fillRect(posX[i] - drawRadius, posY[i] - drawRadius, drawRadius * 2, drawRadius * 2);
                        }
                    }
                }
            }
        }
        
        // Reset shadow for next frame
        ctx.shadowBlur = 0;
    }
}