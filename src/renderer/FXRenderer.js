import { GameConfig } from '../config/GameConfig.js';
import { ParticleSystem } from './fx/ParticleSystem.js';
import { RingSystem } from './fx/RingSystem.js';
import { HitEffect } from './fx/effects/HitEffect.js';
import { ShockwaveEffect } from './fx/effects/ShockwaveEffect.js';
import { HealAreaEffect } from './fx/effects/HealAreaEffect.js';
import { ContractingRingEffect } from './fx/effects/ContractingRingEffect.js';
import { ExpandingToggleRingEffect } from './fx/effects/ExpandingToggleRingEffect.js';

// Sentinel value indicating "no dirty region yet this cycle"
const INF = 1e9;

export class FXRenderer {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'fx-canvas';
        this.ctx = this.canvas.getContext('2d', { alpha: true });

        document.body.appendChild(this.canvas);

        this.width  = window.innerWidth;
        this.height = window.innerHeight;
        this.resize();

        window.addEventListener('resize', () => this.resize());

        this.particles = new ParticleSystem(2000);
        this.rings     = new RingSystem(50);
        this.lastContractingRingTime = 0;

        this.prevSuctionState = false;

        // Dirty-rect tracking: we clear only the bounding box of active effects
        // (unioned with the previous frame's rect to erase last frame's pixels).
        this._prevDirty = { minX: 0, minY: 0, maxX: 0, maxY: 0, empty: true };
    }

    resize() {
        this.width  = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width  = this.width;
        this.canvas.height = this.height;
        // After resize the canvas is blank — reset dirty tracking
        this._prevDirty = { minX: 0, minY: 0, maxX: 0, maxY: 0, empty: true };
    }

    update(dt) {
        this.particles.update(dt);
        this.rings.update(dt);

        const now      = performance.now() / 1000;
        const interval = ContractingRingEffect.config.interval || 1.0;
        if (this.input && this.input.isDown && (now - this.lastContractingRingTime >= interval)) {
            ContractingRingEffect.spawn(this.rings, this.input.x, this.input.y);
            this.lastContractingRingTime = now;
        }

        if (this.input && this.prevSuctionState !== this.input.isDown) {
            ExpandingToggleRingEffect.spawn(this.rings, this.input.x, this.input.y);
            this.prevSuctionState = this.input.isDown;
        }
    }

    render() {
        const ctx   = this.ctx;
        const curr  = this._computeDirtyBounds();
        const prev  = this._prevDirty;
        const MARGIN = 16; // extra pixels to cover ring stroke width and sub-pixel edges

        if (!curr.empty || !prev.empty) {
            // Union this frame's and last frame's dirty regions so we erase old pixels
            const clearX  = Math.max(0,          Math.min(curr.minX, prev.minX) - MARGIN);
            const clearY  = Math.max(0,          Math.min(curr.minY, prev.minY) - MARGIN);
            const clearX2 = Math.min(this.width,  Math.max(curr.maxX, prev.maxX) + MARGIN);
            const clearY2 = Math.min(this.height, Math.max(curr.maxY, prev.maxY) + MARGIN);
            ctx.clearRect(clearX, clearY, clearX2 - clearX, clearY2 - clearY);
        }

        this._prevDirty = curr;

        this.rings.render(ctx);
        this.particles.render(ctx);
    }

    processEvents(events) {
        if (!events) return;

        for (let i = 0; i < events.length; i += 4) {
            const type  = events[i];
            const x     = events[i + 1];
            const y     = events[i + 2];
            const param = events[i + 3];

            if (type === GameConfig.FX_EVENT_HIT) {
                HitEffect.spawn(this.particles, x, y);
            } else if (type === GameConfig.FX_EVENT_SHOCKWAVE) {
                ShockwaveEffect.spawn(this.rings, x, y, param);
            } else if (type === GameConfig.FX_EVENT_HEAL_AREA) {
                HealAreaEffect.spawn(this.rings, x, y, param);
            }
        }
    }

    // ── Private ──────────────────────────────────────────────────────────────

    /** Compute the axis-aligned bounding box enclosing all active particles and rings. */
    _computeDirtyBounds() {
        let minX = INF, minY = INF, maxX = -INF, maxY = -INF;

        const p = this.particles;
        for (let i = 0; i < p.count; i++) {
            const hs = p.size[i] * 0.5;
            const px = p.x[i], py = p.y[i];
            if (px - hs < minX) minX = px - hs;
            if (py - hs < minY) minY = py - hs;
            if (px + hs > maxX) maxX = px + hs;
            if (py + hs > maxY) maxY = py + hs;
        }

        const r = this.rings;
        for (let i = 0; i < r.count; i++) {
            const rad = r.radius[i];
            const rx  = r.x[i], ry = r.y[i];
            if (rx - rad < minX) minX = rx - rad;
            if (ry - rad < minY) minY = ry - rad;
            if (rx + rad > maxX) maxX = rx + rad;
            if (ry + rad > maxY) maxY = ry + rad;
        }

        if (minX > maxX) {
            return { minX: 0, minY: 0, maxX: 0, maxY: 0, empty: true };
        }
        return { minX, minY, maxX, maxY, empty: false };
    }
}