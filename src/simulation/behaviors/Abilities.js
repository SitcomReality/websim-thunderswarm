import { GameConfig } from '../../config/GameConfig.js';

export class Abilities {
    constructor() {
        this.shockwaveRadius = 100;
        this.shockwaveDamage = 15;
        this.healingAuraRadius = 120;
        this.healingAuraAmount = 2;
        this.abilityCooldown = 3.0; // seconds between ability uses
    }

    apply(pool, spatialHash, simulation) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const health = pool.health;
        const faction = pool.faction;
        const type = pool.type;
        const ability = pool.ability;
        const abilityTimer = pool.abilityTimer;

        // Decrement timers
        for (let i = 0; i < count; i++) {
            if (abilityTimer[i] > 0) {
                abilityTimer[i] -= GameConfig.TIME_STEP;
            }
        }

        // Apply abilities
        for (let i = 0; i < count; i++) {
            if (ability[i] === 0) continue; // No ability
            if (abilityTimer[i] > 0) continue; // On cooldown

            const currentX = posX[i];
            const currentY = posY[i];
            const currentFaction = faction[i];

            if (ability[i] === GameConfig.ABILITY_SHOCKWAVE) {
                this.applyShockwave(pool, spatialHash, i, currentX, currentY, currentFaction, simulation);
                abilityTimer[i] = this.abilityCooldown;
            } else if (ability[i] === GameConfig.ABILITY_HEALING_AURA) {
                this.applyHealingAura(pool, spatialHash, i, currentX, currentY, currentFaction, simulation);
                abilityTimer[i] = this.abilityCooldown;
            }
        }

        // Passive global regeneration (mutation-driven)
        if (GameConfig.GLOBAL_REGEN_RATE > 0) {
            const regenPerStep = GameConfig.GLOBAL_REGEN_RATE * GameConfig.TIME_STEP;
            for (let i = 0; i < count; i++) {
                if (faction[i] !== GameConfig.FACTION_PLAYER) continue;
                const typeStat = GameConfig.AGENT_TYPE_STATS[type[i]];
                const maxHealth = GameConfig.AGENT_HEALTH * typeStat.healthMult;
                if (health[i] <= 0 || health[i] >= maxHealth) continue;
                health[i] = Math.min(health[i] + regenPerStep, maxHealth);
            }
        }
    }

    applyShockwave(pool, spatialHash, agentIdx, x, y, faction, simulation) {
        const health = pool.health;
        const posX = pool.posX;
        const posY = pool.posY;
        const agentFaction = pool.faction;
        const rSq = this.shockwaveRadius * this.shockwaveRadius;

        if (simulation) {
            simulation.addEvent(GameConfig.FX_EVENT_SHOCKWAVE, x, y, this.shockwaveRadius);
        }

        // Query nearby agents
        const callback = (otherIdx) => {
            if (otherIdx === agentIdx) return;
            if (agentFaction[otherIdx] === faction) return; // Only damage enemies

            const dx = posX[otherIdx] - x;
            const dy = posY[otherIdx] - y;
            const dSq = dx * dx + dy * dy;

            if (dSq < rSq) {
                health[otherIdx] -= this.shockwaveDamage;
            }
        };

        spatialHash.query(x, y, this.shockwaveRadius, callback);
    }

    applyHealingAura(pool, spatialHash, agentIdx, x, y, faction, simulation) {
        const health = pool.health;
        const type = pool.type;
        const posX = pool.posX;
        const posY = pool.posY;
        const agentFaction = pool.faction;
        const rSq = this.healingAuraRadius * this.healingAuraRadius;

        if (simulation) {
            simulation.addEvent(GameConfig.FX_EVENT_HEAL_AREA, x, y, this.healingAuraRadius);
        }

        // Query nearby allies
        const callback = (otherIdx) => {
            if (otherIdx === agentIdx) return;
            if (agentFaction[otherIdx] !== faction) return; // Only heal allies

            const dx = posX[otherIdx] - x;
            const dy = posY[otherIdx] - y;
            const dSq = dx * dx + dy * dy;

            if (dSq < rSq) {
                const typeStat = GameConfig.AGENT_TYPE_STATS[type[otherIdx]];
                const maxHealth = GameConfig.AGENT_HEALTH * typeStat.healthMult;
                health[otherIdx] = Math.min(health[otherIdx] + this.healingAuraAmount, maxHealth);
            }
        };

        spatialHash.query(x, y, this.healingAuraRadius, callback);
    }
}