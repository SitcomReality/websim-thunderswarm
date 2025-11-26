export const scout_buff = {
    id: 'scout_buff',
    category: 'mutation',
    name: 'Scout Protocol',
    description: 'All Scouts gain +50% speed.',
    flavor: 'Expedited reconnaissance.',
    rarity: 'uncommon',
    apply: (simulation) => {
        // This is applied via a runtime modifier in Combat/Flocking
        // Keep backwards-compatible flag on GameConfig
        if (typeof window !== 'undefined' && window.GameConfig) {
            window.GameConfig.SCOUT_SPEED_BONUS = 1.5;
        } else {
            // Prefer direct import when running in modules
            try {
                const { GameConfig } = await import('../../config/GameConfig.js');
                GameConfig.SCOUT_SPEED_BONUS = 1.5;
            } catch (e) {
                // Best-effort; if import dynamic fails in worker context, still set via global fallback above
            }
        }
    }
};