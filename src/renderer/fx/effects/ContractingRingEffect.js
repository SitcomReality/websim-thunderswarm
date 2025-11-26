export class ContractingRingEffect {
    static config = {
        initialRadius: 200,    // Large, starts outside screen
        color: 0x00ffcc,
        width: 2,
        fadeInDuration: 0.15,  // seconds to full opacity
        shrinkDuration: 0.35, // seconds until it collapses to cursor
        interval: 0.5         // 500ms
    };

    static spawn(ringSystem, x, y) {
        const cfg = ContractingRingEffect.config;
        // Start large and contract to 0. Use fadeInDuration to rapidly bring alpha to 1.
        // fadeInSpeed is 1 / fadeInDuration seconds^-1.
        const fadeInSpeed = cfg.fadeInDuration > 0 ? (1.0 / cfg.fadeInDuration) : 0;
        ringSystem.add(x, y, cfg.initialRadius, 0, cfg.color, cfg.width, 0.0, fadeInSpeed);
    }
}

