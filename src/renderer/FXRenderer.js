import { GameConfig } from '../config/GameConfig.js';
import { ParticleSystem } from './fx/ParticleSystem.js';
import { RingSystem } from './fx/RingSystem.js';
import { HitEffect } from './fx/effects/HitEffect.js';
import { ShockwaveEffect } from './fx/effects/ShockwaveEffect.js';
import { HealAreaEffect } from './fx/effects/HealAreaEffect.js';
import { ContractingRingEffect } from './fx/effects/ContractingRingEffect.js';
import { ExpandingToggleRingEffect } from './fx/effects/ExpandingToggleRingEffect.js';

export class FXRenderer {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'fx-canvas';
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        // Remove inline style assignments in favor of CSS classes
        // this.canvas.style.position = 'absolute';
        // this.canvas.style.top = '0';
        // this.canvas.style.left = '0';
        // this.canvas.style.width = '100%';
        // this.canvas.style.height = '100%';
        // this.canvas.style.pointerEvents = 'none';
        // this.canvas.style.zIndex = '5';

        document.body.appendChild(this.canvas);

        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.resize();

        window.addEventListener('resize', () => this.resize());

        // Initialize effect systems
        this.particles = new ParticleSystem(2000);
        this.rings = new RingSystem(50);
        this.lastContractingRingTime = 0;

        // Track previous suction (isDown) state to emit toggle rings
        this.prevSuctionState = false;
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    update(dt) {
        this.particles.update(dt);
        this.rings.update(dt);
        
        // Contracting ring every interval while LMB is held
        const now = performance.now() / 1000;
        // Use new interval from effect config (default 1.0s)
        const interval = ContractingRingEffect.config.interval || 1.0;
        if (this.input && this.input.isDown && (now - this.lastContractingRingTime >= interval)) {
            ContractingRingEffect.spawn(this.rings, this.input.x, this.input.y);
            this.lastContractingRingTime = now;
        }

        // Emit an expanding toggle ring on any change of the suction toggle state
        if (this.input) {
            if (this.prevSuctionState !== this.input.isDown) {
                ExpandingToggleRingEffect.spawn(this.rings, this.input.x, this.input.y);
                this.prevSuctionState = this.input.isDown;
            }
        }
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