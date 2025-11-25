import { AgentPool } from '../simulation/AgentPool.js';
import { GameConfig } from '../config/GameConfig.js';

export class SimulationBridge {
    constructor() {
        console.log('[Bridge] Creating worker...');
        this.worker = new Worker(new URL('../worker/SimulationWorker.js', import.meta.url), { type: 'module' });
        
        this.pool = new AgentPool();
        this.terrainData = null;

        this.isBusy = false;
        this.accumulatedTime = 0;
        
        this.flocking = {
            setWeights: (a, c, s) => {
                this.worker.postMessage({
                    type: 'SET_WEIGHTS',
                    payload: { align: a, cohesion: c, separation: s }
                });
            }
        };

        this.input = null;

        this.worker.onerror = (err) => {
            // Enhanced error logging for worker failures
            console.error('[Bridge] Worker error (raw event):', err);

            const msg = err.message || '(no message)';
            const filename = err.filename || '(no filename)';
            const lineno = typeof err.lineno === 'number' ? err.lineno : '(no lineno)';
            const colno = typeof err.colno === 'number' ? err.colno : '(no colno)';
            const stack = err.error && err.error.stack ? err.error.stack : '(no stack)';

            console.error(
                '[Bridge] Worker error details:',
                '\n  message:', msg,
                '\n  file   :', filename,
                '\n  line   :', lineno,
                '\n  column :', colno,
                '\n  stack  :', stack
            );
        };

        this.worker.onmessage = (e) => {
            const { type, payload } = e.data;
            console.log('[Bridge] Received message:', type);
            
            if (type === 'RENDER') {
                console.log('[Bridge] Setting pool from snapshot, count=', payload.count);
                this.pool.setFromSnapshot(payload);
                this.waveState = payload.waveState;
                this.waveComplete = payload.waveComplete;
                this.isBusy = false;
            } else if (type === 'TERRAIN') {
                console.log('[Bridge] Received terrain data');
                this.terrainData = payload;
                if (this.onTerrainUpdate) {
                    console.log('[Bridge] Calling terrain update handler');
                    this.onTerrainUpdate(payload);
                } else {
                    console.warn('[Bridge] No terrain update handler registered');
                }
            } else if (type === 'ERROR') {
                console.error('[Bridge] Worker error message:', payload.message);
            }
        };

        console.log('[Bridge] Sending INIT to worker');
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
        this.accumulatedTime += dt;

        if (this.isBusy) {
            return;
        }

        if (this.accumulatedTime > 0.1) this.accumulatedTime = 0.1;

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