export class HitEffect {
    static config = {
        lifeMin: 1,
        lifeMax: 2,
        speedMin: 200,
        speedMax: 400,
        sizeMin: 2,
        sizeMax: 3,
        color: 0x000ff0
    };

    static spawn(particleSystem, x, y) {
        const cfg = HitEffect.config;
        const angle = Math.random() * Math.PI * 2;
        const speed = cfg.speedMin + Math.random() * (cfg.speedMax - cfg.speedMin);
        const life = cfg.lifeMin + Math.random() * (cfg.lifeMax - cfg.lifeMin);
        const size = cfg.sizeMin + Math.random() * (cfg.sizeMax - cfg.sizeMin);

        particleSystem.add(
            x, y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            life,
            cfg.color,
            size
        );
    }
}

