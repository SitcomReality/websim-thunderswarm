import { Simulation } from '../simulation/Simulation.js';
import { GameConfig } from '../config/GameConfig.js';
import { Upgrades } from '../data/Upgrades.js';

let simulation = null;

console.log('[Worker] Script loaded');

self.onmessage = (e) => {
    const { type, payload } = e.data;
    console.log('[Worker] Received:', type, payload);

    try {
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
    } catch (err) {
        console.error('[Worker] Error:', err);
        self.postMessage({ type: 'ERROR', payload: { message: err.toString() } });
    }
};

function init(config) {
    console.log('[Worker] Initializing with config:', config);
    
    // Override config with main thread values
    if (config.width) GameConfig.WORLD_WIDTH = config.width;
    if (config.height) GameConfig.WORLD_HEIGHT = config.height;

    console.log('[Worker] GameConfig dimensions:', GameConfig.WORLD_WIDTH, GameConfig.WORLD_HEIGHT);

    try {
        simulation = new Simulation();
        console.log('[Worker] Simulation created, pool count:', simulation.pool.count);
        
        sendState();
        sendTerrain();
        console.log('[Worker] Initial state and terrain sent');
    } catch (err) {
        console.error('[Worker] Simulation creation failed:', err);
        throw err;
    }
}

function step(dt, input) {
    if (input) simulation.setInput(input);
    
    const result = simulation.update(dt);
    
    sendState(result);
    if (result.mapChanged) {
        sendTerrain();
    }
}

function sendTerrain() {
    const terrain = simulation.terrain;
    console.log('[Worker] Sending terrain:', terrain.cols, 'x', terrain.rows);
    
    self.postMessage({
        type: 'TERRAIN',
        payload: {
            cols: terrain.cols,
            rows: terrain.rows,
            cellSize: terrain.cellSize,
            grid: terrain.grid
        }
    });
}

function sendState(updateResult = {}) {
    const pool = simulation.pool;
    const waveState = updateResult.waveState || simulation.waveManager.getWaveState();

    console.log('[Worker] Sending state: pool.count=', pool.count, 'waveState=', waveState);

    self.postMessage({
        type: 'RENDER',
        payload: {
            count: pool.count,
            posX: pool.posX.slice(0, pool.count),
            posY: pool.posY.slice(0, pool.count),
            velX: pool.velX.slice(0, pool.count),
            velY: pool.velY.slice(0, pool.count),
            faction: pool.faction.slice(0, pool.count),
            health: pool.health.slice(0, pool.count),
            waveComplete: updateResult.waveComplete,
            waveState: waveState
        }
    });
}

function applyUpgrade(id) {
    const upgrade = Upgrades.find(u => u.id === id);
    if (upgrade) {
        upgrade.apply(simulation);
    }
}

function setWeights({ align, cohesion, separation }) {
    simulation.flocking.setWeights(align, cohesion, separation);
}