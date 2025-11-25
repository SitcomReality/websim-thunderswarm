import { Upgrades } from '../data/Upgrades.js';

export class UpgradeManager {
    constructor(simulation) {
        this.simulation = simulation;
    }

    getRandomUpgrades(count = 3) {
        // Simple random selection
        const shuffled = [...Upgrades].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    applyUpgrade(upgrade) {
        console.log(`Applying upgrade: ${upgrade.name}`);
        upgrade.apply(this.simulation);
    }
}