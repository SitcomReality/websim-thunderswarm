export class HealAreaEffect {
    static config = {
        initialRadius: 0,
        color: 0x00ff88,
        width: 2
    };

    static spawn(ringSystem, x, y, maxRadius) {
        const cfg = HealAreaEffect.config;
        // start small (10) and expand to maxRadius, default life and no fade-in
        ringSystem.add(x, y, 10, maxRadius, cfg.color, cfg.width);
    }
}

