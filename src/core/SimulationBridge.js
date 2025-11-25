import { AgentPool } from '../simulation/AgentPool.js';
import { GameConfig } from '../config/GameConfig.js';

export class SimulationBridge {
    constructor() {
        this.worker = new Worker(new URL('../worker/SimulationWorker.js', import.meta.url), { type: 'module' });
        
        // Local pool for renderer
        this.pool = new AgentPool();
        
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
                dt: dt,
                input: inputState
            }
        });
    }

    // Called by UpgradeManager
    applyUpgradeId(id) {
        this.worker.postMessage({
            type: 'UPGRADE',
            payload: { id }
        });
    }
}