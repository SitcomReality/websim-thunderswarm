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
    }

    add(x, y, faction = 0) {
        if (this.count >= this.capacity) return -1;
        
        const i = this.count++;
        this.posX[i] = x;
        this.posY[i] = y;
        this.velX[i] = (Math.random() - 0.5) * 100;
        this.velY[i] = (Math.random() - 0.5) * 100;
        this.accX[i] = 0;
        this.accY[i] = 0;
        this.faction[i] = faction;
        
        return i;
    }

    clear() {
        this.count = 0;
    }
}