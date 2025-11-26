import { GameConfig } from '../../config/GameConfig.js';

export const damage_1 = {
    id: 'damage_1',
    category: 'mutation',
    name: 'Serrated Edges',
    description: 'Increase collision damage by 100%.',
    flavor: 'Touch is death.',
    rarity: 'rare',
    apply: (simulation) => {
        GameConfig.COLLISION_DAMAGE *= 2.0;
    }
};

