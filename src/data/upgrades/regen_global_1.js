import { GameConfig } from '../../config/GameConfig.js';

export const regen_global_1 = {
    id: 'regen_global_1',
    category: 'mutation',
    name: 'Regrowth Cycle',
    description: 'Your swarm regenerates 3 health per second while alive.',
    flavor: 'Wounds close as if time itself runs backward.',
    rarity: 'uncommon',
    apply: (simulation) => {
        // Stackable: each pick adds more regen
        if (typeof GameConfig.GLOBAL_REGEN_RATE !== 'number') {
            GameConfig.GLOBAL_REGEN_RATE = 0;
        }
        GameConfig.GLOBAL_REGEN_RATE += 3;

        // Give surviving player agents an immediate small heal to showcase the effect
        const pool = simulation.pool;
        const count = pool.count;
        const health = pool.health;
        const faction = pool.faction;
        const type = pool.type;
        for (let i = 0; i < count; i++) {
            if (faction[i] !== GameConfig.FACTION_PLAYER) continue;
            const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
            const maxHealth = GameConfig.AGENT_HEALTH * typeStat.healthMult;
            health[i] = Math.min(health[i] + maxHealth * 0.1, maxHealth);
        }
    }
};