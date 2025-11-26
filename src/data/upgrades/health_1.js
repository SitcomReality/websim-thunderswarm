import { GameConfig } from '../../config/GameConfig.js';

export const health_1 = {
    id: 'health_1',
    category: 'mutation',
    name: 'Chitin Plating',
    description: 'Increase Max Health by 50%, but reduce Speed by 10%.',
    flavor: 'Heavier, but harder to kill.',
    rarity: 'common',
    apply: (simulation) => {
        GameConfig.AGENT_HEALTH *= 1.5;
        GameConfig.MAX_SPEED *= 0.9;
        
        // Heal existing agents proportionally
        const count = simulation.pool.count;
        const health = simulation.pool.health;
        const type = simulation.pool.type;
        for(let i=0; i<count; i++) {
            if (simulation.pool.faction[i] === GameConfig.FACTION_PLAYER) {
                const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
                health[i] *= 1.5 * typeStat.healthMult;
            }
        }
    }
};