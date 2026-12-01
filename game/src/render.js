// Sunnypatch Garden — drawing the garden on the canvas.
//
// One clear job: turn the world state into a picture. Every plant, bed, tool
// and weather effect is drawn here with plain canvas shapes — no images.

import { cropById } from './config.js';
import { seasonOf } from './world.js';
import { GRID } from './config.js';

export const LOGICAL_WIDTH = 920;
export const LOGICAL_HEIGHT = 620;

// Bed geometry in logical coordinates: four raised beds, six plots each.
const BED_X = 24;
const BED_GAP = 14;
const BED_TOP = 78;
const BED_HEIGHT = 104;
const BED_WIDTH = LOGICAL_WIDTH - BED_X * 2 - 130;
const PLOT_GAP = 10;
const PLOT_WIDTH = (BED_WIDTH - PLOT_GAP * (GRID.plotsPerBed - 1)) / GRID.plotsPerBed;

export function plotRect(index) {
  const bed = Math.floor(index / GRID.plotsPerBed);
  const col = index % GRID.plotsPerBed;
  return {
    x: BED_X + col * (PLOT_WIDTH + PLOT_GAP),
    y: BED_TOP + bed * (BED_HEIGHT + BED_GAP),
    w: PLOT_WIDTH,
    h: BED_HEIGHT - 18,
  };
}

export function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < GRID.beds * GRID.plotsPerBed; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn at its growth stage. The stages are easy to tell apart:
// seed dots, a sprout, a leafy bush, buds, then the ripe fruit itself.
function drawCrop(ctx, crop, stage, cx, cy, t) {
  const sway = Math.sin(t / 500 + cx * 0.05) * 1.5;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a22';
    for (const [dx, dy] of [[-12, 4], [0, -2], [12, 4]]) {
      ellipse(ctx, cx + dx, cy + dy, 3.5, 3);
    }
    return;
  }
  if (stage === 1) {
    leaf(ctx, cx - 5 + sway, cy + 2, 10, -0.5, crop.leaf);
    leaf(ctx, cx + 5 + sway, cy + 2, 10, 0.5, crop.leaf);
    ctx.strokeStyle = '#3f7a33';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 10);
    ctx.lineTo(cx, cy - 2);
    ctx.stroke();
    return;
  }
  if (stage === 2) {
    for (const [dx, dy, a] of [[-14, 2, -0.7], [0, -6, 0], [14, 2, 0.7], [-7, 8, -0.3], [7, 8, 0.3]]) {
      leaf(ctx, cx + dx + sway, cy + dy, 13, a, crop.leaf);
    }
    return;
  }
  if (stage === 3) {
    for (const [dx, dy, a] of [[-15, 4, -0.7], [0, -4, 0], [15, 4, 0.7]]) {
      leaf(ctx, cx + dx + sway, cy + dy, 14, a, crop.leaf);
    }
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-8, -12], [8, -12], [0, -18]]) {
      ellipse(ctx, cx + dx + sway, cy + dy, 4.5, 4.5);
    }
    return;
  }
  // Stage 4: ripe — the fruit is the star, drawn big per crop shape.
  ctx.save();
  ctx.translate(sway, 0);
  if (crop.shape === 'root') {
    for (const [dx, dy, a] of [[-16, 0, -0.6], [0, -8, 0], [16, 0, 0.6]]) {
      leaf(ctx, cx + dx, cy + dy, 15, a, crop.leaf);
    }
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx - 10, cy + 10, 9, 11);
    ellipse(ctx, cx + 10, cy + 10, 9, 11);
    ellipse(ctx, cx, cy + 14, 10, 12);
  } else if (crop.shape === 'leaf') {
    for (const [dx, dy, a] of [[-18, 2, -0.8], [-8, -10, -0.3], [8, -10, 0.3], [18, 2, 0.8], [0, 6, 0]]) {
      leaf(ctx, cx + dx, cy + dy, 16, a, crop.leaf);
    }
    ellipse(ctx, cx, cy - 2, 13, 11);
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, cy - 4, 8, 6);
  } else if (crop.shape === 'vine') {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.quadraticCurveTo(cx - 12, cy - 10, cx - 4, cy - 34);
    ctx.quadraticCurveTo(cx + 6, cy - 44, cx + 2, cy - 52);
    ctx.stroke();
    leaf(ctx, cx - 12, cy - 14, 12, -0.6, crop.leaf);
    leaf(ctx, cx + 10, cy - 26, 12, 0.6, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx - 12, cy - 2, 10, 10);
    ellipse(ctx, cx + 12, cy - 14, 10, 10);
    ellipse(ctx, cx + 2, cy - 40, 9, 9);
  } else if (crop.shape === 'flower') {
    ctx.strokeStyle = '#4a8f3c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.lineTo(cx, cy - 34);
    ctx.stroke();
    leaf(ctx, cx - 12, cy - 4, 12, -0.7, crop.leaf);
    leaf(ctx, cx + 12, cy + 4, 12, 0.7, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 14, cy - 40 + Math.sin(a) * 14, 7, 7);
    }
    ctx.fillStyle = '#8a5a1d';
    ellipse(ctx, cx, cy - 40, 10, 10);
  } else {
    // mound: pumpkin — leaves low, one big fruit on the soil.
    for (const [dx, dy, a] of [[-20, 0, -0.7], [0, -8, 0], [20, 0, 0.7]]) {
      leaf(ctx, cx + dx, cy + dy, 14, a, crop.leaf);
    }
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, cy + 8, 24, 17);
    ctx.strokeStyle = '#c85a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 6);
    ctx.quadraticCurveTo(cx - 8, cy + 20, cx - 8, cy + 22);
    ctx.moveTo(cx + 8, cy - 6);
    ctx.quadraticCurveTo(cx + 8, cy + 20, cx + 8, cy + 22);
    ctx.stroke();
    ctx.strokeStyle = '#3f7a33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.quadraticCurveTo(cx + 4, cy - 16, cx + 10, cy - 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSlug(ctx, cx, cy, t) {
  const wobble = Math.sin(t / 300) * 1.5;
  ctx.fillStyle = '#9a8fa0';
  ellipse(ctx, cx + wobble, cy + 6, 14, 8);
  ellipse(ctx, cx + 10 + wobble, cy - 2, 7, 7);
  ctx.strokeStyle = '#7a6f80';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx + 8 + wobble, cy - 8);
  ctx.lineTo(cx + 6 + wobble, cy - 14);
  ctx.moveTo(cx + 12 + wobble, cy - 8);
  ctx.lineTo(cx + 14 + wobble, cy - 14);
  ctx.stroke();
  ctx.fillStyle = '#3a323e';
  ellipse(ctx, cx + 12 + wobble, cy - 3, 1.6, 1.6);
}

// The gardener stands at the garden's edge holding the selected tool — the
// watering can, a seed packet, a basket or a shovel — so the tool in hand is
// always visible, not just a cursor.
function drawGardener(ctx, tool, seedId, x, y, t) {
  const bob = Math.sin(t / 600) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Drawn big on purpose: the gardener and the tool in hand must still read
  // when the screenshot is shrunk to a contact sheet.
  ctx.scale(1.35, 1.35);
  // Straw hat.
  ctx.fillStyle = '#e8c15a';
  ellipse(ctx, 0, -58, 26, 7);
  ctx.fillStyle = '#d9a93b';
  ctx.beginPath();
  ctx.arc(0, -60, 15, Math.PI, 0);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, 0, -44, 13, 13);
  ctx.fillStyle = '#3a323e';
  ellipse(ctx, -5, -45, 1.8, 2.4);
  ellipse(ctx, 5, -45, 1.8, 2.4);
  ctx.strokeStyle = '#b06a3b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -40, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f5eeda';
  roundRect(ctx, -14, -30, 28, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#4da34d';
  roundRect(ctx, -12, -18, 24, 18, 6);
  ctx.fill();
  // Legs.
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, -11, -4, 9, 16, 3);
  ctx.fill();
  roundRect(ctx, 2, -4, 9, 16, 3);
  ctx.fill();
  // Arm holding the tool out to the right.
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -24);
  ctx.lineTo(26, -12);
  ctx.stroke();
  drawToolInHand(ctx, tool, seedId, 34, -8, t);
  ctx.restore();
}

function drawToolInHand(ctx, tool, seedId, x, y, t) {
  if (tool === 'water') {
    // Blue watering can, tilted, with droplets falling from its spout.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#3f8fd2';
    roundRect(ctx, -4, -12, 26, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#2f6fb0';
    ctx.beginPath();
    ctx.moveTo(22, -8);
    ctx.lineTo(38, -14);
    ctx.lineTo(40, -8);
    ctx.lineTo(22, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2f6fb0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -12, 8, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#5db3e8';
    const phase = (t / 240) % 1;
    for (let i = 0; i < 3; i += 1) {
      const p = (phase + i / 3) % 1;
      ellipse(ctx, x + 40 + i * 3, y + 2 + p * 22, 2.2, 3.2);
    }
  } else if (tool === 'seed') {
    const crop = cropById(seedId);
    ctx.fillStyle = '#f5eeda';
    roundRect(ctx, x - 2, y - 16, 22, 26, 3);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x - 2, y - 16, 22, 26, 3);
    ctx.stroke();
    ctx.fillStyle = crop ? crop.fruit : '#e14b5a';
    ellipse(ctx, x + 9, y - 6, 5, 5);
    ctx.fillStyle = crop ? crop.leaf : '#4da34d';
    ellipse(ctx, x + 9, y - 12, 4, 3);
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + 10, y - 4, 13, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#c98d4b';
    roundRect(ctx, x - 3, y - 6, 26, 14, 5);
    ctx.fill();
    ctx.fillStyle = '#e14b5a';
    ellipse(ctx, x + 6, y - 6, 4, 4);
    ellipse(ctx, x + 16, y - 6, 4, 4);
    ctx.fillStyle = '#f2b705';
    ellipse(ctx, x + 11, y - 8, 4, 4);
  } else {
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 22);
    ctx.lineTo(x + 12, y + 6);
    ctx.stroke();
    ctx.fillStyle = '#b9c4cc';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 4);
    ctx.lineTo(x + 22, y + 12);
    ctx.lineTo(x + 16, y + 18);
    ctx.lineTo(x + 8, y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const floats = [];
  const drops = [];

  function splash(x, y, text) {
    floats.push({ x, y, text, life: 1 });
    for (let i = 0; i < 10; i += 1) {
      drops.push({ x: x + (Math.random() - 0.5) * 30, y, vy: 2 + Math.random() * 3, vx: (Math.random() - 0.5) * 2, life: 1 });
    }
  }

  function draw(state, ui, now) {
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w / LOGICAL_WIDTH, h / LOGICAL_HEIGHT);
    const ox = (w - LOGICAL_WIDTH * scale) / 2;
    const oy = (h - LOGICAL_HEIGHT * scale) / 2;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    const season = seasonOf(state);
    // Sky and grass.
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, season.sky);
    sky.addColorStop(1, '#eaf6df');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, 150);
    ctx.fillStyle = '#79b264';
    ctx.fillRect(0, 150, LOGICAL_WIDTH, LOGICAL_HEIGHT - 150);
    // Grass tufts.
    ctx.strokeStyle = '#5f9c4e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const gx = (i * 97) % LOGICAL_WIDTH;
      const gy = 560 + ((i * 53) % 50);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 7);
      ctx.moveTo(gx + 4, gy);
      ctx.lineTo(gx + 7, gy - 8);
      ctx.stroke();
    }
    // Weather in the sky.
    if (state.weather === 'sunny') {
      ctx.fillStyle = '#ffd94d';
      ellipse(ctx, 852, 42, 26, 26);
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(852 + Math.cos(a) * 32, 42 + Math.sin(a) * 32);
        ctx.lineTo(852 + Math.cos(a) * 42, 42 + Math.sin(a) * 42);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#ffffff';
      ellipse(ctx, 830, 44, 34, 16);
      ellipse(ctx, 856, 38, 26, 14);
      ellipse(ctx, 806, 38, 22, 12);
    }
    if (state.weather === 'rainy') {
      ctx.strokeStyle = 'rgba(90, 140, 200, 0.55)';
      ctx.lineWidth = 2;
      const offset = (now / 18) % 26;
      for (let i = 0; i < 60; i += 1) {
        const rx = (i * 37) % LOGICAL_WIDTH;
        const ry = ((i * 61 + offset * 8) % LOGICAL_HEIGHT);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 14);
        ctx.stroke();
      }
    }
    // Winter dusting.
    if (season.id === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 26; i += 1) {
        const sx = (i * 113 + ((now / 40) % 30)) % LOGICAL_WIDTH;
        const sy = (i * 71) % 200;
        ellipse(ctx, sx, sy, 3, 3);
      }
    }

    // Beds and plots.
    for (let bed = 0; bed < GRID.beds; bed += 1) {
      const bedY = BED_TOP + bed * (BED_HEIGHT + BED_GAP);
      ctx.fillStyle = '#a9744f';
      roundRect(ctx, BED_X - 8, bedY - 8, BED_WIDTH + 16, BED_HEIGHT - 2, 12);
      ctx.fill();
      ctx.fillStyle = '#8a5a34';
      roundRect(ctx, BED_X - 8, bedY - 8, BED_WIDTH + 16, 10, 6);
      ctx.fill();
      for (let col = 0; col < GRID.plotsPerBed; col += 1) {
        const index = bed * GRID.plotsPerBed + col;
        const plot = state.plots[index];
        const r = plotRect(index);
        ctx.fillStyle = plot.moisture > 0 ? '#6b4226' : '#8a5a3b';
        roundRect(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fill();
        // Soil furrows.
        ctx.strokeStyle = plot.moisture > 0 ? '#59331d' : '#74492c';
        ctx.lineWidth = 2;
        for (let f = 1; f <= 2; f += 1) {
          ctx.beginPath();
          ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
          ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
          ctx.stroke();
        }
        // Wet shine.
        if (plot.moisture > 0) {
          ctx.fillStyle = '#5db3e8';
          ellipse(ctx, r.x + r.w - 14, r.y + 12, 3, 4);
          ellipse(ctx, r.x + r.w - 22, r.y + 16, 2.5, 3.5);
        }
        if (plot.crop) {
          const crop = cropById(plot.crop);
          const c = plotCenter(index);
          // Stage is the plot's growth, so the same bed shows several stages.
          const stage = plot.growth >= crop.days ? 4 : Math.floor((plot.growth / crop.days) * 4);
          drawCrop(ctx, crop, stage, c.x, c.y + 12, now);
        }
        if (plot.slug) {
          const c = plotCenter(index);
          drawSlug(ctx, c.x, c.y + 18, now);
        }
        // Hovered plot gets a bright frame.
        if (ui.hover === index) {
          ctx.strokeStyle = '#ffd94d';
          ctx.lineWidth = 3;
          roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
          ctx.stroke();
        }
      }
    }

    // The gardener, holding the selected tool, at the garden's edge.
    drawGardener(ctx, state.tool, state.seedId, LOGICAL_WIDTH - 112, LOGICAL_HEIGHT - 30, now);

    // Water droplets from the last watering.
    for (let i = drops.length - 1; i >= 0; i -= 1) {
      const d = drops[i];
      d.y += d.vy;
      d.x += d.vx;
      d.life -= 0.03;
      if (d.life <= 0) {
        drops.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(93, 179, 232, ${Math.max(0, d.life)})`;
      ellipse(ctx, d.x, d.y, 2.5, 3.5);
    }
    // Floating pick-up texts.
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px system-ui, sans-serif';
    for (let i = floats.length - 1; i >= 0; i -= 1) {
      const f = floats[i];
      f.y -= 0.7;
      f.life -= 0.02;
      if (f.life <= 0) {
        floats.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(46, 107, 46, ${Math.max(0, f.life)})`;
      ctx.fillText(f.text, f.x, f.y);
    }

    // Cursor tool follows the mouse over the beds.
    if (ui.mouse && ui.hover >= 0) {
      const r = plotRect(ui.hover);
      ctx.globalAlpha = 0.9;
      drawToolInHand(ctx, state.tool, state.seedId, r.x + r.w - 26, r.y + 6, now);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  return { draw, splash, plotRect, plotCenter, plotAtPoint };
}
