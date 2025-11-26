export class ContractingRingEffect {
    static config = {
        initialRadius: 200,    // Large, starts outside screen
        color: 0x00ffcc,
        width: 2,
        fadeInDuration: 0.30,  // doubled from 0.15 -> 0.30 seconds to reach target alpha
        shrinkDuration: 0.70,  // doubled from 0.35 -> 0.70 seconds for the contraction
        interval: 1.0          // 1000ms between rings (was 0.5)
    };

    static spawn(ringSystem, x, y) {
        const cfg = ContractingRingEffect.config;
        // We want the ring to fade in up to 50% opacity, then shrink/hold and fade out.
        // Use fadeInTarget = 0.5 and set fadeInSpeed so it reaches 0.5 in fadeInDuration seconds.
        const targetAlpha = 0.5;
        const fadeInSpeed = cfg.fadeInDuration > 0 ? (targetAlpha / cfg.fadeInDuration) : 0;
        
        // Start large and contract to 0. Use initial life = 0 so it fades in, and provide fadeInTarget=0.5
        ringSystem.add(
            x,
            y,
            cfg.initialRadius,
            0,
            cfg.color,
            cfg.width,
            0.0,           // initialLife
            fadeInSpeed,   // fadeInSpeed
            targetAlpha    // fadeInTarget (new parameter)
        );
    }

    // New helper to emit a distinctive ring when toggling the suction on/off.
    // on === true => "enabled" color; false => "disabled" color
    static spawnToggle(ringSystem, x, y, on) {
        const cfg = ContractingRingEffect.config;
        const targetAlpha = 0.5;
        const fadeInSpeed = cfg.fadeInDuration > 0 ? (targetAlpha / cfg.fadeInDuration) : 0;

        const colorOn = cfg.color;        // existing teal
        const colorOff = 0xffcc66;       // warm amber for off toggle

        const color = on ? colorOn : colorOff;
        const width = cfg.width + 1;     // make toggle ring slightly bolder

        ringSystem.add(
            x,
            y,
            cfg.initialRadius * 0.8, // slightly smaller starting radius for toggle rings
            0,
            color,
            width,
            0.0,
            fadeInSpeed,
            targetAlpha
        );
    }
}

