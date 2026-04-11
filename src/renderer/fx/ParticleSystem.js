export class ParticleSystem {
    constructor(maxParticles = 2000) {
        this.maxParticles = maxParticles;
        this.count = 0;
        this.x       = new Float32Array(maxParticles);
        this.y       = new Float32Array(maxParticles);
        this.vx      = new Float32Array(maxParticles);
        this.vy      = new Float32Array(maxParticles);
        this.life    = new Float32Array(maxParticles);
        this.maxLife = new Float32Array(maxParticles);
        this.size    = new Float32Array(maxParticles);

        // Pre-computed CSS color string per particle — avoids per-frame string construction
        this.colorStr = new Array(maxParticles);
    }

    add(x, y, vx, vy, life, color, size) {
        if (this.count >= this.maxParticles) return;
        const i = this.count++;
        this.x[i]       = x;
        this.y[i]       = y;
        this.vx[i]      = vx;
        this.vy[i]      = vy;
        this.life[i]    = life;
        this.maxLife[i] = life;
        this.size[i]    = size;

        // Decode packed 0xRRGGBB integer into an rgb() string once at spawn time
        const r = (color >> 16) & 0xFF;
        const g = (color >> 8)  & 0xFF;
        const b =  color        & 0xFF;
        this.colorStr[i] = `rgb(${r},${g},${b})`;
    }

    update(dt, dragCoeff = 0.92) {
        for (let i = 0; i < this.count; i++) {
            this.life[i] -= dt;
            if (this.life[i] <= 0) {
                this.count--;
                const last = this.count;
                if (i < last) {
                    this.x[i]        = this.x[last];
                    this.y[i]        = this.y[last];
                    this.vx[i]       = this.vx[last];
                    this.vy[i]       = this.vy[last];
                    this.life[i]     = this.life[last];
                    this.maxLife[i]  = this.maxLife[last];
                    this.size[i]     = this.size[last];
                    this.colorStr[i] = this.colorStr[last];
                    i--;
                }
                continue;
            }

            this.x[i]  += this.vx[i] * dt;
            this.y[i]  += this.vy[i] * dt;
            this.vx[i] *= dragCoeff;
            this.vy[i] *= dragCoeff;
        }
    }

    /**
     * Render particles using pre-computed colorStr and globalAlpha for the fade,
     * avoiding per-particle rgba() string construction entirely.
     * fillStyle is only set when the color changes between consecutive particles.
     */
    render(ctx) {
        let lastColor = '';

        for (let i = 0; i < this.count; i++) {
            const color = this.colorStr[i];
            if (color !== lastColor) {
                ctx.fillStyle = color;
                lastColor = color;
            }

            ctx.globalAlpha = this.life[i] / this.maxLife[i];

            const s   = this.size[i];
            const hs  = s * 0.5;
            ctx.fillRect(this.x[i] - hs, this.y[i] - hs, s, s);
        }

        // Always reset global state so subsequent rendering is unaffected
        ctx.globalAlpha = 1;
    }
}