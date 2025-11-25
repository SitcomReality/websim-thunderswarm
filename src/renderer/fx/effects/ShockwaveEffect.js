export class ShockwaveEffect {
    static config = {
        initialRadius: 0,
        color: 0xffffff,
        width: 4
    };

    static spawn(ringSystem, x, y, maxRadius) {
        const cfg = ShockwaveEffect.config;
        ringSystem.add(x, y, maxRadius, cfg.color, cfg.width);
    }
}

