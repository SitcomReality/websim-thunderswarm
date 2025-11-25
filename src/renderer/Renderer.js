import { GameConfig } from '../config/GameConfig.js';

export class Renderer {
    constructor(containerId = 'game-container') {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        document.body.appendChild(this.canvas);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Pre-compute color palettes for damaged particles (8 brightness levels)
        this.initColorPalettes();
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
        // Need to update config or simulation world size if resizing,
        // but for now let's just resize the viewport.
    }

    draw(pool) {
        const { width, height, ctx } = this;
        
        ctx.fillStyle = GameConfig.BG_COLOR;
        ctx.fillRect(0, 0, width, height);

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