export class HitEffect {
    static config = {
        lifeMin: 0.4,
        lifeMax: 0.9,
        speedMin: 260,
        speedMax: 520,
        sizeMin: 1.5,
        sizeMax: 2.5,
        color: 0x88ccff // electric impact flash matching Stormpunk palette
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

