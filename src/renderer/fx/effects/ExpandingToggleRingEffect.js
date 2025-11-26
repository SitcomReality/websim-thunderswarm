export class ExpandingToggleRingEffect {
    static config = {
        startRadius: 8,
        targetRadius: 140,
        color: 0x00ffcc,
        width: 3,
        life: 0.8,       // initial life value (used for fade-out)
        fadeSpeed: 2.0   // how quickly it fades out (handled by RingSystem default)
    };

    static spawn(ringSystem, x, y) {
        const cfg = ExpandingToggleRingEffect.config;
        // Start small and expand outward, no fade-in (instant visible), let RingSystem fade out
        ringSystem.add(
            x,
            y,
            cfg.startRadius,      // startRadius (small)
            cfg.targetRadius,     // targetRadius (expand to)
            cfg.color,
            cfg.width,
            cfg.life,             // initialLife (controls alpha / lifetime)
            0.0,                  // fadeInSpeed (no fade-in)
            1.0                   // fadeInTarget (ignored since fadeInSpeed is 0)
        );
    }
}