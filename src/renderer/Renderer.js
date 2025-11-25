import { GameConfig } from '../config/GameConfig.js';

export class Renderer {
    constructor(containerId = 'game-container') {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false }); // alpha: false for performance
        document.body.appendChild(this.canvas);
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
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
        
        // clear with trailing effect? No, clean clear for now.
        // ctx.fillStyle = 'rgba(17, 17, 17, 0.4)'; // For trails
        // ctx.fillRect(0, 0, width, height);
        
        ctx.fillStyle = GameConfig.BG_COLOR;
        ctx.fillRect(0, 0, width, height);

        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const health = pool.health;
        const faction = pool.faction;
        
        const radius = GameConfig.AGENT_RADIUS;
        const size = radius * 2;

        // Visual Polish: Color by Health and Faction
        // We optimize by batching draws by color.

        const hThresholdMed = GameConfig.AGENT_HEALTH * 0.66;
        const hThresholdLow = GameConfig.AGENT_HEALTH * 0.33;

        // 1. Enemies (Red)
        ctx.beginPath();
        ctx.fillStyle = GameConfig.ENEMY_COLOR;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_ENEMY) {
                ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
            }
        }
        ctx.fill();

        // 2. Player High Health (Green)
        ctx.beginPath();
        ctx.fillStyle = GameConfig.AGENT_COLOR;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_PLAYER && health[i] > hThresholdMed) {
                ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
            }
        }
        ctx.fill();

        // 3. Player Medium Health (Yellow)
        ctx.beginPath();
        ctx.fillStyle = GameConfig.AGENT_COLOR_MED;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_PLAYER && health[i] <= hThresholdMed && health[i] > hThresholdLow) {
                ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
            }
        }
        ctx.fill();

        // 4. Player Low Health (Orange/Reddish)
        ctx.beginPath();
        ctx.fillStyle = GameConfig.AGENT_COLOR_LOW;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_PLAYER && health[i] <= hThresholdLow) {
                ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
            }
        }
        ctx.fill();
    }
}