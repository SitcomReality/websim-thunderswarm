import { GameConfig } from '../config/GameConfig.js';

const MAX = GameConfig.MAX_AGENTS;

/**
 * Allocate one complete set of typed-array send buffers sized for MAX_AGENTS.
 * These are pre-allocated at startup and bounced between the worker and the
 * main thread to eliminate per-frame heap allocations in sendState().
 */
function allocBuffers() {
    return {
        posX:        new Float32Array(MAX),
        posY:        new Float32Array(MAX),
        velX:        new Float32Array(MAX),
        velY:        new Float32Array(MAX),
        faction:     new Uint8Array(MAX),
        health:      new Float32Array(MAX),
        type:        new Uint8Array(MAX),
        ability:     new Uint8Array(MAX),
        abilityTimer: new Float32Array(MAX)
    };
}

/**
 * Reconstruct typed-array views from transferred ArrayBuffer objects that were
 * returned by the main thread with the next UPDATE message.
 */
function reassembleBuffers(msg) {
    return {
        posX:        new Float32Array(msg.posXBuf),
        posY:        new Float32Array(msg.posYBuf),
        velX:        new Float32Array(msg.velXBuf),
        velY:        new Float32Array(msg.velYBuf),
        faction:     new Uint8Array(msg.factionBuf),
        health:      new Float32Array(msg.healthBuf),
        type:        new Uint8Array(msg.typeBuf),
        ability:     new Uint8Array(msg.abilityBuf),
        abilityTimer: new Float32Array(msg.abilityTimerBuf)
    };
}

export class WorkerMessenger {
    constructor(simulation) {
        this._simulation  = simulation;
        // Pre-allocate the first send-buffer set. Subsequent frames reuse buffers
        // returned by the main thread, so no steady-state allocations are needed.
        this._sendBuffers = allocBuffers();
    }

    /**
     * Called when the main thread returns previously transferred buffers via
     * the returnBuffers field of the UPDATE message.
     */
    receiveReturnedBuffers(returnBuffers) {
        if (returnBuffers) {
            this._sendBuffers = reassembleBuffers(returnBuffers);
        }
    }

    sendTerrain() {
        const terrain   = this._simulation.terrain;
        const gridSlice = terrain.grid.slice();

        self.postMessage({
            type: 'TERRAIN',
            payload: {
                cols:     terrain.cols,
                rows:     terrain.rows,
                cellSize: terrain.cellSize,
                grid:     gridSlice
            }
        }, [gridSlice.buffer]);
    }

    sendState(updateResult = {}) {
        const pool      = this._simulation.pool;
        const count     = pool.count;
        const waveState = updateResult.waveState || this._simulation.waveManager.getWaveState();

        // Use pre-allocated (or returned) buffers — fall back to a fresh set if
        // the main thread hasn't returned any yet (should only happen on frame 1).
        const b = this._sendBuffers || allocBuffers();
        this._sendBuffers = null; // ownership is transferred; main thread will return them

        // Copy only the live slice of each pool array into the send buffer
        b.posX.set(pool.posX.subarray(0, count));
        b.posY.set(pool.posY.subarray(0, count));
        b.velX.set(pool.velX.subarray(0, count));
        b.velY.set(pool.velY.subarray(0, count));
        b.faction.set(pool.faction.subarray(0, count));
        b.health.set(pool.health.subarray(0, count));
        b.type.set(pool.type.subarray(0, count));
        b.ability.set(pool.ability.subarray(0, count));
        b.abilityTimer.set(pool.abilityTimer.subarray(0, count));

        const events = updateResult.events;

        const transfers = [
            b.posX.buffer,
            b.posY.buffer,
            b.velX.buffer,
            b.velY.buffer,
            b.faction.buffer,
            b.health.buffer,
            b.type.buffer,
            b.ability.buffer,
            b.abilityTimer.buffer
        ];

        if (events) transfers.push(events.buffer);

        self.postMessage({
            type: 'RENDER',
            payload: {
                count,
                posX:        b.posX,
                posY:        b.posY,
                velX:        b.velX,
                velY:        b.velY,
                faction:     b.faction,
                health:      b.health,
                type:        b.type,
                ability:     b.ability,
                abilityTimer: b.abilityTimer,
                waveComplete: updateResult.waveComplete,
                waveState,
                events
            }
        }, transfers);
    }
}
