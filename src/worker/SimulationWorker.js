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
    sendTerrain(); // Send initial map
}

function step(dt, input) {
    if (input) simulation.setInput(input);
    
    const result = simulation.update(dt);
    
    // Check if wave changed or map regenerated (rudimentary check)
    // Ideally Simulation returns a flag if map changed. 
    // For now, let's assume if wave number changed in waveState, we might need to resend, 
    // but actually WaveManager calls regenerateMap() at start of wave.
    // Let's rely on explicit flag in result or just send it if waveActive changed to true?
    // Safer: Simulation.update returns 'mapChanged' flag.
    
    sendState(result);
    if (result.mapChanged) {
        sendTerrain();
    }
}

function sendTerrain() {
    const terrain = simulation.terrain;
    // We clone the grid to avoid transfer issues if we don't want to transfer ownership,
    // or just send as copy.
    self.postMessage({
        type: 'TERRAIN',
        payload: {
            cols: terrain.cols,
            rows: terrain.rows,
            cellSize: terrain.cellSize,
            grid: terrain.grid // Uint8Array
        }
    });
}

function sendState(updateResult = {}) {
    const pool = simulation.pool;

    // Ensure we always include a current waveState (fall back to simulation.waveManager)
    const waveState = updateResult.waveState || (simulation && simulation.waveManager ? simulation.waveManager.getWaveState() : undefined);
    const waveComplete = (typeof updateResult.waveComplete !== 'undefined') ? updateResult.waveComplete : false;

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
            waveComplete: waveComplete,
            waveState: waveState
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