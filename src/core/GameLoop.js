export class GameLoop {
    /**
     * @param {Function} updateFn      - Called with safeDelta each tick
     * @param {Function} renderFn      - Called when a new simulation frame is ready
     * @param {Function} [shouldRenderFn] - Optional predicate; when provided, renderFn
     *   is only called when shouldRenderFn() returns true (or when paused).
     *   This avoids redundant draws when the simulation worker hasn't produced
     *   a new frame yet.
     */
    constructor(updateFn, renderFn, shouldRenderFn = null) {
        this.updateFn      = updateFn;
        this.renderFn      = renderFn;
        this.shouldRenderFn = shouldRenderFn;
        this.lastTime  = 0;
        this.running   = false;
        this.paused    = false;
        this.frameId   = null;
    }

    start() {
        if (this.running) return;
        this.running  = true;
        this.lastTime = performance.now();
        this.frameId  = requestAnimationFrame(this.loop.bind(this));
    }

    pause() {
        this.paused = true;
    }

    resume() {
        this.paused   = false;
        this.lastTime = performance.now();
    }

    stop() {
        this.running = false;
        if (this.frameId) cancelAnimationFrame(this.frameId);
    }

    loop(currentTime) {
        if (!this.running) return;

        if (!this.paused) {
            const deltaTime = (currentTime - this.lastTime) / 1000;
            const safeDelta = Math.min(deltaTime, 0.1);
            this.updateFn(safeDelta);
        }

        // Always advance lastTime so resume doesn't produce a large delta jump
        this.lastTime = currentTime;

        // Skip the render call if the worker hasn't produced a new frame yet.
        // When paused we still render so the UI reflects the frozen state correctly.
        const shouldRender = this.paused
            || !this.shouldRenderFn
            || this.shouldRenderFn();

        if (shouldRender) {
            this.renderFn();
        }

        this.frameId = requestAnimationFrame(this.loop.bind(this));
    }
}