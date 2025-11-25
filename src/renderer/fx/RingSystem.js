export class RingSystem {
    constructor(maxRings = 50) {
        this.maxRings = maxRings;
        this.count = 0;
        this.x = new Float32Array(maxRings);
        this.y = new Float32Array(maxRings);
        this.radius = new Float32Array(maxRings);
        this.maxRadius = new Float32Array(maxRings);
        this.life = new Float32Array(maxRings);
        this.color = new Uint32Array(maxRings);
        this.width = new Float32Array(maxRings);
    }

    add(x, y, maxRadius, color, width) {
        if (this.count >= this.maxRings) return;
        const i = this.count++;
        this.x[i] = x;
        this.y[i] = y;
        this.radius[i] = 10;
        this.maxRadius[i] = maxRadius;
        this.life[i] = 1.0;
        this.color[i] = color;
        this.width[i] = width;
    }

    update(dt, expansionCoeff = 8.0, fadeSpeed = 2.5) {
        for (let i = 0; i < this.count; i++) {
            // Expand
            const expansionSpeed = (this.maxRadius[i] - this.radius[i]) * expansionCoeff;
            this.radius[i] += expansionSpeed * dt;

            // Fade
            this.life[i] -= dt * fadeSpeed;

            if (this.life[i] <= 0 || (this.maxRadius[i] - this.radius[i] < 1)) {
                this.count--;
                const last = this.count;
                if (i < last) {
                    this.x[i] = this.x[last];
                    this.y[i] = this.y[last];
                    this.radius[i] = this.radius[last];
                    this.maxRadius[i] = this.maxRadius[last];
                    this.life[i] = this.life[last];
                    this.color[i] = this.color[last];
                    this.width[i] = this.width[last];
                    i--;
                }
            }
        }
    }

    render(ctx) {
        ctx.save();
        for (let i = 0; i < this.count; i++) {
            const alpha = Math.max(0, this.life[i]);
            const c = this.color[i];
            const r = (c >> 16) & 0xFF;
            const g = (c >> 8) & 0xFF;
            const b = c & 0xFF;

            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
            ctx.lineWidth = this.width[i];
            ctx.beginPath();
            ctx.arc(this.x[i], this.y[i], this.radius[i], 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }
}