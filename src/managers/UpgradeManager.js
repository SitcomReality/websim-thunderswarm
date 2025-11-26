import { Upgrades } from '../data/Upgrades.js';

export class UpgradeManager {
    constructor(simulationBridge) {
        this.simulationBridge = simulationBridge;
    }

    getRandomUpgrades(count = 3, category = null) {
        // Filter by category if provided
        let pool = Upgrades;
        if (category) {
            pool = Upgrades.filter(u => u.category === category);
        }

        // Simple random selection
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    applyUpgrade(upgrade) {
        console.log(`Applying upgrade: ${upgrade.name}`);
        // Instead of upgrade.apply(sim), we tell the bridge
        if (this.simulationBridge.applyUpgradeId) {
            this.simulationBridge.applyUpgradeId(upgrade.id);
        } else {
            // Fallback for non-worker (if ever needed)
            upgrade.apply(this.simulationBridge);
        }
    }
}