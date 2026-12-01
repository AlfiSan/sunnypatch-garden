// Sunnypatch Garden — the bootstrap.
//
// One clear job: start the game. It reads ?shot= and ?seed=, builds the world
// (a staged screenshot scene or a fresh garden), wires the panels, the input
// and the renderer together, and runs the frame loop.

import { newWorld, plantAt, waterAt, harvestAt, clearAt, buySeed, sellHarvest, endDay } from './world.js';
import { createRenderer, plotCenter } from './render.js';
import { createHud } from './hud.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const state = shot ? stageShot(shot, seed) : newWorld(seed);

const canvas = document.getElementById('garden');
const renderer = createRenderer(canvas);
const ui = { hover: -1, mouse: null };

function fitCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const hud = createHud(state, {
  selectTool(tool) {
    state.tool = tool;
    hud.update();
  },
  selectSeed(id) {
    state.seedId = id;
    state.tool = 'seed';
    hud.update();
  },
  buySeed(id) {
    buySeed(state, id);
    hud.update();
  },
  sellHarvest() {
    sellHarvest(state);
    hud.update();
  },
  endDay() {
    endDay(state);
    hud.update();
  },
});

function applyTool(index) {
  let result;
  if (state.tool === 'seed') result = plantAt(state, index);
  else if (state.tool === 'water') result = waterAt(state, index);
  else if (state.tool === 'harvest') result = harvestAt(state, index);
  else result = clearAt(state, index);
  if (result && result.ok && result.plot !== undefined) {
    const c = plotCenter(result.plot);
    if (result.water) renderer.splash(c.x, c.y + 10, '');
    else if (result.message) renderer.splash(c.x, c.y - 10, result.message);
  }
  if (result && !result.ok && result.message) {
    state.message = result.message;
  }
  hud.update();
}

attachInput(canvas, state, ui, {
  applyTool,
  selectTool(tool) {
    state.tool = tool;
    hud.update();
  },
  selectSeed(id) {
    state.seedId = id;
    state.tool = 'seed';
    hud.update();
  },
  sellHarvest() {
    sellHarvest(state);
    hud.update();
  },
  endDay() {
    endDay(state);
    hud.update();
  },
  closeSummary() {
    hud.markSummarySeen();
    document.getElementById('day-summary').classList.add('hidden');
  },
});

document.getElementById('summary-close').addEventListener('click', () => {
  hud.markSummarySeen();
});

// The frame loop: draw the garden, keep the panels honest.
function frame(now) {
  renderer.draw(state, ui, now);
  requestAnimationFrame(frame);
}
hud.update();
requestAnimationFrame(frame);

// A handle for play-testing: the world, the renderer and the staged scene.
window.__game = { state, ui, shot: shot ?? 'play', seed };
