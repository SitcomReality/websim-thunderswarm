import { GameConfig } from '../config/GameConfig.js';
import { UpgradeModal } from './UpgradeModal.js';
import { UpgradePool } from '../simulation/upgrades/UpgradePool.js';

export class GameUI {
    constructor(simulation) {
        this.simulation = simulation;
        this.upgradeModal = new UpgradeModal();
        this.upgradePool = new UpgradePool();
        this.waveCount = 0;
        this.dnaPoints = 0;
        this.createUI();
    }

    createUI() {
        const container = document.getElementById('ui-layer');
        if (!container) return;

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
            {
                label: 'Chaos',
                action: () => this.setWeights(0.0, 0.0, 0.0),
                desc: 'No Rules'
            },
            {
                label: 'Upgrade',
                action: () => this.showUpgradeScreen(),
                desc: 'Choose an upgrade'
            }
        ];

        commands.forEach(cmd => {
            const btn = document.createElement('button');
            btn.textContent = cmd.label;
            btn.className = 'ui-btn';
            if (cmd.desc) btn.title = cmd.desc;
            
            btn.onclick = () => {
                // Visual feedback
                if (cmd.label !== 'Upgrade') {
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

    showUpgradeScreen() {
        const cards = this.upgradePool.draw(3);
        this.upgradeModal.show(cards, (upgrade) => {
            upgrade.apply(GameConfig);
            this.waveCount++;
        });
    }

    update() {
        // Update stats if needed (e.g. agent count)
        if (this.statsDiv && this.simulation.pool) {
            this.statsDiv.textContent = `Agents: ${this.simulation.pool.count} | Wave: ${this.waveCount}`;
        }
    }
}