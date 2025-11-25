import { AgentPool } from './AgentPool.js';
import { SpatialHash } from './SpatialHash.js';
import { Integrator } from './physics/Integrator.js';
import { Flocking } from './behaviors/Flocking.js';
import { Interaction } from './behaviors/Interaction.js';
import { GameConfig } from '../config/GameConfig.js';

export class Simulation {
    constructor() {
        this.width = GameConfig.WORLD_WIDTH;
        this.height = GameConfig.WORLD_HEIGHT;
        
        this.pool = new AgentPool();
        this.spatialHash = new SpatialHash(this.width, this.height, GameConfig.GRID_CELL_SIZE, this.pool.capacity);
        this.flocking = new Flocking();
        this.interaction = new Interaction();
        this.input = null; // Will be injected
        
        this.initTestSwarm();
    }

    setInput(input) {
        this.input = input;
    }

    initTestSwarm() {
        // Create a block of agents in the center
        const startX = this.width / 2;
        const startY = this.height / 2;
        const spread = 200;
        
        // Populate
        for (let i = 0; i < 1500; i++) {
            this.pool.add(
                startX + (Math.random() - 0.5) * spread,
                startY + (Math.random() - 0.5) * spread
            );
        }
    }

    update(dt) {
        // 1. Build Spatial Hash
        this.spatialHash.clear();
        for (let i = 0; i < this.pool.count; i++) {
            this.spatialHash.add(i, this.pool.posX[i], this.pool.posY[i]);
        }

        // 2. Apply Behaviors
        this.flocking.apply(this.pool, this.spatialHash);
        
        // 2b. Interaction
        if (this.input) {
            this.interaction.apply(this.pool, this.input);
        }

        // 3. Integrate Physics
        Integrator.update(this.pool, dt, this.width, this.height);
    }
}