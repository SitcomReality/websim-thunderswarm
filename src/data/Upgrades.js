import { GameConfig } from '../config/GameConfig.js';

export const Upgrades = [
    {
        id: 'speed_1',
        category: 'mutation',
        name: 'Synaptic Overdrive',
        description: 'Increase Max Speed by 25%.',
        flavor: 'The swarm moves as one thought.',
        rarity: 'common',
        apply: (simulation) => {
            GameConfig.MAX_SPEED *= 1.25;
        }
    },
    {
        id: 'health_1',
        category: 'mutation',
        name: 'Chitin Plating',
        description: 'Increase Max Health by 50%, but reduce Speed by 10%.',
        flavor: 'Heavier, but harder to kill.',
        rarity: 'common',
        apply: (simulation) => {
            GameConfig.AGENT_HEALTH *= 1.5;
            GameConfig.MAX_SPEED *= 0.9;
            
            // Heal existing agents proportionally
            const count = simulation.pool.count;
            const health = simulation.pool.health;
            const type = simulation.pool.type;
            for(let i=0; i<count; i++) {
                if (simulation.pool.faction[i] === GameConfig.FACTION_PLAYER) {
                    const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
                    health[i] *= 1.5 * typeStat.healthMult;
                }
            }
        }
    },
    {
        id: 'force_1',
        category: 'mutation',
        name: 'Aggressive Instincts',
        description: 'Double the separation force.',
        flavor: 'Personal space is mandatory.',
        rarity: 'uncommon',
        apply: (simulation) => {
            GameConfig.WEIGHT_SEPARATION *= 2.0;
            simulation.flocking.setWeights(
                GameConfig.WEIGHT_ALIGNMENT,
                GameConfig.WEIGHT_COHESION,
                GameConfig.WEIGHT_SEPARATION
            );
        }
    },
    {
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
    },
    {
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
    },
    {
        id: 'damage_1',
        category: 'mutation',
        name: 'Serrated Edges',
        description: 'Increase collision damage by 100%.',
        flavor: 'Touch is death.',
        rarity: 'rare',
        apply: (simulation) => {
            GameConfig.COLLISION_DAMAGE *= 2.0;
        }
    },
    {
        id: 'regen_global_1',
        category: 'mutation',
        name: 'Regrowth Cycle',
        description: 'Your swarm regenerates 3 health per second while alive.',
        flavor: 'Wounds close as if time itself runs backward.',
        rarity: 'uncommon',
        apply: (simulation) => {
            // Stackable: each pick adds more regen
            if (typeof GameConfig.GLOBAL_REGEN_RATE !== 'number') {
                GameConfig.GLOBAL_REGEN_RATE = 0;
            }
            GameConfig.GLOBAL_REGEN_RATE += 3;

            // Give surviving player agents an immediate small heal to showcase the effect
            const pool = simulation.pool;
            const count = pool.count;
            const health = pool.health;
            const faction = pool.faction;
            const type = pool.type;
            for (let i = 0; i < count; i++) {
                if (faction[i] !== GameConfig.FACTION_PLAYER) continue;
                const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
                const maxHealth = GameConfig.AGENT_HEALTH * typeStat.healthMult;
                health[i] = Math.min(health[i] + maxHealth * 0.1, maxHealth);
            }
        }
    },
    {
        id: 'scout_mutation',
        category: 'reinforcement',
        name: 'Scout Reinforcement',
        description: 'Add 100 Scouts to your swarm.',
        flavor: 'Speed over armor.',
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
                pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_SCOUT);
            }
        }
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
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
    },
    {
        id: 'scout_buff',
        category: 'mutation',
        name: 'Scout Protocol',
        description: 'All Scouts gain +50% speed.',
        flavor: 'Expedited reconnaissance.',
        rarity: 'uncommon',
        apply: (simulation) => {
            // This is applied via a runtime modifier in Combat/Flocking
            GameConfig.SCOUT_SPEED_BONUS = 1.5;
        }
    },
    
    {
        id: 'healing_unlock',
        category: 'mutation',
        name: 'Regenerative Symbiosis',
        description: 'Grant 20% of swarm Healing Aura: restores nearby allies every 3s.',
        flavor: 'Together, we endure.',
        rarity: 'rare',
        apply: (simulation) => {
            const pool = simulation.pool;
            const count = pool.count;
            const faction = pool.faction;
            const ability = pool.ability;
            
            let upgraded = 0;
            const targetPercent = 0.2;
            const targetCount = Math.floor(count * targetPercent);
            
            for (let i = 0; i < count && upgraded < targetCount; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER && ability[i] === GameConfig.ABILITY_NONE) {
                    ability[i] = GameConfig.ABILITY_HEALING_AURA;
                    upgraded++;
                }
            }
        }
    }
];