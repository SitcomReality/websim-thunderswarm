import { GameConfig } from '../../config/GameConfig.js';

export const cohesion_1 = {
    id: 'cohesion_1',
    category: 'mutation',
    name: 'Hive Mind',
    description: 'Significantly increase Cohesion.',
    flavor: 'We are many, we are one.',
    rarity: 'common',
    apply: (simulation) => {
        GameConfig.WEIGHT_COHESION *= 1.5;
        simulation.flocking.setWeights(
            GameConfig.WEIGHT_ALIGNMENT,
            GameConfig.WEIGHT_COHESION,
            GameConfig.WEIGHT_SEPARATION
        );
    }
};

