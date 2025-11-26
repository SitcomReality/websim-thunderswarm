export class ParticleSystem {
    constructor(maxParticles = 2000) {
        this.maxParticles = maxParticles;
        this.count = 0;
        this.x = new Float32Array(maxParticles);
        this.y = new Float32Array(maxParticles);
        this.vx = new Float32Array(maxParticles);
        this.vy = new Float32Array(maxParticles);
        this.life = new Float32Array(maxParticles);
        this.maxLife = new Float32Array(maxParticles);
        this.color = new Uint32Array(maxParticles);
        this.size = new Float32Array(maxParticles);

        // Mode per particle for special render/update behaviors:
        // 0 = normal (fade-out, constant size)
        // 1 = shrink + fade-in (used for cursor-contracting ring)
        this.mode = new Uint8Array(maxParticles);
        // store initialSize for mode-based scaling
        this.initialSize = new Float32Array(maxParticles);
    }

    // extended add: optional mode (default 0)
    add(x, y, vx, vy, life, color, size, mode = 0) {
        if (this.count >= this.maxParticles) return;
        const i = this.count++;
        this.x[i] = x;
        this.y[i] = y;
        this.vx[i] = vx;
        this.vy[i] = vy;

        if (mode === 1) {
            // For fade-in/shrink mode start life at 0 and ramp up to maxLife
            this.life[i] = 0;
            this.maxLife[i] = life;
        } else {
            this.life[i] = life;
            this.maxLife[i] = life;
        }

        this.color[i] = color;
        this.size[i] = size;
        this.initialSize[i] = size;
        this.mode[i] = mode;
    }

    update(dt, dragCoeff = 0.92) {
        for (let i = 0; i < this.count; i++) {
            const m = this.mode[i];

            if (m === 1) {
                // Mode 1: life increases (fade-in), particle "dies" when life >= maxLife
                this.life[i] += dt;
                if (this.life[i] >= this.maxLife[i]) {
                    // remove
                    this.count--;
                    const last = this.count;
                    if (i < last) {
                        this.x[i] = this.x[last];
                        this.y[i] = this.y[last];
                        this.vx[i] = this.vx[last];
                        this.vy[i] = this.vy[last];
                        this.life[i] = this.life[last];
                        this.maxLife[i] = this.maxLife[last];
                        this.color[i] = this.color[last];
                        this.size[i] = this.size[last];
                        this.initialSize[i] = this.initialSize[last];
                        this.mode[i] = this.mode[last];
                        i--;
                    }
                    continue;
                }

                // shrink effect: optionally move if velocity present
                this.x[i] += this.vx[i] * dt;
                this.y[i] += this.vy[i] * dt;

                // apply drag to any velocity
                this.vx[i] *= dragCoeff;
                this.vy[i] *= dragCoeff;
            } else {
                // Normal particle behavior (life decreases)
                this.life[i] -= dt;
                if (this.life[i] <= 0) {
                    this.count--;
                    const last = this.count;
                    if (i < last) {
                        this.x[i] = this.x[last];
                        this.y[i] = this.y[last];
                        this.vx[i] = this.vx[last];
                        this.vy[i] = this.vy[last];
                        this.life[i] = this.life[last];
                        this.maxLife[i] = this.maxLife[last];
                        this.color[i] = this.color[last];
                        this.size[i] = this.size[last];
                        this.initialSize[i] = this.initialSize[last];
                        this.mode[i] = this.mode[last];
                        i--;
                    }
                    continue;
                }

                this.x[i] += this.vx[i] * dt;
                this.y[i] += this.vy[i] * dt;
                this.vx[i] *= dragCoeff;
                this.vy[i] *= dragCoeff;
            }
        }
    }

    render(ctx) {
        for (let i = 0; i < this.count; i++) {
            const m = this.mode[i];
            let alpha;
            let drawSize;

            if (m === 1) {
                // Fade-in alpha grows from 0->1 as life goes from 0->maxLife
                alpha = Math.max(0, Math.min(1, this.life[i] / this.maxLife[i]));
                // Size shrinks from initialSize -> 0
                const t = alpha; // 0..1
                drawSize = Math.max(0, this.initialSize[i] * (1 - t));
            } else {
                alpha = this.life[i] / this.maxLife[i];
                drawSize = this.size[i];
            }

            const c = this.color[i];
            const r = (c >> 16) & 0xFF;
            const g = (c >> 8) & 0xFF;
            const b = c & 0xFF;

            ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
            const s = drawSize;
            ctx.fillRect(this.x[i] - s/2, this.y[i] - s/2, s, s);
        }
    }
}