import { GameLoop } from './core/GameLoop.js';
import { SimulationBridge } from './core/SimulationBridge.js';
import { Renderer } from './renderer/Renderer.js';
import { Input } from './core/Input.js';
import { GameUI } from './ui/GameUI.js';
import Stats from 'stats.js';

// Init Stats
const stats = new Stats();
stats.showPanel(0); // 0: fps, 1: ms
document.body.appendChild(stats.dom);

// Init Systems
const input = new Input();
// Replace direct Simulation with Bridge
const simulation = new SimulationBridge();
simulation.setInput(input);

const renderer = new Renderer();

// Hook up terrain updates
simulation.setTerrainHandler((data) => {
    renderer.updateTerrain(data);
});

// Main Update Loop (wrapped for loop)
const update = (dt) => {
    simulation.update(dt);
    ui.update();
};

// Main Render Loop (wrapped for loop)
const render = () => {
    stats.begin();
    renderer.draw(simulation.pool);
    stats.end();
};

// Start
const loop = new GameLoop(update, render);

// UI needs access to loop to pause/resume
const ui = new GameUI(simulation, loop);

loop.start();