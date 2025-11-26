import { GameConfig } from '../../config/GameConfig.js';

export const bomber_mutation = {
    id: 'bomber_mutation',
    category: 'reinforcement',
    name: 'Bomber Reinforcement',
    description: 'Add 50 Bombers to your swarm.',
    flavor: 'When they touch, things die.',
    rarity: 'rare',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;
        const toAdd = 50;

        for (let i = 0; i < toAdd; i++) {
            const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
            pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_BOMBER);
        }
    }
};

