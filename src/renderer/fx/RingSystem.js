export class RingSystem {
    constructor(maxRings = 50) {
        this.maxRings = maxRings;
        this.count = 0;
        this.x = new Float32Array(maxRings);
        this.y = new Float32Array(maxRings);
        this.radius = new Float32Array(maxRings);
        this.targetRadius = new Float32Array(maxRings);
        this.life = new Float32Array(maxRings);
        this.color = new Uint32Array(maxRings);
        this.width = new Float32Array(maxRings);
        // Per-ring fade-in speed (0 = no fade-in, positive = seconds^-1 to reach target alpha)
        this.fadeInSpeed = new Float32Array(maxRings);

        // New: per-ring fade-in target alpha (0..1). Defaults to 1.0 for backward compatibility.
        this.fadeInTarget = new Float32Array(maxRings);
        for (let i = 0; i < maxRings; i++) this.fadeInTarget[i] = 1.0;
    }

    // New signature: add(x, y, startRadius, targetRadius, color, width, initialLife = 1, fadeInSpeed = 0, fadeInTarget = 1.0)
    add(x, y, startRadius, targetRadius, color, width, initialLife = 1.0, fadeInSpeed = 0.0, fadeInTarget = 1.0) {
        if (this.count >= this.maxRings) return;
        const i = this.count++;
        this.x[i] = x;
        this.y[i] = y;
        this.radius[i] = startRadius;
        this.targetRadius[i] = targetRadius;
        this.life[i] = initialLife;
        this.color[i] = color;
        this.width[i] = width;
        this.fadeInSpeed[i] = fadeInSpeed;
        this.fadeInTarget[i] = fadeInTarget;
    }

    update(dt, expansionCoeff = 8.0, fadeSpeed = 2.5) {
        for (let i = 0; i < this.count; i++) {
            // Expand or contract toward targetRadius
            const expansionSpeed = (this.targetRadius[i] - this.radius[i]) * expansionCoeff;
            this.radius[i] += expansionSpeed * dt;

            // Handle fade-in if configured, otherwise fade-out
            // Use per-ring target alpha so effects can fade in to less than full opacity
            if (this.fadeInSpeed[i] > 0 && this.life[i] < this.fadeInTarget[i]) {
                this.life[i] += this.fadeInSpeed[i] * dt;
                if (this.life[i] > this.fadeInTarget[i]) this.life[i] = this.fadeInTarget[i];
            } else {
                // Once we've reached (or no fade-in), fade out normally
                this.life[i] -= dt * fadeSpeed;
            }

            // Remove when fully faded or radius close enough to target
            if (this.life[i] <= 0 || Math.abs(this.targetRadius[i] - this.radius[i]) < 1) {
                this.count--;
                const last = this.count;
                if (i < last) {
                    this.x[i] = this.x[last];
                    this.y[i] = this.y[last];
                    this.radius[i] = this.radius[last];
                    this.targetRadius[i] = this.targetRadius[last];
                    this.life[i] = this.life[last];
                    this.color[i] = this.color[last];
                    this.width[i] = this.width[last];
                    this.fadeInSpeed[i] = this.fadeInSpeed[last];
                    this.fadeInTarget[i] = this.fadeInTarget[last];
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