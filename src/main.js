import { GameLoop } from './core/GameLoop.js';
import { SimulationBridge } from './core/SimulationBridge.js';
import { Renderer } from './renderer/Renderer.js';
import { FXRenderer } from './renderer/FXRenderer.js';
import { Input } from './core/Input.js';
import { GameUI } from './ui/GameUI.js';
import { SplashUI } from './ui/SplashUI.js';
import Stats from 'stats.js';

console.log('[Main] Starting initialization...');

// Init Stats
const stats = new Stats();
stats.showPanel(0);
document.body.appendChild(stats.dom);

// Ensure body has no inline style usage and canvases rely on CSS
// (global styles loaded via index.html)

// Init Systems
const input = new Input();
console.log('[Main] Created Input');

const simulation = new SimulationBridge();
console.log('[Main] Created SimulationBridge');

simulation.setInput(input);

const renderer = new Renderer();
console.log('[Main] Created Renderer');

const fxRenderer = new FXRenderer();
console.log('[Main] Created FXRenderer');

// Pass input reference to FXRenderer so it can check LMB state
fxRenderer.input = input;

// Main Update Loop
const update = (dt) => {
    simulation.update(dt);
    ui.update();
    fxRenderer.update(dt);
};

// Main Render Loop — renderer.draw (agents + terrain) is skipped when the
// simulation worker hasn't produced a new frame yet.  FX particles/rings always
// render so their animation remains smooth regardless of worker cadence.
const render = () => {
    stats.begin();
    if (simulation.consumeNewFrame()) {
        renderer.draw(simulation.pool);
    }
    fxRenderer.render();
    stats.end();
};

// Start
const loop = new GameLoop(update, render);
console.log('[Main] Created GameLoop');

// Hook up terrain updates
simulation.setTerrainHandler((data) => {
    console.log('[Main] Terrain handler called with data');
    renderer.updateTerrain(data);
    // Force draw if paused so we see the new terrain behind the interstitial
    if (loop.paused) {
        renderer.draw(simulation.pool);
    }
});

simulation.setFXHandler((events) => {
    fxRenderer.processEvents(events);
});

simulation.setRenderHandler(() => {
    // Force draw if paused so we see the new particles behind the interstitial
    if (loop.paused) {
        renderer.draw(simulation.pool);
    }
});

// UI needs access to loop
const ui = new GameUI(simulation, loop);
console.log('[Main] Created GameUI');

// Create splash / main menu screen that will start the game loop on demand
const splash = new SplashUI(loop);
console.log('[Main] Created SplashUI');

// Game loop will be started from SplashUI when the player begins the storm