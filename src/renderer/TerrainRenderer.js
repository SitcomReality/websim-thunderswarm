import { GameConfig } from '../config/GameConfig.js';

/**
 * TerrainRenderer renders the procedural terrain to an offscreen canvas once
 * per map generation and blits it cheaply every frame with drawImage.
 */
export class TerrainRenderer {
    constructor() {
        this._canvas = document.createElement('canvas');
        this._ctx    = this._canvas.getContext('2d');
        this._valid  = false;
        this._lastData = null;
        this._width  = 0;
        this._height = 0;
    }

    /** Called when new terrain data arrives from the simulation. */
    update(terrainData, width, height) {
        this._lastData = terrainData;
        this._render(terrainData, width, height);
    }

    /** Called on window resize — re-renders terrain at new dimensions. */
    resize(width, height) {
        this._width  = width;
        this._height = height;
        this._valid  = false;
        if (this._lastData) {
            this._render(this._lastData, width, height);
        }
    }

    /** Blit the offscreen terrain onto the provided context. */
    drawTo(ctx, width, height) {
        if (this._valid) {
            ctx.drawImage(this._canvas, 0, 0);
        } else {
            // Fallback stormpunk gradient until terrain arrives
            const gradient = ctx.createRadialGradient(
                width / 2, height / 2, 0,
                width / 2, height / 2, Math.hypot(width, height) / 2
            );
            gradient.addColorStop(0, '#0a0e1a');
            gradient.addColorStop(1, '#050607');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
    }

    // ── Private ──────────────────────────────────────────────────────────────

    _render(terrainData, width, height) {
        this._canvas.width  = width;
        this._canvas.height = height;

        const { cols, rows, cellSize, grid } = terrainData;
        const ctx = this._ctx;

        // Background fill
        ctx.fillStyle = GameConfig.BG_COLOR;
        ctx.fillRect(0, 0, width, height);

        // Perturb quad vertices for a natural, non-grid look
        const vertexCols = cols + 1;
        const vertexRows = rows + 1;
        const offsets = new Float32Array(vertexRows * vertexCols * 2);
        const wobble  = cellSize * 0.4;

        for (let i = 0, total = vertexRows * vertexCols; i < total; i++) {
            const vx = i % vertexCols;
            const vy = (i / vertexCols) | 0;
            if (vx === 0 || vx === vertexCols - 1 || vy === 0 || vy === vertexRows - 1) {
                // Keep border vertices fixed to avoid edge gaps
                offsets[i * 2]     = 0;
                offsets[i * 2 + 1] = 0;
            } else {
                offsets[i * 2]     = (Math.random() - 0.5) * wobble;
                offsets[i * 2 + 1] = (Math.random() - 0.5) * wobble;
            }
        }

        const getX = (c, r) => c * cellSize + offsets[(r * vertexCols + c) * 2];
        const getY = (c, r) => r * cellSize + offsets[(r * vertexCols + c) * 2 + 1];

        // Draw all wall quads in a single path for minimal Canvas state changes
        ctx.fillStyle = GameConfig.TERRAIN_WALL_COLOR || '#222';
        ctx.beginPath();

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (grid[y * cols + x] === 1) {
                    const x1 = getX(x,     y);
                    const y1 = getY(x,     y);
                    const x2 = getX(x + 1, y);
                    const y2 = getY(x + 1, y);
                    const x3 = getX(x + 1, y + 1);
                    const y3 = getY(x + 1, y + 1);
                    const x4 = getX(x,     y + 1);
                    const y4 = getY(x,     y + 1);

                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.lineTo(x3, y3);
                    ctx.lineTo(x4, y4);
                    ctx.closePath();
                }
            }
        }

        ctx.fill();
        this._valid = true;
    }
}
