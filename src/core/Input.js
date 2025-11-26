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
        targetElement.addEventListener('touchstart', e => this.onTouchStart(e), { passive: false });
        targetElement.addEventListener('touchmove', e => this.onTouchMove(e), { passive: false });
        targetElement.addEventListener('touchend', () => this.onTouchEnd());
    }

    onMove(e) {
        this.x = e.clientX;
        this.y = e.clientY;
    }

    // LEFT button toggles isDown; RIGHT button retains press semantics for isRightDown
    onDown(e) {
        if (e.button === 2) {
            this.isRightDown = true;
        } else {
            // Toggle suction on left click
            this.isDown = !this.isDown;
        }
        this.onMove(e);
    }

    onUp(e) {
        if (e && e.button === 2) {
            this.isRightDown = false;
        } else {
            // Do not clear isDown on mouseup because left click is a toggle
            // Keep for compatibility if some callers expect onUp to clear (none do)
        }
    }

    // Touch handling: treat a touchstart as a toggle (like a left click).
    // touchmove updates position while touch is active.
    onTouchStart(e) {
        e.preventDefault(); // Prevent scrolling
        if (e.touches.length > 0) {
            this.x = e.touches[0].clientX;
            this.y = e.touches[0].clientY;
            // Toggle suction on new touch
            this.isDown = !this.isDown;
        }
    }

    onTouchMove(e) {
        e.preventDefault();
        if (e.touches.length > 0) {
            this.x = e.touches[0].clientX;
            this.y = e.touches[0].clientY;
        }
    }

    onTouchEnd() {
        // Do not clear isDown on touchend because touch toggles the ability
    }
}