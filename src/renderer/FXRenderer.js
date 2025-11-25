import { GameConfig } from '../config/GameConfig.js';

export class FXRenderer {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '5'; // Above game (0) but below UI (10)

        document.body.appendChild(this.canvas);

        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.resize();

        window.addEventListener('resize', () => this.resize());

        // Particles (Hits)
        this.maxParticles = 2000;
        this.pCount = 0;
        this.pX = new Float32Array(this.maxParticles);
        this.pY = new Float32Array(this.maxParticles);
        this.pVX = new Float32Array(this.maxParticles);
        this.pVY = new Float32Array(this.maxParticles);
        this.pLife = new Float32Array(this.maxParticles);
        this.pMaxLife = new Float32Array(this.maxParticles);
        this.pColor = new Uint32Array(this.maxParticles); // 0xRRGGBB
        this.pSize = new Float32Array(this.maxParticles);

        // Rings (Shockwaves/Heals)
        this.maxRings = 50;
        this.rCount = 0;
        this.rX = new Float32Array(this.maxRings);
        this.rY = new Float32Array(this.maxRings);
        this.rRadius = new Float32Array(this.maxRings);
        this.rMaxRadius = new Float32Array(this.maxRings);
        this.rLife = new Float32Array(this.maxRings); 
        this.rColor = new Uint32Array(this.maxRings); 
        this.rWidth = new Float32Array(this.maxRings);
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    addHit(x, y, color = 0xffffff) {
        if (this.pCount >= this.maxParticles) return;
        const i = this.pCount++;
        this.pX[i] = x;
        this.pY[i] = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 20 + Math.random() * 80;
        this.pVX[i] = Math.cos(angle) * speed;
        this.pVY[i] = Math.sin(angle) * speed;
        this.pLife[i] = 0.2 + Math.random() * 0.3; // seconds
        this.pMaxLife[i] = this.pLife[i];
        this.pColor[i] = color; 
        this.pSize[i] = 2 + Math.random() * 3;
    }

    addRing(x, y, maxRadius, color = 0xffffff, width = 2) {
        if (this.rCount >= this.maxRings) return;
        const i = this.rCount++;
        this.rX[i] = x;
        this.rY[i] = y;
        this.rRadius[i] = 10;
        this.rMaxRadius[i] = maxRadius;
        this.rLife[i] = 1.0; 
        this.rColor[i] = color;
        this.rWidth[i] = width;
    }

    update(dt) {
        // Update Particles
        for (let i = 0; i < this.pCount; i++) {
            this.pLife[i] -= dt;
            if (this.pLife[i] <= 0) {
                // Swap remove
                this.pCount--;
                const last = this.pCount;
                if (i < last) {
                    this.pX[i] = this.pX[last];
                    this.pY[i] = this.pY[last];
                    this.pVX[i] = this.pVX[last];
                    this.pVY[i] = this.pVY[last];
                    this.pLife[i] = this.pLife[last];
                    this.pMaxLife[i] = this.pMaxLife[last];
                    this.pColor[i] = this.pColor[last];
                    this.pSize[i] = this.pSize[last];
                    i--;
                }
                continue;
            }

            this.pX[i] += this.pVX[i] * dt;
            this.pY[i] += this.pVY[i] * dt;
            // Drag
            this.pVX[i] *= 0.92;
            this.pVY[i] *= 0.92;
        }

        // Update Rings
        for (let i = 0; i < this.rCount; i++) {
            // Expand
            const expansionSpeed = (this.rMaxRadius[i] - this.rRadius[i]) * 8.0; 
            this.rRadius[i] += expansionSpeed * dt;

            // Fade
            this.rLife[i] -= dt * 2.5; 

            if (this.rLife[i] <= 0 || (this.rMaxRadius[i] - this.rRadius[i] < 1)) {
                // Swap remove
                this.rCount--;
                const last = this.rCount;
                if (i < last) {
                    this.rX[i] = this.rX[last];
                    this.rY[i] = this.rY[last];
                    this.rRadius[i] = this.rRadius[last];
                    this.rMaxRadius[i] = this.rMaxRadius[last];
                    this.rLife[i] = this.rLife[last];
                    this.rColor[i] = this.rColor[last];
                    this.rWidth[i] = this.rWidth[last];
                    i--;
                }
            }
        }
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        // Draw Rings
        ctx.save();
        for (let i = 0; i < this.rCount; i++) {
            const alpha = Math.max(0, this.rLife[i]);
            const c = this.rColor[i];
            const r = (c >> 16) & 0xFF;
            const g = (c >> 8) & 0xFF;
            const b = c & 0xFF;

            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
            ctx.lineWidth = this.rWidth[i];
            ctx.beginPath();
            ctx.arc(this.rX[i], this.rY[i], this.rRadius[i], 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();

        // Draw Particles
        for (let i = 0; i < this.pCount; i++) {
            const alpha = this.pLife[i] / this.pMaxLife[i];
            const c = this.pColor[i];
            const r = (c >> 16) & 0xFF;
            const g = (c >> 8) & 0xFF;
            const b = c & 0xFF;

            ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
            const s = this.pSize[i];
            ctx.fillRect(this.pX[i] - s/2, this.pY[i] - s/2, s, s);
        }
    }

    // Process a batch of events from the worker
    processEvents(events) {
        // events is a Float32Array [type, x, y, param, type, x, y, param...]
        if (!events) return;

        for (let i = 0; i < events.length; i += 4) {
            const type = events[i];
            const x = events[i+1];
            const y = events[i+2];
            const param = events[i+3]; 

            if (type === GameConfig.FX_EVENT_HIT) {
                // param is damage. Use to maybe scale particle?
                this.addHit(x, y, 0xffaa00); 
            } else if (type === GameConfig.FX_EVENT_SHOCKWAVE) {
                this.addRing(x, y, param, 0xffffff, 4);
            } else if (type === GameConfig.FX_EVENT_HEAL_AREA) {
                this.addRing(x, y, param, 0x00ff88, 2);
            }
        }
    }
}