export class RingSystem {
    constructor(maxRings = 50) {
        this.maxRings = maxRings;
        this.count = 0;
        this.x            = new Float32Array(maxRings);
        this.y            = new Float32Array(maxRings);
        this.radius       = new Float32Array(maxRings);
        this.targetRadius = new Float32Array(maxRings);
        this.life         = new Float32Array(maxRings);
        this.width        = new Float32Array(maxRings);
        this.fadeInSpeed  = new Float32Array(maxRings);

        // Per-ring fade-in target alpha (0..1). Defaults to 1.0.
        this.fadeInTarget = new Float32Array(maxRings);
        for (let i = 0; i < maxRings; i++) this.fadeInTarget[i] = 1.0;

        // Pre-computed CSS color string per ring — avoids per-frame string construction
        this.colorStr = new Array(maxRings);
    }

    add(x, y, startRadius, targetRadius, color, width, initialLife = 1.0, fadeInSpeed = 0.0, fadeInTarget = 1.0) {
        if (this.count >= this.maxRings) return;
        const i = this.count++;
        this.x[i]            = x;
        this.y[i]            = y;
        this.radius[i]       = startRadius;
        this.targetRadius[i] = targetRadius;
        this.life[i]         = initialLife;
        this.width[i]        = width;
        this.fadeInSpeed[i]  = fadeInSpeed;
        this.fadeInTarget[i] = fadeInTarget;

        // Decode packed 0xRRGGBB integer once at spawn time
        const r = (color >> 16) & 0xFF;
        const g = (color >> 8)  & 0xFF;
        const b =  color        & 0xFF;
        this.colorStr[i] = `rgb(${r},${g},${b})`;
    }

    update(dt, expansionCoeff = 8.0, fadeSpeed = 2.5) {
        for (let i = 0; i < this.count; i++) {
            // Move radius toward targetRadius
            this.radius[i] += (this.targetRadius[i] - this.radius[i]) * expansionCoeff * dt;

            // Fade-in then fade-out
            if (this.fadeInSpeed[i] > 0 && this.life[i] < this.fadeInTarget[i]) {
                this.life[i] += this.fadeInSpeed[i] * dt;
                if (this.life[i] > this.fadeInTarget[i]) this.life[i] = this.fadeInTarget[i];
            } else {
                this.life[i] -= dt * fadeSpeed;
            }

            if (this.life[i] <= 0 || Math.abs(this.targetRadius[i] - this.radius[i]) < 1) {
                this.count--;
                const last = this.count;
                if (i < last) {
                    this.x[i]            = this.x[last];
                    this.y[i]            = this.y[last];
                    this.radius[i]       = this.radius[last];
                    this.targetRadius[i] = this.targetRadius[last];
                    this.life[i]         = this.life[last];
                    this.width[i]        = this.width[last];
                    this.fadeInSpeed[i]  = this.fadeInSpeed[last];
                    this.fadeInTarget[i] = this.fadeInTarget[last];
                    this.colorStr[i]     = this.colorStr[last];
                    i--;
                }
            }
        }
    }

    /**
     * Render rings without ctx.save/restore.
     * strokeStyle is updated only when the color changes between rings.
     * globalAlpha drives per-ring fade — reset to 1 at the end.
     */
    render(ctx) {
        let lastColor = '';

        for (let i = 0; i < this.count; i++) {
            const color = this.colorStr[i];
            if (color !== lastColor) {
                ctx.strokeStyle = color;
                lastColor = color;
            }

            ctx.globalAlpha = Math.max(0, this.life[i]);
            ctx.lineWidth   = this.width[i];
            ctx.beginPath();
            ctx.arc(this.x[i], this.y[i], this.radius[i], 0, Math.PI * 2);
            ctx.stroke();
        }

        // Reset shared state
        ctx.globalAlpha = 1;
        ctx.lineWidth   = 1;
    }
}