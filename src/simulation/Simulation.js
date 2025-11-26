import { AgentPool } from './AgentPool.js';
import { SpatialHash } from './SpatialHash.js';
import { Integrator } from './physics/Integrator.js';
import { Flocking } from './behaviors/Flocking.js';
import { Interaction } from './behaviors/Interaction.js';
import { EnemyAI } from './behaviors/EnemyAI.js';
import { Combat } from './behaviors/Combat.js';
import { Collision } from './behaviors/Collision.js';
import { Terrain } from './Terrain.js';
import { GameConfig } from '../config/GameConfig.js';
import { WaveManager } from './WaveManager.js';
import { Abilities } from './behaviors/Abilities.js';
import { Density } from './behaviors/Density.js';

export class Simulation {
    constructor() {
        this.width = GameConfig.WORLD_WIDTH;
        this.height = GameConfig.WORLD_HEIGHT;
        
        this.pool = new AgentPool();
        this.terrain = new Terrain(this.width, this.height);
        this.spatialHash = new SpatialHash(this.width, this.height, GameConfig.GRID_CELL_SIZE, this.pool.capacity);
        this.flocking = new Flocking();
        this.interaction = new Interaction();
        this.enemyAI = new EnemyAI();
        this.combat = new Combat();
        this.collision = new Collision();
        this.abilities = new Abilities();
        this.density = new Density();
        this.waveManager = new WaveManager(this);
        this.input = null;
        
        // FX Event System
        this.maxEvents = 1000;
        this.eventBuffer = new Float32Array(this.maxEvents * 4); // [type, x, y, param]
        this.eventCount = 0;

        // Initial setup handled by wave manager now, but we need an initial map
        this.regenerateMap();
        this.waveManager.startWave(); 
    }

    addEvent(type, x, y, param = 0) {
        if (this.eventCount >= this.maxEvents) return;
        
        const idx = this.eventCount * 4;
        this.eventBuffer[idx] = type;
        this.eventBuffer[idx+1] = x;
        this.eventBuffer[idx+2] = y;
        this.eventBuffer[idx+3] = param;
        
        this.eventCount++;
    }

    getEvents() {
        if (this.eventCount === 0) return null;
        return this.eventBuffer.slice(0, this.eventCount * 4);
    }

    regenerateMap() {
        this.terrain.generate(Math.random());
        this.mapChanged = true;
    }

    setInput(input) {
        this.input = input;
    }

    update(dt) {
        // Clear events from previous frame
        this.eventCount = 0;

        this.mapChanged = false;
        // Advance wave logic once per frame; returns whether the current wave completed this frame
        const waveComplete = this.waveManager.update(dt);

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
        this.enemyAI.apply(this.pool, playerCenterX, playerCenterY, this.terrain);
        this.combat.apply(this.pool, this.spatialHash, this);
        this.abilities.apply(this.pool, this.spatialHash, this);
        
        // 2b. Interaction
        if (this.input) {
            this.interaction.apply(this.pool, this.input, this.spatialHash);
        }

        // 2c. Density resolution to break up overcrowded cells
        this.density.apply(this.pool, this.spatialHash);

        // 2d. Resolve Collision (Pre-Integration to prevent stacking)
        this.collision.apply(this.pool, this.spatialHash);

        // 3. Integrate Physics
        Integrator.update(this.pool, dt, this.width, this.height, this.terrain);

        // 4. Resolve Deaths
        this.removeDeadAgents();

        // 5. Return wave state
        const waveState = this.waveManager.getWaveState();
        const events = this.getEvents();

        return { 
            waveComplete,
            waveState,
            mapChanged: this.mapChanged,
            events: events
        };
    }

    updateWaveProgress() {
        // Kept for backward compatibility; no longer used by main loop
        return false;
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