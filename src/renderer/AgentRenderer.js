import { GameConfig } from '../config/GameConfig.js';
import { ColorPalette } from './ColorPalette.js';

const BRIGHTNESS_LEVELS = 8;

/**
 * AgentRenderer draws all agents in a single sorted pass using counting sort,
 * eliminating the previous O(typeCount × 8 × 2 × n) multi-pass approach and
 * removing ctx.shadowBlur (catastrophically expensive in Firefox).
 *
 * Sorting strategy: agents are bucketed by
 *   key = faction * typeCount * BRIGHTNESS_LEVELS + typeId * BRIGHTNESS_LEVELS + level
 * so all agents sharing the same fillStyle are drawn consecutively, minimising
 * Canvas state-change overhead without any per-frame heap allocation.
 */
export class AgentRenderer {
    constructor() {
        const typeCount = Object.keys(GameConfig.AGENT_TYPE_STATS).length;
        this._typeCount = typeCount;
        this._NUM_BUCKETS = 2 * typeCount * BRIGHTNESS_LEVELS; // 96 for 6 types

        const maxAgents = GameConfig.MAX_AGENTS;

        // Pre-allocated sort buffers — no per-frame allocation needed
        this._levelCache    = new Uint8Array(maxAgents);
        this._bucketCount   = new Int32Array(this._NUM_BUCKETS);
        this._bucketPos     = new Int32Array(this._NUM_BUCKETS);
        this._sortedIndices = new Int32Array(maxAgents);

        // Pre-computed per-type values to avoid repeated object lookups in the hot path
        this._maxHealthForType = new Float32Array(typeCount);
        this._drawRadiusForType = new Float32Array(typeCount);
        for (let t = 0; t < typeCount; t++) {
            const stat = GameConfig.AGENT_TYPE_STATS[t];
            this._maxHealthForType[t]  = GameConfig.AGENT_HEALTH * stat.healthMult;
            this._drawRadiusForType[t] = GameConfig.AGENT_RADIUS  * stat.radiusMult;
        }

        // Pre-computed CSS color strings for every (faction, type, level) combination
        const palette = new ColorPalette();
        this._styleCache = palette.styleCache;
    }

    draw(ctx, pool) {
        if (!pool || pool.count === 0) return;

        const count   = pool.count;
        const posX    = pool.posX;
        const posY    = pool.posY;
        const health  = pool.health;
        const faction = pool.faction;
        const type    = pool.type;

        const numBuckets       = this._NUM_BUCKETS;
        const typeCount        = this._typeCount;
        const maxHealthForType = this._maxHealthForType;
        const drawRadiusForType = this._drawRadiusForType;
        const levelCache       = this._levelCache;
        const bucketCount      = this._bucketCount;
        const bucketPos        = this._bucketPos;
        const sortedIndices    = this._sortedIndices;
        const styleCache       = this._styleCache;
        const LEVELS           = BRIGHTNESS_LEVELS;

        // ── Step 1: compute per-agent brightness level; accumulate bucket counts ──
        bucketCount.fill(0, 0, numBuckets);

        for (let i = 0; i < count; i++) {
            const t     = type[i];
            const ratio = health[i] / maxHealthForType[t];
            const level = ratio >= 1 ? 7 : ratio <= 0 ? 0 : (ratio * 8) | 0;
            levelCache[i] = level;
            bucketCount[faction[i] * typeCount * LEVELS + t * LEVELS + level]++;
        }

        // ── Step 2: prefix sums → start position for each bucket ──
        let sum = 0;
        for (let k = 0; k < numBuckets; k++) {
            bucketPos[k] = sum;
            sum += bucketCount[k];
        }

        // ── Step 3: scatter agents into sorted order ──
        for (let i = 0; i < count; i++) {
            const t   = type[i];
            const key = faction[i] * typeCount * LEVELS + t * LEVELS + levelCache[i];
            sortedIndices[bucketPos[key]++] = i;
        }

        // ── Step 4: single draw pass — fillStyle changes only on bucket boundary ──
        let pos = 0;
        for (let k = 0; k < numBuckets; k++) {
            const cnt = bucketCount[k];
            if (cnt > 0) {
                ctx.fillStyle = styleCache[k];
                const end = pos + cnt;
                for (let s = pos; s < end; s++) {
                    const i = sortedIndices[s];
                    const r = drawRadiusForType[type[i]];
                    ctx.fillRect(posX[i] - r, posY[i] - r, r * 2, r * 2);
                }
            }
            pos += cnt;
        }
    }
}
