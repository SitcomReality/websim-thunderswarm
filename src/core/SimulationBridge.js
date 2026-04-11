import { AgentPool } from '../simulation/AgentPool.js';
import { GameConfig } from '../config/GameConfig.js';

export class SimulationBridge {
    constructor() {
        this.worker = new Worker(new URL('../worker/SimulationWorker.js', import.meta.url), { type: 'module' });

        this.pool       = new AgentPool();
        this.terrainData = null;

        this.onRenderUpdate = null;
        this.onFXEvent      = null;

        this.isBusy          = false;
        this.accumulatedTime = 0;
        this._hasNewFrame    = false;

        // Typed-array payload from the most recent RENDER message.
        // Returned to the worker with the next UPDATE so it can reuse the buffers.
        this._returnPayload = null;

        this.flocking = {
            setWeights: (a, c, s) => {
                this.worker.postMessage({ type: 'SET_WEIGHTS', payload: { align: a, cohesion: c, separation: s } });
            }
        };

        this.input = null;

        this.worker.onerror = (err) => {
            const msg      = err.message  || '(no message)';
            const filename = err.filename || '(no filename)';
            const lineno   = typeof err.lineno  === 'number' ? err.lineno  : '(no lineno)';
            const colno    = typeof err.colno   === 'number' ? err.colno   : '(no colno)';
            const stack    = err.error && err.error.stack ? err.error.stack : '(no stack)';
            console.error('[Bridge] Worker error details:',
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
                this.waveState    = payload.waveState;
                this.waveComplete = payload.waveComplete;
                this.isBusy       = false;
                this._hasNewFrame = true;

                // Store the received typed arrays so we can return their underlying
                // ArrayBuffers to the worker with the next UPDATE message.
                this._returnPayload = payload;

                if (payload.events && this.onFXEvent) {
                    this.onFXEvent(payload.events);
                }
                if (this.onRenderUpdate) this.onRenderUpdate();

            } else if (type === 'TERRAIN') {
                this.terrainData = payload;
                if (this.onTerrainUpdate) this.onTerrainUpdate(payload);

            } else if (type === 'ERROR') {
                console.error('[Bridge] Worker error message:', payload.message);
            }
        };

        this.worker.postMessage({
            type: 'INIT',
            payload: { width: GameConfig.WORLD_WIDTH, height: GameConfig.WORLD_HEIGHT }
        });
    }

    setInput(input) {
        this.input = input;
    }

    regenerateMap() {
        this.worker.postMessage({ type: 'REGENERATE_MAP' });
    }

    startNextWave() {
        this.worker.postMessage({ type: 'START_NEXT_WAVE' });
    }

    /**
     * Returns true (and clears the flag) when the simulation worker has
     * produced a new frame since the last call. Used by GameLoop to skip
     * redundant renders when the worker hasn't finished yet.
     */
    consumeNewFrame() {
        if (this._hasNewFrame) {
            this._hasNewFrame = false;
            return true;
        }
        return false;
    }

    update(dt) {
        this.accumulatedTime += dt;

        if (this.isBusy) return;

        if (this.accumulatedTime > 0.1) this.accumulatedTime = 0.1;

        let inputState = null;
        if (this.input) {
            inputState = {
                x:           this.input.x,
                y:           this.input.y,
                isDown:      this.input.isDown,
                isRightDown: this.input.isRightDown
            };
        }

        // Build the return-buffers message so the worker can reuse those
        // typed-array allocations instead of creating new ones each frame.
        let returnBuffers  = null;
        let returnTransfers = [];

        if (this._returnPayload) {
            const p = this._returnPayload;
            returnBuffers = {
                posXBuf:        p.posX.buffer,
                posYBuf:        p.posY.buffer,
                velXBuf:        p.velX.buffer,
                velYBuf:        p.velY.buffer,
                factionBuf:     p.faction.buffer,
                healthBuf:      p.health.buffer,
                typeBuf:        p.type.buffer,
                abilityBuf:     p.ability.buffer,
                abilityTimerBuf: p.abilityTimer.buffer
            };
            returnTransfers = Object.values(returnBuffers);
            this._returnPayload = null;
        }

        this.worker.postMessage({
            type: 'UPDATE',
            payload: { dt: this.accumulatedTime, input: inputState },
            returnBuffers
        }, returnTransfers);

        this.isBusy = true;
        this.accumulatedTime = 0;
    }

    applyUpgradeId(id) {
        this.worker.postMessage({ type: 'UPGRADE', payload: { id } });
    }

    getWaveState() {
        return this.waveState || { waveNumber: 0, enemiesSpawnedThisWave: 0, maxEnemiesPerWave: 0, waveActive: false };
    }

    setTerrainHandler(callback)  { this.onTerrainUpdate = callback; }
    setRenderHandler(callback)   { this.onRenderUpdate  = callback; }
    setFXHandler(callback)       { this.onFXEvent       = callback; }
}