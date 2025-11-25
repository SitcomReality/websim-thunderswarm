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
    }

    add(x, y, vx, vy, life, color, size) {
        if (this.count >= this.maxParticles) return;
        const i = this.count++;
        this.x[i] = x;
        this.y[i] = y;
        this.vx[i] = vx;
        this.vy[i] = vy;
        this.life[i] = life;
        this.maxLife[i] = life;
        this.color[i] = color;
        this.size[i] = size;
    }

    update(dt, dragCoeff = 0.92) {
        for (let i = 0; i < this.count; i++) {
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

    render(ctx) {
        for (let i = 0; i < this.count; i++) {
            const alpha = this.life[i] / this.maxLife[i];
            const c = this.color[i];
            const r = (c >> 16) & 0xFF;
            const g = (c >> 8) & 0xFF;
            const b = c & 0xFF;

            ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
            const s = this.size[i];
            ctx.fillRect(this.x[i] - s/2, this.y[i] - s/2, s, s);
        }
    }
}