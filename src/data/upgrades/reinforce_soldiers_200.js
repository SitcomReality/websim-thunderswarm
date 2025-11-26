import { GameConfig } from '../../config/GameConfig.js';

export const reinforce_soldiers_200 = {
    id: 'reinforce_soldiers_200',
    category: 'reinforcement',
    name: 'Bulk Soldiers',
    description: 'Add 200 standard Soldiers to your swarm.',
    flavor: 'More bodies for the swarm.',
    rarity: 'common',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;
        const toAdd = 200;

        for (let i = 0; i < toAdd; i++) {
            const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
            pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_SOLDIER);
        }
    }
};

