export class UpgradePool {
    constructor() {
        this.upgrades = [
            {
                id: 'thick_skin',
                name: 'Thick Skin',
                description: '+20% health',
                apply: (config) => {
                    config.AGENT_HEALTH *= 1.2;
                }
            },
            {
                id: 'berserk',
                name: 'Berserk',
                description: '+15% damage',
                apply: (config) => {
                    config.COLLISION_DAMAGE *= 1.15;
                }
            },
            {
                id: 'cohesion_boost',
                name: 'Formation',
                description: '+0.5 cohesion',
                apply: (config) => {
                    config.WEIGHT_COHESION += 0.5;
                }
            },
            {
                id: 'separation_boost',
                name: 'Personal Space',
                description: '+1.0 separation',
                apply: (config) => {
                    config.WEIGHT_SEPARATION += 1.0;
                }
            },
            {
                id: 'alignment_boost',
                name: 'Synchronized',
                description: '+1.0 alignment',
                apply: (config) => {
                    config.WEIGHT_ALIGNMENT += 1.0;
                }
            },
            {
                id: 'speed_boost',
                name: 'Swift',
                description: '+30 max speed',
                apply: (config) => {
                    config.MAX_SPEED += 30;
                }
            },
            {
                id: 'regen',
                name: 'Regeneration',
                description: '+5% health/sec',
                apply: (config) => {
                    config.HEALTH_REGEN_RATE = 0.05;
                }
            },
            {
                id: 'perception',
                name: 'Awareness',
                description: '+10 perception',
                apply: (config) => {
                    config.PERCEPTION_RADIUS += 10;
                }
            }
        ];
    }

    draw(count = 3) {
        const shuffled = [...this.upgrades].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, count);
    }
}