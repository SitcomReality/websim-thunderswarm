import { GameConfig } from '../../config/GameConfig.js';

export const perception_1 = {
    id: 'perception_1',
    category: 'mutation',
    name: 'Compound Eyes',
    description: 'Increase Perception Radius by 50%.',
    flavor: 'Nothing escapes our notice.',
    rarity: 'rare',
    apply: (simulation) => {
        GameConfig.PERCEPTION_RADIUS *= 1.5;
        simulation.flocking.perceptionSq = GameConfig.PERCEPTION_RADIUS * GameConfig.PERCEPTION_RADIUS;
    }
};

