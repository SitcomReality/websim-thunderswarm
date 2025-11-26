import { GameConfig } from '../config/GameConfig.js';

export class WaveManager {
    constructor(simulation) {
        this.simulation = simulation;
        this.waveNumber = 0;
        this.enemiesRemainingInWave = 0;
        this.enemiesSpawnedThisWave = 0;
        this.maxEnemiesPerWave = 50;
        this.spawnRate = 10; // enemies per second
        this.spawnTimer = 0;
        this.waveActive = false;
        this.waveDelay = 2.0; // seconds before next wave starts after wave cleared
        this.delayTimer = 0;
    }

    startWave() {
        this.waveNumber++;
        
        // Generate new terrain for the wave
        this.simulation.regenerateMap();
        
        // Scale difficulty: more enemies, higher stats, faster spawn
        this.maxEnemiesPerWave = 50 + (this.waveNumber - 1) * 10;
        this.spawnRate = 10 + (this.waveNumber - 1) * 2;

        this.enemiesRemainingInWave = this.maxEnemiesPerWave;
        this.enemiesSpawnedThisWave = 0;
        this.spawnTimer = 0;
        this.waveActive = true;
        this.delayTimer = 0;

        // Respawn player particles if depleted
        this.respawnPlayerParticles(true);

        // Ensure at least one enemy spawns immediately to kick off the wave
        // This avoids situations where a new wave starts but no enemies ever appear
        if (this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
            this.spawnEnemy();
        }
    }

    respawnPlayerParticles(forceReset = false) {
        const pool = this.simulation.pool;
        
        if (forceReset) {
            // Remove any remaining enemies, but keep surviving player units (carry-over)
            for (let i = 0; i < pool.count; i++) {
                if (pool.faction[i] === GameConfig.FACTION_ENEMY) {
                    pool.remove(i);
                    i--;
                }
            }
        }
        
        let playerCount = 0;
        
        // Count existing players (these are carried over wave-to-wave)
        for (let i = 0; i < pool.count; i++) {
            if (pool.faction[i] === GameConfig.FACTION_PLAYER) {
                playerCount++;
            }
        }

        // Target baseline population for a fresh swarm
        const targetPlayerCount = 1000;
        
        // If there are no players at all (first wave or total wipe), create the base swarm.
        // Otherwise, we do NOT top up; we just carry over survivors + any reinforcements already added.
        let respawnCount = 0;
        if (playerCount === 0) {
            respawnCount = targetPlayerCount;
        }

        // Define spawn zone parameters
        const spawnCenterX = this.simulation.width * 0.15;
        const spawnCenterY = this.simulation.height * 0.5;
        const spawnRadius = 250;
        const terrain = this.simulation.terrain;

        // Reposition existing player units to the spawn area if they survived the last wave
        if (forceReset && playerCount > 0) {
            for (let i = 0; i < pool.count; i++) {
                if (pool.faction[i] === GameConfig.FACTION_PLAYER) {
                    const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
                    pool.posX[i] = pos.x;
                    pool.posY[i] = pos.y;
                    pool.velX[i] = 0;
                    pool.velY[i] = 0;
                    pool.accX[i] = 0;
                    pool.accY[i] = 0;
                }
            }
        }

        if (respawnCount > 0) {
            // Spawn on LEFT side (15% width)
            
            for (let i = 0; i < respawnCount; i++) {
                const pos = terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
                pool.add(pos.x, pos.y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_SOLDIER);
            }
        }
    }

    update(dt) {
        if (!this.waveActive) {
            // Between waves, check if we should start next
            this.delayTimer += dt;
            if (this.delayTimer >= this.waveDelay) {
                this.startWave();
            }
            return false; // No active wave, not complete this frame
        }

        // Spawn enemies at spawnRate
        if (this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
            this.spawnTimer += dt;
            const spawnInterval = 1.0 / this.spawnRate;

            while (this.spawnTimer >= spawnInterval && this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
                this.spawnEnemy();
                this.spawnTimer -= spawnInterval;
            }
        }

        // Wave completion check (inlined former updateWaveProgress)
        const pool = this.simulation.pool;
        let enemyCount = 0;

        for (let i = 0; i < pool.count; i++) {
            if (pool.faction[i] === GameConfig.FACTION_ENEMY) {
                enemyCount++;
            }
        }

        if (this.enemiesSpawnedThisWave >= this.maxEnemiesPerWave && enemyCount === 0) {
            this.waveActive = false;
            this.delayTimer = 0;
            return true; // Wave completed this frame
        }

        return false;
    }

    spawnEnemy() {
        // Spawn on RIGHT side (85% width)
        const spawnCenterX = this.simulation.width * 0.85;
        const spawnCenterY = this.simulation.height * 0.5;
        const spawnRadius = 250;

        const pos = this.simulation.terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
        this.simulation.pool.add(pos.x, pos.y, GameConfig.FACTION_ENEMY, GameConfig.AGENT_TYPE_SOLDIER);

        // Increment spawned counter here to keep all spawn paths consistent
        this.enemiesSpawnedThisWave++;
    }

    getWaveState() {
        return {
            waveNumber: this.waveNumber,
            enemiesSpawnedThisWave: this.enemiesSpawnedThisWave,
            maxEnemiesPerWave: this.maxEnemiesPerWave,
            waveActive: this.waveActive
        };
    }
}