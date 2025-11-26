export const GameConfig = {
    // Limits
    MAX_AGENTS: 5000,

    // Physics
    TIME_STEP: 1 / 60,
    FRICTION: 0.98, // Air resistance/damping

    // Rendering
    BG_COLOR: '#050607',           // The Void: deep inky charcoal
    AGENT_COLOR: '#88ccff',        // The Spark: electric blue (legacy fallback)
    AGENT_COLOR_MED: '#ccff00',
    AGENT_COLOR_LOW: '#ffaa00',
    AGENT_COLOR_FAST: '#ffaa00',
    AGENT_RADIUS: 2,
    
    // Theme Colors (Stormpunk Palette)
    THEME_VOID_BG: '#050607',           // Ultra dark charcoal
    THEME_VOID_SUBTLE: '#111111',       // Slightly lighter void
    THEME_TERRAIN: '#333333',           // Matte slate grey walls
    THEME_SPARK_PRIMARY: '#88ccff',     // Electric blue
    THEME_SPARK_GLOW: '#00ffff',        // Bright cyan glow
    THEME_GLITCH_PRIMARY: '#ff4444',    // Rust signal red (enemies)
    THEME_GLITCH_GLOW: '#ffaa00',       // Sodium vapor orange glow
    THEME_UI_LIGHT: '#e6f7ff',          // UI text: cool white
    THEME_UI_MUTED: '#9fb3c7',          // UI secondary: muted blue-grey
    THEME_ACCENT: '#00ffcc',            // Teal accent for highlights
    
    // Factions
    FACTION_PLAYER: 0,
    FACTION_ENEMY: 1,
    ENEMY_COLOR: '#ff4444',        // saturated hostile red (kept, used as enemy base)
    
    // Agent Types
    AGENT_TYPE_SOLDIER: 0,
    AGENT_TYPE_SCOUT: 1,
    AGENT_TYPE_TANK: 2,
    AGENT_TYPE_BOMBER: 3,
    AGENT_TYPE_CASTER: 4, // New shockwave unit
    AGENT_TYPE_HEALER: 5, // New dedicated healer unit
    
    // Abilities
    ABILITY_NONE: 0,
    ABILITY_SHOCKWAVE: 1,
    ABILITY_HEALING_AURA: 2,
    
    // Type Stats (multipliers applied to base stats)
    AGENT_TYPE_STATS: {
        0: { healthMult: 1.0, speedMult: 1.0, damageMult: 1.0, radiusMult: 1.0, color: '#88ccff' }, // Soldier: steady electric blue
        1: { healthMult: 0.5, speedMult: 1.8, damageMult: 0.6, radiusMult: 0.7, color: '#e6f7ff' }, // Scout: hot white-blue
        2: { healthMult: 2.0, speedMult: 0.6, damageMult: 1.5, radiusMult: 1.3, color: '#3344aa' }, // Tank: deep indigo-blue
        3: { healthMult: 0.8, speedMult: 1.2, damageMult: 3.0, radiusMult: 0.9, color: '#ffaa55' }, // Bomber: searing orange impact
        4: { healthMult: 2.5, speedMult: 0.5, damageMult: 1.0, radiusMult: 1.5, color: '#cc88ff' }, // Caster: violet kinetic charge
        5: { healthMult: 1.5, speedMult: 0.9, damageMult: 0.4, radiusMult: 1.2, color: '#66ffcc' }  // Healer: soft mint/teal
    },
    
    // Spatial Grid
    GRID_CELL_SIZE: 50, // Should be >= max perception radius
    
    // Terrain
    TERRAIN_CELL_SIZE: 24,
    TERRAIN_WALL_COLOR: '#333333', // matte slate grey walls
    TERRAIN_WALL_BORDER: '#000000',

    // World
    WORLD_WIDTH: typeof window !== 'undefined' ? window.innerWidth : 1920,
    WORLD_HEIGHT: typeof window !== 'undefined' ? window.innerHeight : 1080,

    // Flocking Defaults
    PERCEPTION_RADIUS: 40,
    SEPARATION_DISTANCE: 15,
    MAX_NEIGHBORS: 20, // Limit neighbors to prevent performance drop in high density
    
    // Weights
    WEIGHT_ALIGNMENT: 1.0,
    WEIGHT_COHESION: 0.5,
    WEIGHT_SEPARATION: 2.0,

    MAX_SPEED: 150,
    MAX_FORCE: 300,
    
    // Enemy Behavior
    ENEMY_SEEK_FORCE: 400,

    // Combat
    AGENT_HEALTH: 37.5,          // base health reduced from 50 to 37.5 (25% reduction)
    COLLISION_DAMAGE: 2.5,      // damage per frame of contact increased from 1.0 to 2.5 (≈2.5x)
    MAX_COMBAT_CHECKS: 15, // Optimization: Stop looking for collisions after checking this many neighbors

    // Global regeneration (unlocked via mutation upgrades)
    GLOBAL_REGEN_RATE: 0, // Health per second; 0 = disabled

    // Collision Resolution
    MAX_COLLISION_CHECKS: 20, // Max number of collisions to resolve per agent
    MAX_COLLISION_SCANS: 200, // Max number of neighbors to check (performance cap)

    // Interaction
    INTERACTION_RADIUS: 200,
    MOUSE_ATTRACT_FORCE: 1000,
    MOUSE_REPEL_FORCE: 2000,

    // Density control (prevent particle singularities)
    MAX_AGENTS_PER_CELL: 25,       // Soft cap per spatial cell
    DENSITY_PUSH_FORCE: 1500,       // Outward force applied in overcrowded cells

    // FX Events
    FX_EVENT_HIT: 1,
    FX_EVENT_SHOCKWAVE: 2,
    FX_EVENT_HEAL_AREA: 3
};