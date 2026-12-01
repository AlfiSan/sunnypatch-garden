// Sunnypatch Garden — the panels around the garden.
//
// One clear job: keep the page's panels (seed pouch, harvest basket, shop,
// season calendar, day summary) in step with the world state. The canvas
// draws the garden; this file draws everything around it.

import { CROPS, SEASONS, SEASON_DAYS, GOAL_COINS, cropById } from './config.js';
import { seasonOf, dayInSeason, yearOf, harvestValue, harvestCount, seedCount, cropPrice } from './world.js';

function el(id) {
  return document.getElementById(id);
}

function coin(n) {
  return `${n} coins`;
}

export function createHud(state, actions) {
  const seedList = el('seed-list');
  const harvestList = el('harvest-list');
  const shopList = el('shop-list');
  const calendar = el('calendar');
  const toolRow = el('tool-row');

  // Tool buttons: plant, water, harvest, clear.
  const tools = [
    { id: 'seed', label: '🌱 Plant', key: '1' },
    { id: 'water', label: '💧 Water', key: '2' },
    { id: 'harvest', label: '🧺 Harvest', key: '3' },
    { id: 'shovel', label: '⛏ Clear', key: '4' },
  ];
  for (const tool of tools) {
    const button = document.createElement('button');
    button.className = 'tool-btn';
    button.dataset.tool = tool.id;
    button.innerHTML = `${tool.label} <kbd>${tool.key}</kbd>`;
    button.addEventListener('click', () => actions.selectTool(tool.id));
    toolRow.appendChild(button);
  }

  // Seed pouch: one row per crop with its pouch count; click to choose it.
  for (const crop of CROPS) {
    const button = document.createElement('button');
    button.className = 'seed-row';
    button.dataset.crop = crop.id;
    button.addEventListener('click', () => actions.selectSeed(crop.id));
    seedList.appendChild(button);
  }

  // Shop: one buy button per crop.
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    const name = document.createElement('span');
    name.textContent = `${crop.name} seed`;
    const buy = document.createElement('button');
    buy.className = 'buy-btn';
    buy.textContent = `Buy · ${crop.seedPrice}c`;
    buy.addEventListener('click', () => actions.buySeed(crop.id));
    row.append(name, buy);
    shopList.appendChild(row);
  }

  // Season calendar: four season chips, each with its seven day dots.
  for (const season of SEASONS) {
    const chip = document.createElement('div');
    chip.className = 'season-chip';
    chip.dataset.season = season.id;
    chip.style.setProperty('--season-color', season.color);
    const label = document.createElement('div');
    label.className = 'season-name';
    label.textContent = season.name;
    const dots = document.createElement('div');
    dots.className = 'season-dots';
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const dot = document.createElement('span');
      dot.className = 'day-dot';
      dots.appendChild(dot);
    }
    chip.append(label, dots);
    calendar.appendChild(chip);
  }

  el('end-day-btn').addEventListener('click', actions.endDay);
  el('sell-btn').addEventListener('click', actions.sellHarvest);
  el('summary-close').addEventListener('click', () => {
    el('day-summary').classList.add('hidden');
  });

  function update() {
    const season = seasonOf(state);
    el('coins').textContent = coin(state.coins);
    el('day-label').textContent = `Day ${state.day} · Year ${yearOf(state)}`;
    el('season-label').textContent = season.name;
    el('season-label').style.background = season.color;
    el('weather-label').textContent = state.weather === 'sunny' ? '☀️ Sunny' : state.weather === 'rainy' ? '🌧️ Rainy' : '☁️ Cloudy';
    el('season-tip').textContent = season.tip;
    el('goal-label').textContent = `🏆 Goal: ${Math.min(state.coins, GOAL_COINS)}/${GOAL_COINS}${state.won ? ' — won!' : ''}`;
    el('message').textContent = state.message;

    // Calendar: the current season's chip lights up, past days fill in.
    const currentDay = dayInSeason(state);
    for (const chip of calendar.children) {
      const isCurrent = chip.dataset.season === season.id;
      chip.classList.toggle('current', isCurrent);
      const dots = chip.querySelectorAll('.day-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('done', isCurrent && i < currentDay);
        dot.classList.toggle('today', isCurrent && i === currentDay - 1);
      });
    }

    // Tool buttons show which tool the gardener holds.
    for (const button of toolRow.children) {
      button.classList.toggle('active', button.dataset.tool === state.tool);
    }

    // Seed pouch rows: count, price, and which seed is chosen.
    for (const button of seedList.children) {
      const crop = cropById(button.dataset.crop);
      const count = state.seeds[crop.id] ?? 0;
      const favored = crop.season === season.id;
      button.classList.toggle('chosen', state.seedId === crop.id && state.tool === 'seed');
      button.classList.toggle('empty', count === 0);
      button.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>` +
        `<span class="seed-name">${crop.name}</span>` +
        `<span class="seed-meta">${crop.days}d · ${favored ? '★ season' : ''}</span>` +
        `<span class="seed-count">×${count}</span>`;
    }

    // Harvest basket: what is picked, and what it sells for today.
    const entries = Object.entries(state.harvest);
    harvestList.innerHTML = '';
    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-note';
      empty.textContent = 'Basket is empty — pick something ripe.';
      harvestList.appendChild(empty);
    }
    for (const [id, count] of entries) {
      const crop = cropById(id);
      const row = document.createElement('div');
      row.className = 'harvest-row';
      row.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>` +
        `<span>${crop.name}</span><span>×${count}</span>` +
        `<span>${count * cropPrice(crop, season.id)}c</span>`;
      harvestList.appendChild(row);
    }
    el('harvest-total').textContent = `Basket value: ${harvestValue(state)} coins`;
    el('sell-btn').disabled = harvestCount(state) === 0;
    el('pouch-count').textContent = `${seedCount(state)} seeds`;

    // Shop buttons grey out when the player cannot afford them.
    for (const row of shopList.children) {
      const buy = row.querySelector('.buy-btn');
      const crop = CROPS[[...shopList.children].indexOf(row)];
      buy.disabled = state.coins < crop.seedPrice;
    }

    // Day summary panel: what the night did, shown until closed.
    const summary = state.summary;
    const panel = el('day-summary');
    if (summary && !summary.seen) {
      panel.classList.remove('hidden');
      el('summary-title').textContent = `Day ${summary.day} report — ${summary.season}`;
      el('summary-body').innerHTML =
        `🌱 ${summary.planted} planted · 💧 ${summary.watered} watered<br>` +
        `🧺 ${summary.harvested} picked · 🪙 ${summary.earned} coins earned<br>` +
        `🌿 ${summary.grew} crops grew overnight · ${summary.weather} today` +
        (summary.slug ? '<br>🐌 A slug moved into a bed — click it away!' : '') +
        (summary.seasonChanged ? `<br>🍂 A new season begins: ${summary.nextSeason}!` : '');
    }
  }

  function markSummarySeen() {
    if (state.summary) state.summary.seen = true;
  }

  return { update, markSummarySeen };
}
