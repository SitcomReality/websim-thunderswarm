import { AgentPool } from '../simulation/AgentPool.js';
import { GameConfig } from '../config/GameConfig.js';

export class SimulationBridge {
    constructor() {
        this.worker = new Worker(new URL('../worker/SimulationWorker.js', import.meta.url), { type: 'module' });
        
        // Local pool for renderer
        this.pool = new AgentPool();
        this.terrainData = null; // Store locally if needed, but mainly pass to renderer

        // Flow control
        this.isBusy = false;
        this.accumulatedTime = 0;
        
        // Shim flocking object so UI can set weights
        this.flocking = {
            setWeights: (a, c, s) => {
                this.worker.postMessage({
                    type: 'SET_WEIGHTS',
                    payload: { align: a, cohesion: c, separation: s }
                });
            }
        };

        this.input = null;

        this.worker.onmessage = (e) => {
            const { type, payload } = e.data;
            if (type === 'RENDER') {
                this.pool.setFromSnapshot(payload);
                this.waveState = payload.waveState;
                this.waveComplete = payload.waveComplete;
                this.isBusy = false;
            } else if (type === 'TERRAIN') {
                this.terrainData = payload;
                if (this.onTerrainUpdate) this.onTerrainUpdate(payload);
            }
        };

        // Init worker with correct dimensions
        this.worker.postMessage({
            type: 'INIT',
            payload: {
                width: GameConfig.WORLD_WIDTH,
                height: GameConfig.WORLD_HEIGHT
            }
        });
    }

    setInput(input) {
        this.input = input;
    }

    update(dt) {
        // Accumulate time to handle frame skipping if worker is busy
        this.accumulatedTime += dt;

        // Prevent spiral of death: if worker is too slow, don't queue more updates.
        // Wait until it's done.
        if (this.isBusy) {
            return;
        }

        // Cap accumulated time to avoid physics explosion after a long freeze
        if (this.accumulatedTime > 0.1) this.accumulatedTime = 0.1;

        // Serialize Input
        let inputState = null;
        if (this.input) {
            inputState = {
                x: this.input.x,
                y: this.input.y,
                isDown: this.input.isDown,
                isRightDown: this.input.isRightDown
            };
        }

        this.worker.postMessage({
            type: 'UPDATE',
            payload: {
                dt: this.accumulatedTime,
                input: inputState
            }
        });

        this.isBusy = true;
        this.accumulatedTime = 0;
    }

    // Called by UpgradeManager
    applyUpgradeId(id) {
        this.worker.postMessage({
            type: 'UPGRADE',
            payload: { id }
        });
    }

    getWaveState() {
        return this.waveState || { waveNumber: 0, enemiesSpawnedThisWave: 0, maxEnemiesPerWave: 0, waveActive: false };
    }

    setTerrainHandler(callback) {
        this.onTerrainUpdate = callback;
    }
}