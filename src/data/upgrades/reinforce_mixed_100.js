import { GameConfig } from '../../config/GameConfig.js';

export const reinforce_mixed_100 = {
    id: 'reinforce_mixed_100',
    category: 'reinforcement',
    name: 'Mixed Detachment',
    description: 'Add 50 Scouts and 50 Tanks to your swarm.',
    flavor: 'Fast eyes, heavy fists.',
    rarity: 'uncommon',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;

        const addType = (type, count) => {
            for (let i = 0; i < count; i++) {
                const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
                pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, type);
            }
        };

        addType(GameConfig.AGENT_TYPE_SCOUT, 50);
        addType(GameConfig.AGENT_TYPE_TANK, 50);
    }
};

