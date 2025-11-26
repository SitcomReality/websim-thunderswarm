import { GameConfig } from '../../config/GameConfig.js';

export const force_1 = {
    id: 'force_1',
    category: 'mutation',
    name: 'Aggressive Instincts',
    description: 'Double the separation force.',
    flavor: 'Personal space is mandatory.',
    rarity: 'uncommon',
    apply: (simulation) => {
        GameConfig.WEIGHT_SEPARATION *= 2.0;
        simulation.flocking.setWeights(
            GameConfig.WEIGHT_ALIGNMENT,
            GameConfig.WEIGHT_COHESION,
            GameConfig.WEIGHT_SEPARATION
        );
    }
};

