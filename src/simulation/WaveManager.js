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

        // If player count is below 100, respawn to 300
        const targetPlayerCount = 300;
        if (playerCount < 100) {
            const respawnCount = targetPlayerCount - playerCount;
            const startX = this.simulation.width / 2;
            const startY = this.simulation.height / 2;
            const spread = 200;

            for (let i = 0; i < respawnCount; i++) {
                pool.add(
                    startX + (Math.random() - 0.5) * spread,
                    startY + (Math.random() - 0.5) * spread,
                    GameConfig.FACTION_PLAYER
                );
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
        // Random edge of screen
        let ex, ey;
        if (Math.random() < 0.5) {
            ex = Math.random() < 0.5 ? 0 : this.simulation.width;
            ey = Math.random() * this.simulation.height;
        } else {
            ex = Math.random() * this.simulation.width;
            ey = Math.random() < 0.5 ? 0 : this.simulation.height;
        }

        this.simulation.pool.add(ex, ey, GameConfig.FACTION_ENEMY);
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