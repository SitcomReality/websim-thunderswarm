import { GameConfig } from '../../config/GameConfig.js';

export const scout_buff = {
    id: 'scout_buff',
    category: 'mutation',
    name: 'Scout Protocol',
    description: 'All Scouts gain +50% speed.',
    flavor: 'Expedited reconnaissance.',
    rarity: 'uncommon',
    apply: (simulation) => {
        // Apply speed bonus flag directly on GameConfig for worker and main contexts
        GameConfig.SCOUT_SPEED_BONUS = 1.5;
    }
};