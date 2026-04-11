import { GameConfig } from '../config/GameConfig.js';

export class AgentPool {
    constructor(capacity = GameConfig.MAX_AGENTS) {
        this.capacity = capacity;
        this.count = 0;

        // Structure of Arrays (SoA) for cache locality and performance
        this.posX = new Float32Array(capacity);
        this.posY = new Float32Array(capacity);
        this.velX = new Float32Array(capacity);
        this.velY = new Float32Array(capacity);
        this.accX = new Float32Array(capacity);
        this.accY = new Float32Array(capacity);
        
        // Faction: 0 = Player, 1 = Enemy
        this.faction = new Uint8Array(capacity); 
        
        // Health
        this.health = new Float32Array(capacity);
        
        // Agent Type: 0 = Soldier, 1 = Scout, 2 = Tank, 3 = Bomber
        this.type = new Uint8Array(capacity);
        
        // Ability: 0 = None, 1 = Shockwave, 2 = Healing Aura
        this.ability = new Uint8Array(capacity);
        
        // Ability cooldown timer
        this.abilityTimer = new Float32Array(capacity);
    }

    add(x, y, faction = 0, type = GameConfig.AGENT_TYPE_SOLDIER, ability = 0) {
        if (this.count >= this.capacity) return -1;
        
        const i = this.count++;
        this.posX[i] = x;
        this.posY[i] = y;
        this.velX[i] = (Math.random() - 0.5) * 100;
        this.velY[i] = (Math.random() - 0.5) * 100;
        this.accX[i] = 0;
        this.accY[i] = 0;
        this.faction[i] = faction;
        this.type[i] = type;
        
        // Set ability based on type if not explicitly overridden
        if (type === GameConfig.AGENT_TYPE_CASTER) {
            this.ability[i] = GameConfig.ABILITY_SHOCKWAVE;
        } else if (type === GameConfig.AGENT_TYPE_HEALER) {
            this.ability[i] = GameConfig.ABILITY_HEALING_AURA;
        } else {
            this.ability[i] = ability;
        }

        this.abilityTimer[i] = 0;
        
        const typeStat = GameConfig.AGENT_TYPE_STATS[type];
        this.health[i] = GameConfig.AGENT_HEALTH * typeStat.healthMult;
        
        return i;
    }

    // Swap-remove to keep array packed
    remove(i) {
        const last = this.count - 1;
        if (i !== last) {
            this.posX[i] = this.posX[last];
            this.posY[i] = this.posY[last];
            this.velX[i] = this.velX[last];
            this.velY[i] = this.velY[last];
            this.accX[i] = this.accX[last];
            this.accY[i] = this.accY[last];
            this.faction[i] = this.faction[last];
            this.health[i] = this.health[last];
            this.type[i] = this.type[last];
            this.ability[i] = this.ability[last];
            this.abilityTimer[i] = this.abilityTimer[last];
        }
        this.count--;
    }

    setFromSnapshot(data) {
        const n = data.count;
        this.count = n;
        this.posX.set(data.posX.subarray(0, n));
        this.posY.set(data.posY.subarray(0, n));
        this.velX.set(data.velX.subarray(0, n));
        this.velY.set(data.velY.subarray(0, n));
        this.faction.set(data.faction.subarray(0, n));
        this.health.set(data.health.subarray(0, n));
        this.type.set(data.type.subarray(0, n));
        this.ability.set(data.ability.subarray(0, n));
        this.abilityTimer.set(data.abilityTimer.subarray(0, n));
    }

    clear() {
        this.count = 0;
    }
}

