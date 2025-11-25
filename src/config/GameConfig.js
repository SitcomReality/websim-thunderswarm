export const GameConfig = {
    // Limits
    MAX_AGENTS: 5000,

    // Physics
    TIME_STEP: 1 / 60,
    FRICTION: 0.98, // Air resistance/damping

    // Rendering
    BG_COLOR: '#111111',
    AGENT_COLOR: '#00ffcc',
    AGENT_COLOR_MED: '#ccff00', // Health 33-66%
    AGENT_COLOR_LOW: '#ffaa00', // Health < 33%
    AGENT_COLOR_FAST: '#ffaa00', // Color for high velocity agents
    AGENT_RADIUS: 2,
    
    // Factions
    FACTION_PLAYER: 0,
    FACTION_ENEMY: 1,
    ENEMY_COLOR: '#ff4444',
    
    // Spatial Grid
    GRID_CELL_SIZE: 50, // Should be >= max perception radius
    
    // Terrain
    TERRAIN_CELL_SIZE: 15,
    TERRAIN_WALL_COLOR: '#333333',
    TERRAIN_WALL_BORDER: '#444444',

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
    AGENT_HEALTH: 50,
    COLLISION_DAMAGE: 1.0, // Damage per frame of contact
    MAX_COMBAT_CHECKS: 15, // Optimization: Stop looking for collisions after checking this many neighbors

    // Collision Resolution
    MAX_COLLISION_CHECKS: 20, // Max number of collisions to resolve per agent
    MAX_COLLISION_SCANS: 200, // Max number of neighbors to check (performance cap)

    // Interaction
    INTERACTION_RADIUS: 200,
    MOUSE_ATTRACT_FORCE: 1000,
    MOUSE_REPEL_FORCE: 2000
};