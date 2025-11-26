import { GameConfig } from '../../config/GameConfig.js';

export const caster_reinforcement = {
    id: 'caster_reinforcement',
    category: 'reinforcement',
    name: 'Shockwave Casters',
    description: 'Add 2 Shockwave Casters to your swarm. (Heavy, Slow, AoE)',
    flavor: 'Harnessing focused kinetic energy.',
    rarity: 'rare',
    apply: (simulation) => {
        const pool = simulation.pool;
        const terrain = simulation.terrain;
        const spawnCenterX = simulation.width * 0.15;
        const spawnCenterY = simulation.height * 0.5;
        const spawnRadius = 250;
        const toAdd = 2;
        const type = GameConfig.AGENT_TYPE_CASTER;

        for (let i = 0; i < toAdd; i++) {
            const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
            pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, type);
        }
    }
};

