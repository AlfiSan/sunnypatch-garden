// Sunnypatch Garden — mouse and keyboard.
//
// One clear job: turn pointer and key presses into game actions. Hit-testing
// mirrors the renderer's own scale, so a click lands on the plot it points at.

import { LOGICAL_WIDTH, LOGICAL_HEIGHT, plotAtPoint } from './render.js';
import { CROPS } from './config.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / LOGICAL_WIDTH, rect.height / LOGICAL_HEIGHT);
  const ox = (rect.width - LOGICAL_WIDTH * scale) / 2;
  const oy = (rect.height - LOGICAL_HEIGHT * scale) / 2;
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
  };
}

export function attachInput(canvas, state, ui, actions) {
  function pick(event) {
    const p = toLogical(canvas, event.clientX, event.clientY);
    ui.mouse = p;
    ui.hover = plotAtPoint(p.x, p.y);
    return ui.hover;
  }

  canvas.addEventListener('pointermove', (event) => {
    pick(event);
  });
  canvas.addEventListener('pointerleave', () => {
    ui.mouse = null;
    ui.hover = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const index = pick(event);
    if (index >= 0) actions.applyTool(index);
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.code;
    if (key === 'Space') {
      event.preventDefault();
      actions.endDay();
      return;
    }
    if (key === 'KeyS') {
      actions.sellHarvest();
      return;
    }
    if (key === 'KeyW') {
      actions.selectTool('water');
      return;
    }
    if (key === 'KeyH') {
      actions.selectTool('harvest');
      return;
    }
    if (key === 'KeyX') {
      actions.selectTool('shovel');
      return;
    }
    if (key === 'KeyQ') {
      actions.selectTool('seed');
      return;
    }
    if (key === 'Escape') {
      actions.closeSummary();
      return;
    }
    // Digit1..Digit6 pick a seed and the planting tool with it.
    if (key.startsWith('Digit')) {
      const n = Number(key.slice(5));
      if (n >= 1 && n <= CROPS.length) {
        actions.selectSeed(CROPS[n - 1].id);
      }
    }
  });
}
