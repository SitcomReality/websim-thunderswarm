import { TerrainRenderer } from './TerrainRenderer.js';
import { AgentRenderer } from './AgentRenderer.js';

/**
 * Renderer — thin orchestrator.
 *
 * Owns the main (opaque) canvas and delegates all rendering work to
 * TerrainRenderer and AgentRenderer, keeping this file focused on
 * canvas lifecycle (creation, sizing, compositing order).
 */
export class Renderer {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'game-canvas';
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        document.body.appendChild(this.canvas);

        this._terrain = new TerrainRenderer();
        this._agents  = new AgentRenderer();

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    updateTerrain(terrainData) {
        this._terrain.update(terrainData, this.width, this.height);
    }

    resize() {
        this.width  = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width  = this.width;
        this.canvas.height = this.height;
        this._terrain.resize(this.width, this.height);
    }

    draw(pool) {
        this._terrain.drawTo(this.ctx, this.width, this.height);
        this._agents.draw(this.ctx, pool);
    }
}