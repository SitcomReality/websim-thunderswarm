import { GameLoop } from './core/GameLoop.js';
import { Simulation } from './simulation/Simulation.js';
import { Renderer } from './renderer/Renderer.js';
import { Input } from './core/Input.js';
import Stats from 'stats.js';

// Init Stats
const stats = new Stats();
stats.showPanel(0); // 0: fps, 1: ms
document.body.appendChild(stats.dom);

// Init Systems
const input = new Input();
const simulation = new Simulation();
simulation.setInput(input);

const renderer = new Renderer();

// Main Update Loop
const update = (dt) => {
    simulation.update(dt);
};

// Main Render Loop
const render = () => {
    stats.begin();
    renderer.draw(simulation.pool);
    stats.end();
};

// Start
const loop = new GameLoop(update, render);
loop.start();