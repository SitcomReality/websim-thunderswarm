import { GameConfig } from '../config/GameConfig.js';

const BRIGHTNESS_LEVELS = 8;

export class ColorPalette {
    constructor() {
        const typeCount = Object.keys(GameConfig.AGENT_TYPE_STATS).length;
        this.typeCount = typeCount;

        // player[typeId][level] and enemy[typeId][level] → CSS color strings
        this.player = {};
        this.enemy = {};

        // Flat style cache indexed by bucket key:
        // key = faction * typeCount * BRIGHTNESS_LEVELS + typeId * BRIGHTNESS_LEVELS + level
        this.styleCache = new Array(2 * typeCount * BRIGHTNESS_LEVELS);

        this._build(typeCount);
    }

    _build(typeCount) {
        const enemyRgb = ColorPalette.hexToRgb(GameConfig.ENEMY_COLOR || '#ff4444');

        for (let tid = 0; tid < typeCount; tid++) {
            const baseRgb = ColorPalette.hexToRgb(GameConfig.AGENT_TYPE_STATS[tid].color);
            this.player[tid] = [];
            this.enemy[tid] = [];

            for (let level = 0; level < BRIGHTNESS_LEVELS; level++) {
                const brightness = 0.5 + (level / 7) * 0.5;

                const pr = (baseRgb.r * brightness) | 0;
                const pg = (baseRgb.g * brightness) | 0;
                const pb = (baseRgb.b * brightness) | 0;
                const pColor = `rgb(${pr},${pg},${pb})`;

                const er = (enemyRgb.r * brightness) | 0;
                const eg = (enemyRgb.g * brightness) | 0;
                const eb = (enemyRgb.b * brightness) | 0;
                const eColor = `rgb(${er},${eg},${eb})`;

                this.player[tid].push(pColor);
                this.enemy[tid].push(eColor);

                const playerKey = tid * BRIGHTNESS_LEVELS + level;
                const enemyKey  = typeCount * BRIGHTNESS_LEVELS + tid * BRIGHTNESS_LEVELS + level;
                this.styleCache[playerKey] = pColor;
                this.styleCache[enemyKey]  = eColor;
            }
        }
    }

    static hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 255, b: 204 };
    }
}
