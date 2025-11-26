export class SplashUI {
    constructor(gameLoop) {
        this.gameLoop = gameLoop;
        this.overlay = null;
        this.createOverlay();
    }

    createOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'splash-overlay';

        const inner = document.createElement('div');
        inner.className = 'splash-inner';

        const title = document.createElement('div');
        title.className = 'splash-title';
        title.textContent = 'THUNDERSWARM';

        const subtitle = document.createElement('div');
        subtitle.className = 'splash-subtitle';
        subtitle.textContent = 'A luminous storm of living circuitry';

        const buttonsRow = document.createElement('div');
        buttonsRow.className = 'splash-buttons';

        const startBtn = document.createElement('button');
        startBtn.className = 'splash-btn primary';
        startBtn.textContent = 'Begin Storm';
        startBtn.onclick = () => this.startGame();

        const endlessBtn = document.createElement('button');
        endlessBtn.className = 'splash-btn secondary';
        endlessBtn.textContent = 'Endless Surge';
        endlessBtn.disabled = true;
        endlessBtn.title = 'Coming soon';

        buttonsRow.appendChild(startBtn);
        buttonsRow.appendChild(endlessBtn);

        const meta = document.createElement('div');
        meta.className = 'splash-meta';
        meta.textContent = 'Wave-based swarm roguelite • Stormpunk prototype build';

        inner.appendChild(title);
        inner.appendChild(subtitle);
        inner.appendChild(buttonsRow);
        inner.appendChild(meta);

        overlay.appendChild(inner);
        document.body.appendChild(overlay);

        this.overlay = overlay;
    }

    startGame() {
        if (this.overlay) {
            this.overlay.classList.add('splash-fade-out');
            setTimeout(() => {
                if (this.overlay && this.overlay.parentNode) {
                    this.overlay.parentNode.removeChild(this.overlay);
                }
                this.overlay = null;
            }, 350);
        }

        if (this.gameLoop && !this.gameLoop.running) {
            this.gameLoop.start();
        }
    }
}

