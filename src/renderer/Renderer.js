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
        
        // clear
        ctx.fillStyle = GameConfig.BG_COLOR;
        ctx.fillRect(0, 0, width, height);

        // draw agents
        ctx.fillStyle = GameConfig.AGENT_COLOR;
        
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        
        // Batch drawing? 
        // For 2000 agents, individual rects are fine.
        // For 10k+, we might want ImageData manipulation, but fillRect is surprisingly fast on modern browsers.
        const radius = GameConfig.AGENT_RADIUS;
        const size = radius * 2;

        for (let i = 0; i < count; i++) {
            // fast rendering: square particles
            ctx.fillRect(posX[i] - radius, posY[i] - radius, size, size);
        }
    }
}