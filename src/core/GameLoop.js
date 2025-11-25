export class GameLoop {
    constructor(updateFn, renderFn) {
        this.updateFn = updateFn;
        this.renderFn = renderFn;
        this.lastTime = 0;
        this.running = false;
        this.paused = false;
        this.frameId = null;
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.lastTime = performance.now();
        this.frameId = requestAnimationFrame(this.loop.bind(this));
    }

    pause() {
        this.paused = true;
    }

    resume() {
        this.paused = false;
        this.lastTime = performance.now();
    }

    stop() {
        this.running = false;
        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
        }
    }

    loop(currentTime) {
        if (!this.running) return;

        if (!this.paused) {
            const deltaTime = (currentTime - this.lastTime) / 1000;
            
            // Cap delta time to prevent spirals of death if tab is inactive
            const safeDelta = Math.min(deltaTime, 0.1);

            this.updateFn(safeDelta);
        }
        
        // Update lastTime even if paused, so we don't have a huge jump when unpausing
        this.lastTime = currentTime;

        this.renderFn();

        this.frameId = requestAnimationFrame(this.loop.bind(this));
    }
}