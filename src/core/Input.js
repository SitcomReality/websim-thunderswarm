export class Input {
    constructor(targetElement = document.body) {
        this.x = 0;
        this.y = 0;
        this.isDown = false;
        this.isRightDown = false;
        this.lastContractingRingTime = 0;

        // Prevent context menu on right click
        targetElement.addEventListener('contextmenu', e => e.preventDefault());

        // Mouse
        targetElement.addEventListener('mousemove', e => this.onMove(e));
        targetElement.addEventListener('mousedown', e => this.onDown(e));
        targetElement.addEventListener('mouseup', e => this.onUp(e));

        // Touch
        targetElement.addEventListener('touchstart', e => this.onTouch(e), { passive: false });
        targetElement.addEventListener('touchmove', e => this.onTouch(e), { passive: false });
        targetElement.addEventListener('touchend', () => this.onUp());
    }

    onMove(e) {
        this.x = e.clientX;
        this.y = e.clientY;
    }

    onDown(e) {
        if (e.button === 2) {
            this.isRightDown = true;
        } else {
            this.isDown = true;
        }
        this.onMove(e);
    }

    onUp(e) {
        if (e && e.button === 2) {
            this.isRightDown = false;
        } else {
            this.isDown = false;
        }
    }

    onTouch(e) {
        e.preventDefault(); // Prevent scrolling
        if (e.touches.length > 0) {
            this.x = e.touches[0].clientX;
            this.y = e.touches[0].clientY;
            this.isDown = true;
        }
    }
}