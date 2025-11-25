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

        // draw agents
        ctx.fillStyle = GameConfig.AGENT_COLOR;
        
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const velX = pool.velX;
        const velY = pool.velY;
        
        const radius = GameConfig.AGENT_RADIUS;
        const size = radius * 2;

        // Optimization: Draw particles
        // To make it look "fast", we can stretch them slightly based on velocity?
        // Or just keep them as squares for raw perf.
        
        // Let's add simple color variation based on velocity magnitude?
        // Actually, changing fillStyle 5000 times is slow. 
        // Let's stick to single color batch for the base swarm.
        
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            // Using rect() in a path is often faster than fillRect() repeated if filling once
            ctx.rect(posX[i] - radius, posY[i] - radius, size, size);
        }
        ctx.fill();

        // Optional: Draw interaction cursor
        // This requires passing input to renderer or handling it purely in Simulation (debug draw)
        // For now, let's keep Renderer simple.
    }
}