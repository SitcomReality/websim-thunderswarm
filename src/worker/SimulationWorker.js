import { Simulation } from '../simulation/Simulation.js';
import { GameConfig } from '../config/GameConfig.js';
import { Upgrades } from '../data/Upgrades.js';
import { WorkerMessenger } from './WorkerMessenger.js';

let simulation = null;
let messenger  = null;

self.addEventListener('error', (e) => {
    console.error('[Worker] Uncaught error:', e.message, 'at', e.filename, ':', e.lineno, ':', e.colno);
    if (e.error && e.error.stack) {
        console.error('[Worker] Stack:', e.error.stack);
    }
    self.postMessage({
        type: 'ERROR',
        payload: { message: e.message, filename: e.filename, lineno: e.lineno, colno: e.colno }
    });
    e.preventDefault();
});

self.onmessage = (e) => {
    const { type, payload, returnBuffers } = e.data;

    try {
        switch (type) {
            case 'INIT':
                init(payload);
                break;
            case 'UPDATE':
                // Main thread returns the previously transferred typed-array buffers
                // so the worker can reuse them for the next sendState() call.
                if (messenger && returnBuffers) {
                    messenger.receiveReturnedBuffers(returnBuffers);
                }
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
                        messenger.sendTerrain();
                    } catch (err) {
                        console.error('[Worker] Regenerate map failed:', err);
                        self.postMessage({ type: 'ERROR', payload: { message: `Regenerate map failed: ${err.message}` } });
                    }
                }
                break;
            case 'START_NEXT_WAVE':
                if (simulation) {
                    simulation.waveManager.startWave();
                    messenger.sendTerrain();
                    messenger.sendState();
                }
                break;
        }
    } catch (err) {
        console.error('[Worker] Error:', err);
        self.postMessage({ type: 'ERROR', payload: { message: err.toString() } });
    }
};

function init(config) {
    if (config.width)  GameConfig.WORLD_WIDTH  = config.width;
    if (config.height) GameConfig.WORLD_HEIGHT = config.height;

    try {
        simulation = new Simulation();
        messenger  = new WorkerMessenger(simulation);

        messenger.sendState();
        messenger.sendTerrain();
    } catch (err) {
        console.error('[Worker] Simulation creation failed:', err);
        self.postMessage({ type: 'ERROR', payload: { message: `Simulation init failed: ${err.message}` } });
        throw err;
    }
}

function step(dt, input) {
    if (input) simulation.setInput(input);

    const result = simulation.update(dt);

    messenger.sendState(result);
    if (result.mapChanged) {
        messenger.sendTerrain();
    }
}

function applyUpgrade(id) {
    const upgrade = Upgrades.find(u => u.id === id);
    if (upgrade) upgrade.apply(simulation);
}

function setWeights({ align, cohesion, separation }) {
    simulation.flocking.setWeights(align, cohesion, separation);
}