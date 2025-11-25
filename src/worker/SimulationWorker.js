import { Simulation } from '../simulation/Simulation.js';
import { GameConfig } from '../config/GameConfig.js';
import { Upgrades } from '../data/Upgrades.js';

let simulation = null;

self.onmessage = (e) => {
    const { type, payload } = e.data;

    switch (type) {
        case 'INIT':
            init(payload);
            break;
        case 'UPDATE':
            if (simulation) step(payload.dt, payload.input);
            break;
        case 'UPGRADE':
            if (simulation) applyUpgrade(payload.id);
            break;
        case 'SET_WEIGHTS':
            if (simulation) setWeights(payload);
            break;
    }
};

function init(config) {
    // Override config with main thread values (e.g. screen size)
    if (config.width) GameConfig.WORLD_WIDTH = config.width;
    if (config.height) GameConfig.WORLD_HEIGHT = config.height;

    simulation = new Simulation();
    
    // Initial sync
    sendState();
}

function step(dt, input) {
    if (input) simulation.setInput(input);
    
    const result = simulation.update(dt);
    sendState(result);
}

function sendState(updateResult = {}) {
    const pool = simulation.pool;
    
    self.postMessage({
        type: 'RENDER',
        payload: {
            count: pool.count,
            posX: pool.posX,
            posY: pool.posY,
            velX: pool.velX,
            velY: pool.velY,
            faction: pool.faction,
            health: pool.health,
            waveComplete: updateResult.waveComplete,
            waveState: updateResult.waveState
        }
    });
}

function applyUpgrade(id) {
    const upgrade = Upgrades.find(u => u.id === id);
    if (upgrade) {
        upgrade.apply(simulation);
        // Sync vital config back to main if needed, 
        // but for now visual artifacts are acceptable or we assume config is static on main.
    }
}

function setWeights({ align, cohesion, separation }) {
    simulation.flocking.setWeights(align, cohesion, separation);
}