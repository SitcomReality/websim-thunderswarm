import { GameConfig } from '../config/GameConfig.js';
import { ParticleSystem } from './fx/ParticleSystem.js';
import { RingSystem } from './fx/RingSystem.js';
import { HitEffect } from './fx/effects/HitEffect.js';
import { ShockwaveEffect } from './fx/effects/ShockwaveEffect.js';
import { HealAreaEffect } from './fx/effects/HealAreaEffect.js';

export class FXRenderer {
    // accept input so FX can react to cursor state
    constructor(input = null) {
        this.input = input;

        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '5';

        document.body.appendChild(this.canvas);

        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.resize();

        window.addEventListener('resize', () => this.resize());

        // Initialize effect systems
        this.particles = new ParticleSystem(2000);
        this.rings = new RingSystem(50);

        // Cursor contracting effect timer (spawn every 0.5s while mouse down)
        this.cursorEffectInterval = 0.5; // seconds
        this.cursorEffectAccumulator = 0;
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    update(dt) {
        // Cursor contracting spawn logic
        if (this.input && this.input.isDown) {
            this.cursorEffectAccumulator += dt;
            while (this.cursorEffectAccumulator >= this.cursorEffectInterval) {
                this.spawnCursorContract(this.input.x, this.input.y);
                this.cursorEffectAccumulator -= this.cursorEffectInterval;
            }
        } else {
            // reset accumulator when not holding to make spawn predictable on re-press
            this.cursorEffectAccumulator = 0;
        }

        this.particles.update(dt);
        this.rings.update(dt);
    }

    // Spawn a subtle contracting circle effect using particle mode 1 (shrink + fade-in)
    spawnCursorContract(x, y) {
        // Large initial outline size (we render as a thin filled square to mimic circle outline)
        const initialSize = Math.max(60, Math.min(400, Math.max(window.innerWidth, window.innerHeight) * 0.15));
        // Duration short so it quickly fades in and shrinks
        const life = 0.45; // seconds
        // color as pale cyan
        const color = 0x00ffcc;
        // Add one particle in special mode (no velocity)
        this.particles.add(x, y, 0, 0, life, color, initialSize, 1);
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        this.rings.render(ctx);
        this.particles.render(ctx);
    }

    processEvents(events) {
        if (!events) return;

        for (let i = 0; i < events.length; i += 4) {
            const type = events[i];
            const x = events[i+1];
            const y = events[i+2];
            const param = events[i+3];

            if (type === GameConfig.FX_EVENT_HIT) {
                HitEffect.spawn(this.particles, x, y);
            } else if (type === GameConfig.FX_EVENT_SHOCKWAVE) {
                ShockwaveEffect.spawn(this.rings, x, y, param);
            } else if (type === GameConfig.FX_EVENT_HEAL_AREA) {
                HealAreaEffect.spawn(this.rings, x, y, param);
            }
        }
    }
}