export class HitEffect {
    static config = {
        lifeMin: 0.2,
        lifeMax: 0.5,
        speedMin: 20,
        speedMax: 100,
        sizeMin: 2,
        sizeMax: 5,
        color: 0xffaa00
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

