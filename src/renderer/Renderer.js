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
        const velX = pool.velX;
        const velY = pool.velY;
        const faction = pool.faction;
        
        const radius = GameConfig.AGENT_RADIUS;
        const size = radius * 2;

        // Visual Polish: Color by velocity and faction
        // We optimize by batching draws by color.

        const speedThresholdSq = (GameConfig.MAX_SPEED * 0.75) ** 2;

        // 1. Enemies
        ctx.beginPath();
        ctx.fillStyle = GameConfig.ENEMY_COLOR;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_ENEMY) {
                ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
            }
        }
        ctx.fill();

        // 2. Player Normal
        ctx.beginPath();
        ctx.fillStyle = GameConfig.AGENT_COLOR;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_PLAYER) {
                const vSq = velX[i] * velX[i] + velY[i] * velY[i];
                if (vSq <= speedThresholdSq) {
                    ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
                }
            }
        }
        ctx.fill();

        // 3. Player Fast
        ctx.beginPath();
        ctx.fillStyle = GameConfig.AGENT_COLOR_FAST;
        for (let i = 0; i < count; i++) {
            if (faction[i] === GameConfig.FACTION_PLAYER) {
                const vSq = velX[i] * velX[i] + velY[i] * velY[i];
                if (vSq > speedThresholdSq) {
                    ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
                }
            }
        }
        ctx.fill();
    }
}