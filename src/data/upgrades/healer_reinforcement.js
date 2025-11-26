import { GameConfig } from '../../config/GameConfig.js';

export const healer_reinforcement = {
    id: 'healer_reinforcement',
    category: 'reinforcement',
    name: 'Healer Reinforcement',
    description: 'Add 8 Healers to your swarm. (Supportive, persistent AoE healing)',
    flavor: 'A few dedicated tenders for the many.',
    rarity: 'rare',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;
        const toAdd = 8;
        const type = GameConfig.AGENT_TYPE_HEALER;

        for (let i = 0; i < toAdd; i++) {
            const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
            pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, type);
        }
    }
};

