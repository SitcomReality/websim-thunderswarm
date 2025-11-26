export class GameOverUI {
    constructor(container = document.body) {
        this.container = container;
        this.overlay = null;
        this.visible = false;
    }

    show() {
        if (this.visible) return;
        this.visible = true;

        const overlay = document.createElement('div');
        overlay.className = 'gameover-overlay crt-off';

        const inner = document.createElement('div');
        inner.className = 'gameover-inner';

        const title = document.createElement('div');
        title.className = 'gameover-title';
        title.textContent = 'SIGNAL LOST';

        const subtitle = document.createElement('div');
        subtitle.className = 'gameover-subtitle';
        subtitle.textContent = 'your swarm has been extinguished';

        const buttonRow = document.createElement('div');
        buttonRow.className = 'gameover-buttons';

        const backBtn = document.createElement('button');
        backBtn.className = 'gameover-btn';
        backBtn.textContent = 'Return to Splash';
        backBtn.onclick = () => this.restart();

        buttonRow.appendChild(backBtn);

        inner.appendChild(title);
        inner.appendChild(subtitle);
        inner.appendChild(buttonRow);
        overlay.appendChild(inner);

        this.container.appendChild(overlay);
        this.overlay = overlay;

        // Remove the CRT "flash" class after the animation ends so it stays off/black
        overlay.addEventListener('animationend', () => {
            overlay.classList.remove('crt-off');
        }, { once: true });
    }

    restart() {
        // Simplest full reset: reload page so SplashUI is shown again and simulation restarts cleanly
        window.location.reload();
    }
}