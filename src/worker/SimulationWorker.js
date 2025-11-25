import { Simulation } from '../simulation/Simulation.js';
import { GameConfig } from '../config/GameConfig.js';
import { Upgrades } from '../data/Upgrades.js';

let simulation = null;

self.addEventListener('error', (e) => {
    // Log detailed error info inside the worker
    console.error('[Worker] Uncaught error:', e.message, 'at', e.filename, ':', e.lineno, ':', e.colno);
    if (e.error && e.error.stack) {
        console.error('[Worker] Stack:', e.error.stack);
    }

    // Forward error details to main thread
    self.postMessage({
        type: 'ERROR',
        payload: {
            message: e.message,
            filename: e.filename,
            lineno: e.lineno,
            colno: e.colno
        }
    });

    // Prevent default to avoid duplicate generic error events in some browsers
    e.preventDefault();
});

self.onmessage = (e) => {
    const { type, payload } = e.data;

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
            case 'REGENERATE_MAP':
                if (simulation) {
                    try {
                        simulation.regenerateMap();
                        // Push updated terrain to main thread immediately
                        sendTerrain();
                    } catch (err) {
                        console.error('[Worker] Regenerate map failed:', err);
                        self.postMessage({ type: 'ERROR', payload: { message: `Regenerate map failed: ${err.message}` } });
                    }
                }
                break;
            case 'START_NEXT_WAVE':
                if (simulation) {
                    simulation.waveManager.startWave();
                    // Send new map AND new state (respawned players)
                    sendTerrain();
                    sendState();
                }
                break;
        }
    } catch (err) {
        console.error('[Worker] Error:', err);
        self.postMessage({ type: 'ERROR', payload: { message: err.toString() } });
    }
};

function init(config) {
    // Override config with main thread values
    if (config.width) GameConfig.WORLD_WIDTH = config.width;
    if (config.height) GameConfig.WORLD_HEIGHT = config.height;

    try {
        simulation = new Simulation();
        
        sendState();
        sendTerrain();
    } catch (err) {
        console.error('[Worker] Simulation creation failed:', err);
        self.postMessage({ type: 'ERROR', payload: { message: `Simulation init failed: ${err.message}` } });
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

    const gridSlice = terrain.grid.slice(); 

    self.postMessage({
        type: 'TERRAIN',
        payload: {
            cols: terrain.cols,
            rows: terrain.rows,
            cellSize: terrain.cellSize,
            grid: gridSlice
        }
    }, [gridSlice.buffer]);
}

function sendState(updateResult = {}) {
    const pool = simulation.pool;
    const count = pool.count;
    const waveState = updateResult.waveState || simulation.waveManager.getWaveState();

    const posX = pool.posX.slice(0, count);
    const posY = pool.posY.slice(0, count);
    const velX = pool.velX.slice(0, count);
    const velY = pool.velY.slice(0, count);
    const faction = pool.faction.slice(0, count);
    const health = pool.health.slice(0, count);
    const type = pool.type.slice(0, count);
    const ability = pool.ability.slice(0, count);
    const abilityTimer = pool.abilityTimer.slice(0, count);

    const events = updateResult.events;

    const data = {
        count: count,
        posX, posY, velX, velY, faction, health, type, ability, abilityTimer,
        waveComplete: updateResult.waveComplete,
        waveState: waveState,
        events: events
    };

    const transfers = [
        posX.buffer, 
        posY.buffer, 
        velX.buffer, 
        velY.buffer, 
        faction.buffer, 
        health.buffer,
        type.buffer,
        ability.buffer,
        abilityTimer.buffer
    ];

    if (events) {
        transfers.push(events.buffer);
    }

    self.postMessage({
        type: 'RENDER',
        payload: data
    }, transfers);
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