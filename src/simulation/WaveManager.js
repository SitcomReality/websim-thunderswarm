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
        this.respawnPlayerParticles();

        // Ensure at least one enemy spawns immediately to kick off the wave
        // This avoids situations where a new wave starts but no enemies ever appear
        if (this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
            this.spawnEnemy();
        }
    }

    respawnPlayerParticles() {
        const pool = this.simulation.pool;
        let playerCount = 0;
        
        // Count existing players
        for (let i = 0; i < pool.count; i++) {
            if (pool.faction[i] === GameConfig.FACTION_PLAYER) {
                playerCount++;
            }
        }

        // Target population
        const targetPlayerCount = 1000;
        
        // If it's the first wave (playerCount 0) or we are low, replenish
        if (playerCount < 500) {
            const respawnCount = targetPlayerCount - playerCount;
            
            // Spawn on LEFT side (15% width)
            const spawnCenterX = this.simulation.width * 0.15;
            const spawnCenterY = this.simulation.height * 0.5;
            const spawnRadius = 250;

            for (let i = 0; i < respawnCount; i++) {
                const pos = this.simulation.terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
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
            return;
        }

        // Spawn enemies at spawnRate
        if (this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
            this.spawnTimer += dt;
            const spawnInterval = 1.0 / this.spawnRate;

            while (this.spawnTimer >= spawnInterval && this.enemiesSpawnedThisWave < this.maxEnemiesPerWave) {
                this.spawnEnemy();
                this.enemiesSpawnedThisWave++;
                this.spawnTimer -= spawnInterval;
            }
        }
    }

    spawnEnemy() {
        // Spawn on RIGHT side (85% width)
        const spawnCenterX = this.simulation.width * 0.85;
        const spawnCenterY = this.simulation.height * 0.5;
        const spawnRadius = 250;

        const pos = this.simulation.terrain.getRandomOpenPoint(spawnCenterX, spawnCenterY, spawnRadius);
        this.simulation.pool.add(pos.x, pos.y, GameConfig.FACTION_ENEMY, GameConfig.AGENT_TYPE_SOLDIER);

        // Increment spawned counter here to keep all spawn paths consistent
        this.enemiesSpawnedThisWave = (this.enemiesSpawnedThisWave || 0) + 1;
    }

    updateWaveProgress() {
        // Count remaining enemies
        const pool = this.simulation.pool;
        let enemyCount = 0;

        for (let i = 0; i < pool.count; i++) {
            if (pool.faction[i] === GameConfig.FACTION_ENEMY) {
                enemyCount++;
            }
        }

        // If all spawned and all killed, wave is complete
        if (this.enemiesSpawnedThisWave >= this.maxEnemiesPerWave && enemyCount === 0) {
            this.waveActive = false;
            this.delayTimer = 0;
            return true; // Signal wave complete for UI/upgrade trigger
        }

        return false;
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