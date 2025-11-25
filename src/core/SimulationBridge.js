import { AgentPool } from '../simulation/AgentPool.js';
import { GameConfig } from '../config/GameConfig.js';

export class SimulationBridge {
    constructor() {
        // Create worker
        this.worker = new Worker(new URL('../worker/SimulationWorker.js', import.meta.url), { type: 'module' });
        
        this.pool = new AgentPool();
        this.terrainData = null;

        this.onRenderUpdate = null;
        this.onFXEvent = null;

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
            
            if (type === 'RENDER') {
                this.pool.setFromSnapshot(payload);
                this.waveState = payload.waveState;
                this.waveComplete = payload.waveComplete;
                this.isBusy = false;
                
                if (payload.events && this.onFXEvent) {
                    this.onFXEvent(payload.events);
                }

                if (this.onRenderUpdate) this.onRenderUpdate();
            } else if (type === 'TERRAIN') {
                this.terrainData = payload;
                if (this.onTerrainUpdate) {
                    this.onTerrainUpdate(payload);
                }
            } else if (type === 'ERROR') {
                console.error('[Bridge] Worker error message:', payload.message);
            }
        };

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

    regenerateMap() {
        this.worker.postMessage({
            type: 'REGENERATE_MAP'
        });
    }

    startNextWave() {
        this.worker.postMessage({
            type: 'START_NEXT_WAVE'
        });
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

    setRenderHandler(callback) {
        this.onRenderUpdate = callback;
    }

    setFXHandler(callback) {
        this.onFXEvent = callback;
    }
}