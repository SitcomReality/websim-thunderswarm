export class HealAreaEffect {
    static config = {
        initialRadius: 0,
        color: 0x00ff88,
        width: 2
    };

    static spawn(ringSystem, x, y, maxRadius) {
        const cfg = HealAreaEffect.config;
        ringSystem.add(x, y, maxRadius, cfg.color, cfg.width);
    }
}

