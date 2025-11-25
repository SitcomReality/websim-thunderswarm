import { GameConfig } from '../config/GameConfig.js';

export const Upgrades = [
    {
        id: 'speed_1',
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
        name: 'Serrated Edges',
        description: 'Increase collision damage by 100%.',
        flavor: 'Touch is death.',
        rarity: 'rare',
        apply: (simulation) => {
            GameConfig.COLLISION_DAMAGE *= 2.0;
        }
    },
    {
        id: 'scout_mutation',
        name: 'Scout Strain',
        description: 'Convert 30% of swarm to Scouts: fast, fragile, and perceptive.',
        flavor: 'Speed over armor.',
        rarity: 'uncommon',
        apply: (simulation) => {
            const pool = simulation.pool;
            const count = pool.count;
            const faction = pool.faction;
            const type = pool.type;
            
            let converted = 0;
            const targetPercent = 0.3;
            const targetCount = Math.floor(count * targetPercent);
            
            for (let i = 0; i < count && converted < targetCount; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER && type[i] !== GameConfig.AGENT_TYPE_SCOUT) {
                    const oldType = type[i];
                    const oldStat = GameConfig.AGENT_TYPE_STATS[oldType];
                    const newStat = GameConfig.AGENT_TYPE_STATS[GameConfig.AGENT_TYPE_SCOUT];
                    
                    type[i] = GameConfig.AGENT_TYPE_SCOUT;
                    pool.health[i] = pool.health[i] * (newStat.healthMult / oldStat.healthMult);
                    converted++;
                }
            }
        }
    },
    {
        id: 'tank_mutation',
        name: 'Tank Evolution',
        description: 'Convert 20% of swarm to Tanks: slow, tanky, and devastating.',
        flavor: 'Become the shield.',
        rarity: 'uncommon',
        apply: (simulation) => {
            const pool = simulation.pool;
            const count = pool.count;
            const faction = pool.faction;
            const type = pool.type;
            
            let converted = 0;
            const targetPercent = 0.2;
            const targetCount = Math.floor(count * targetPercent);
            
            for (let i = 0; i < count && converted < targetCount; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER && type[i] !== GameConfig.AGENT_TYPE_TANK) {
                    const oldType = type[i];
                    const oldStat = GameConfig.AGENT_TYPE_STATS[oldType];
                    const newStat = GameConfig.AGENT_TYPE_STATS[GameConfig.AGENT_TYPE_TANK];
                    
                    type[i] = GameConfig.AGENT_TYPE_TANK;
                    pool.health[i] = pool.health[i] * (newStat.healthMult / oldStat.healthMult);
                    converted++;
                }
            }
        }
    },
    {
        id: 'bomber_mutation',
        name: 'Explosive Genesis',
        description: 'Convert 15% of swarm to Bombers: volatile and deadly.',
        flavor: 'When they touch, things die.',
        rarity: 'rare',
        apply: (simulation) => {
            const pool = simulation.pool;
            const count = pool.count;
            const faction = pool.faction;
            const type = pool.type;
            
            let converted = 0;
            const targetPercent = 0.15;
            const targetCount = Math.floor(count * targetPercent);
            
            for (let i = 0; i < count && converted < targetCount; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER && type[i] !== GameConfig.AGENT_TYPE_BOMBER) {
                    const oldType = type[i];
                    const oldStat = GameConfig.AGENT_TYPE_STATS[oldType];
                    const newStat = GameConfig.AGENT_TYPE_STATS[GameConfig.AGENT_TYPE_BOMBER];
                    
                    type[i] = GameConfig.AGENT_TYPE_BOMBER;
                    pool.health[i] = pool.health[i] * (newStat.healthMult / oldStat.healthMult);
                    converted++;
                }
            }
        }
    },
    {
        id: 'scout_buff',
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
        id: 'shockwave_unlock',
        name: 'Explosive Protocol',
        description: 'Grant 25% of swarm Shockwave: damages nearby enemies every 3s.',
        flavor: 'Every impact matters.',
        rarity: 'rare',
        apply: (simulation) => {
            const pool = simulation.pool;
            const count = pool.count;
            const faction = pool.faction;
            const ability = pool.ability;
            
            let upgraded = 0;
            const targetPercent = 0.25;
            const targetCount = Math.floor(count * targetPercent);
            
            for (let i = 0; i < count && upgraded < targetCount; i++) {
                if (faction[i] === GameConfig.FACTION_PLAYER && ability[i] === GameConfig.ABILITY_NONE) {
                    ability[i] = GameConfig.ABILITY_SHOCKWAVE;
                    upgraded++;
                }
            }
        }
    },
    
    {
        id: 'healing_unlock',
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