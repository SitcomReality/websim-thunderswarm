export class ShockwaveEffect {
    static config = {
        initialRadius: 0,
        color: 0xffffff,
        width: 4
    };

    static spawn(ringSystem, x, y, maxRadius) {
        const cfg = ShockwaveEffect.config;
        // start small and expand to maxRadius (legacy behavior)
        ringSystem.add(x, y, 10, maxRadius, cfg.color, cfg.width);
    }
}

