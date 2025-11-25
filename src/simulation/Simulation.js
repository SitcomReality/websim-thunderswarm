import { AgentPool } from './AgentPool.js';
import { SpatialHash } from './SpatialHash.js';
import { Integrator } from './physics/Integrator.js';
import { Flocking } from './behaviors/Flocking.js';
import { Interaction } from './behaviors/Interaction.js';
import { EnemyAI } from './behaviors/EnemyAI.js';
import { Combat } from './behaviors/Combat.js';
import { Collision } from './behaviors/Collision.js';
import { GameConfig } from '../config/GameConfig.js';
import { WaveManager } from './WaveManager.js';

export class Simulation {
    constructor() {
        this.width = GameConfig.WORLD_WIDTH;
        this.height = GameConfig.WORLD_HEIGHT;
        
        this.pool = new AgentPool();
        this.spatialHash = new SpatialHash(this.width, this.height, GameConfig.GRID_CELL_SIZE, this.pool.capacity);
        this.flocking = new Flocking();
        this.interaction = new Interaction();
        this.enemyAI = new EnemyAI();
        this.combat = new Combat();
        this.collision = new Collision();
        this.waveManager = new WaveManager(this);
        this.input = null;
        
        this.initTestSwarm();
        this.waveManager.startWave(); // Start first wave
    }

    setInput(input) {
        this.input = input;
    }

    initTestSwarm() {
        // Create a block of agents in the center
        const startX = this.width / 2;
        const startY = this.height / 2;
        const spread = 200;
        
        // Populate Players
        for (let i = 0; i < 1500; i++) {
            this.pool.add(
                startX + (Math.random() - 0.5) * spread,
                startY + (Math.random() - 0.5) * spread,
                GameConfig.FACTION_PLAYER
            );
        }

        // Populate Enemies (Ring or clusters)
        const enemyCount = 300;
        for (let i = 0; i < enemyCount; i++) {
            // Random point on edge of screen
            let ex, ey;
            if (Math.random() < 0.5) {
                ex = Math.random() < 0.5 ? 0 : this.width;
                ey = Math.random() * this.height;
            } else {
                ex = Math.random() * this.width;
                ey = Math.random() < 0.5 ? 0 : this.height;
            }

            this.pool.add(ex, ey, GameConfig.FACTION_ENEMY);
        }
    }

    update(dt) {
        // Update wave manager and capture wave completion state
        // (use update(dt) — updateWaveProgress() does not exist)
        let waveComplete = this.waveManager.update(dt);

        // 1. Build Spatial Hash
        this.spatialHash.clear();
        let playerCenterX = 0;
        let playerCenterY = 0;
        let playerCount = 0;

        const count = this.pool.count;
        const posX = this.pool.posX;
        const posY = this.pool.posY;
        const faction = this.pool.faction;

        for (let i = 0; i < count; i++) {
            this.spatialHash.add(i, posX[i], posY[i]);

            // Calculate player centroid for enemies to track
            if (faction[i] === GameConfig.FACTION_PLAYER) {
                playerCenterX += posX[i];
                playerCenterY += posY[i];
                playerCount++;
            }
        }

        if (playerCount > 0) {
            playerCenterX /= playerCount;
            playerCenterY /= playerCount;
        } else {
            // Fallback if players dead
            playerCenterX = this.width / 2;
            playerCenterY = this.height / 2;
        }

        // 2. Apply Behaviors
        this.flocking.apply(this.pool, this.spatialHash);
        this.enemyAI.apply(this.pool, playerCenterX, playerCenterY);
        this.combat.apply(this.pool, this.spatialHash);
        
        // 2b. Interaction
        if (this.input) {
            this.interaction.apply(this.pool, this.input, this.spatialHash);
        }

        // 2c. Resolve Collision (Pre-Integration to prevent stacking)
        this.collision.apply(this.pool, this.spatialHash);

        // 3. Integrate Physics
        Integrator.update(this.pool, dt, this.width, this.height);

        // 4. Resolve Deaths
        this.removeDeadAgents();

        // 5. Update wave manager (spawning)
        // If we already updated at the top, avoid double-updating; ensure waveComplete reflects final state
        waveComplete = this.waveManager.update(dt) || waveComplete;

        return { waveComplete, waveState: this.waveManager.getWaveState() };
    }

    removeDeadAgents() {
        const pool = this.pool;
        const health = pool.health;
        
        // Iterate and remove dead. 
        // We iterate forward, but if we remove an item, we must decrement i 
        // to check the swapped item that moved into the current slot.
        for (let i = 0; i < pool.count; i++) {
            if (health[i] <= 0) {
                pool.remove(i);
                i--; 
            }
        }
    }
}