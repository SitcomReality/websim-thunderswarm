import { GameConfig } from '../../config/GameConfig.js';

export const speed_1 = {
    id: 'speed_1',
    category: 'mutation',
    name: 'Synaptic Overdrive',
    description: 'Increase Max Speed by 25%.',
    flavor: 'The swarm moves as one thought.',
    rarity: 'common',
    apply: (simulation) => {
        GameConfig.MAX_SPEED *= 1.25;
    }
};

