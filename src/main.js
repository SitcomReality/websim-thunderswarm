import { GameLoop } from './core/GameLoop.js';
import { SimulationBridge } from './core/SimulationBridge.js';
import { Renderer } from './renderer/Renderer.js';
import { Input } from './core/Input.js';
import { GameUI } from './ui/GameUI.js';
import Stats from 'stats.js';

console.log('[Main] Starting initialization...');

// Init Stats
const stats = new Stats();
stats.showPanel(0);
document.body.appendChild(stats.dom);

// Init Systems
const input = new Input();
console.log('[Main] Created Input');

const simulation = new SimulationBridge();
console.log('[Main] Created SimulationBridge');

simulation.setInput(input);

const renderer = new Renderer();
console.log('[Main] Created Renderer');

// Hook up terrain updates BEFORE any messages from worker
simulation.setTerrainHandler((data) => {
    console.log('[Main] Terrain handler called with data');
    renderer.updateTerrain(data);
});

// Main Update Loop
const update = (dt) => {
    simulation.update(dt);
    ui.update();
};

// Main Render Loop
const render = () => {
    stats.begin();
    renderer.draw(simulation.pool);
    stats.end();
};

// Start
const loop = new GameLoop(update, render);
console.log('[Main] Created GameLoop');

// UI needs access to loop
const ui = new GameUI(simulation, loop);
console.log('[Main] Created GameUI');

console.log('[Main] Starting game loop');
loop.start();