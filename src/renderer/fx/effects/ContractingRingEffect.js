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
        ringSystem.add(x, y, cfg.initialRadius, cfg.color, cfg.width);
    }
}

