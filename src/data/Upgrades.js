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
            for(let i=0; i<count; i++) {
                if (simulation.pool.faction[i] === GameConfig.FACTION_PLAYER) {
                    health[i] *= 1.5;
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
            // Note: This requires updating Flocking perceptionSq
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
    }
];