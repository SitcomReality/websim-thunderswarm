import { GameConfig } from '../../config/GameConfig.js';

export const tank_mutation = {
    id: 'tank_mutation',
    category: 'reinforcement',
    name: 'Tank Reinforcement',
    description: 'Add 100 Tanks to your swarm.',
    flavor: 'Become the shield.',
    rarity: 'uncommon',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;
        const toAdd = 100;

        for (let i = 0; i < toAdd; i++) {
            const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
            pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_TANK);
        }
    }
};

