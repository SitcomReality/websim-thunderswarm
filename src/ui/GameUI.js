import { GameConfig } from '../config/GameConfig.js';
import { UpgradeManager } from '../managers/UpgradeManager.js';
import { UpgradeUI } from './UpgradeUI.js';

export class GameUI {
    constructor(simulation, gameLoop) {
        this.simulation = simulation;
        this.gameLoop = gameLoop;
        
        this.upgradeManager = new UpgradeManager(simulation);
        this.upgradeUI = null;
        this.lastWaveNumber = -1; // Track which wave we showed upgrades for
        
        this.createUI();
    }

    createUI() {
        const container = document.getElementById('ui-layer');
        if (!container) return;

        // Init Upgrade UI Wrapper with interstitial callback
        this.upgradeUI = new UpgradeUI(document.body, this.upgradeManager, () => {
            this.gameLoop.resume();
        }, () => {
            this.prepareNextWave();
        });

        // Button Configs
        const commands = [
            { 
                label: 'Balanced', 
                action: () => this.setWeights(GameConfig.WEIGHT_ALIGNMENT, GameConfig.WEIGHT_COHESION, GameConfig.WEIGHT_SEPARATION),
                active: true
            },
            { 
                label: 'Rally', 
                action: () => this.setWeights(0.5, 3.0, 1.0),
                desc: 'High Cohesion'
            },
            { 
                label: 'Scatter', 
                action: () => this.setWeights(0.0, -2.0, 5.0),
                desc: 'Repel & Separate'
            },
            { 
                label: 'Flow', 
                action: () => this.setWeights(4.0, 0.5, 1.0),
                desc: 'High Alignment'
            },
            // Dev Tool: Force Upgrade
            {
                label: 'Mutate',
                action: () => this.triggerUpgrade(),
                desc: 'Force Level Up',
                dev: true
            }
        ];

        commands.forEach(cmd => {
            const btn = document.createElement('button');
            btn.textContent = cmd.label;
            btn.className = 'ui-btn';
            if (cmd.desc) btn.title = cmd.desc;
            if (cmd.dev) btn.style.borderColor = '#ffcc00'; // distinct style for dev button
            
            btn.onclick = () => {
                if (!cmd.dev) {
                    document.querySelectorAll('.ui-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                }
                cmd.action();
            };

            if (cmd.active) btn.classList.add('active');
            container.appendChild(btn);
        });

        // Add a stats display
        this.statsDiv = document.createElement('div');
        this.statsDiv.className = 'ui-stats';
        container.appendChild(this.statsDiv);
    }

    setWeights(a, c, s) {
        this.simulation.flocking.setWeights(a, c, s);
    }

    triggerUpgrade() {
        this.gameLoop.pause();
        this.upgradeUI.show();
    }

    prepareNextWave() {
        // This is called during the interstitial screen
        // Regenerate map and reset players
        this.simulation.regenerateMap();
        this.resetPlayerParticles();
    }

    resetPlayerParticles() {
        const pool = this.simulation.pool;
        
        // Remove all agents (player and enemy)
        pool.clear();
        
        // Spawn fresh player particles at left spawn zone
        const spawnCenterX = this.simulation.width * 0.15;
        const spawnCenterY = this.simulation.height * 0.5;
        const spawnRadius = 250;
        const targetPlayerCount = 1000;

        // If terrain helper is not available on SimulationBridge, fall back to simple random sampling
        for (let i = 0; i < targetPlayerCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()) * spawnRadius; // sqrt for more uniform circular density
            let x = spawnCenterX + Math.cos(angle) * r;
            let y = spawnCenterY + Math.sin(angle) * r;

            // Clamp to world bounds as a safety
            x = Math.max(0, Math.min(this.simulation.width - 1, x));
            y = Math.max(0, Math.min(this.simulation.height - 1, y));

            pool.add(x, y, GameConfig.FACTION_PLAYER, GameConfig.AGENT_TYPE_SOLDIER);
        }
    }

    update() {
        if (this.statsDiv && this.simulation.pool) {
            const waveState = this.simulation.getWaveState();

            // Compute live remaining enemies and players from the local pool
            const pool = this.simulation.pool;
            let liveEnemies = 0;
            let livePlayers = 0;
            for (let i = 0; i < pool.count; i++) {
                if (pool.faction[i] === GameConfig.FACTION_ENEMY) {
                    liveEnemies++;
                } else {
                    livePlayers++;
                }
            }

            const waveInfo = `Wave ${waveState.waveNumber} | Enemies: ${liveEnemies}/${waveState.maxEnemiesPerWave} | Players: ${livePlayers}`;
            this.statsDiv.textContent = `${waveInfo} | Total: ${this.simulation.pool.count}`;

            // Auto-trigger upgrade UI when wave completes
            if (waveState.waveNumber > this.lastWaveNumber && !waveState.waveActive && waveState.waveNumber > 0) {
                this.lastWaveNumber = waveState.waveNumber;
                this.triggerUpgrade();
            }
        }
    }
}