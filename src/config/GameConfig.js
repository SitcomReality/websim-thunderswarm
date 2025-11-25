export const GameConfig = {
    // Limits
    MAX_AGENTS: 5000,

    // Physics
    TIME_STEP: 1 / 60,

    // Rendering
    BG_COLOR: '#111111',
    AGENT_COLOR: '#00ffcc',
    AGENT_RADIUS: 2,

    // Spatial Grid
    GRID_CELL_SIZE: 50, // Should be >= max perception radius

    // World
    WORLD_WIDTH: window.innerWidth,
    WORLD_HEIGHT: window.innerHeight,

    // Flocking Defaults
    PERCEPTION_RADIUS: 40,
    SEPARATION_DISTANCE: 15,
    MAX_SPEED: 150,
    MAX_FORCE: 300,

    // Interaction
    INTERACTION_RADIUS: 200,
    MOUSE_ATTRACT_FORCE: 1000,
    MOUSE_REPEL_FORCE: 2000
};