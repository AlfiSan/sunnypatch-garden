// Sunnypatch Garden — the garden itself: state and rules.
//
// One clear job: what a garden is and what a day does to it. No drawing and
// no input here — render.js draws this state, input.js calls these functions.

import {
  CROPS, cropById, SEASONS, SEASON_DAYS, START_COINS, SEED_POUCH_START,
  WEATHER, SLUG_CHANCE_PER_DAY, MOISTURE_AFTER_WATER, MOISTURE_DRY_PER_DAY,
  GOAL_COINS,
} from './config.js';
import { mulberry32, weightedPick, pickIndex, chance } from './rng.js';

export const PLOT_COUNT = 24;

export function newWorld(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ crop: null, growth: 0, moisture: 0, slug: false });
  }
  return {
    seed,
    rng,
    coins: START_COINS,
    day: 1,
    weather: 'sunny',
    plots,
    seeds: { ...SEED_POUCH_START },
    harvest: {},
    tool: 'seed',
    seedId: 'radish',
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0 },
    today: { planted: 0, watered: 0, harvested: 0, earned: 0 },
    message: 'Welcome to Sunnypatch! Plant a seed, water it, and watch it grow.',
    summary: null,
    won: false,
    over: false,
  };
}

export function seasonOf(state) {
  return SEASONS[Math.floor((state.day - 1) / SEASON_DAYS) % SEASONS.length];
}

export function dayInSeason(state) {
  return ((state.day - 1) % SEASON_DAYS) + 1;
}

export function yearOf(state) {
  return Math.floor((state.day - 1) / (SEASON_DAYS * SEASONS.length)) + 1;
}

export function isFavored(crop, seasonId) {
  return crop.season === seasonId;
}

export function cropYield(crop, seasonId) {
  return crop.yield + (isFavored(crop, seasonId) ? 1 : 0);
}

export function cropPrice(crop, seasonId) {
  return Math.round(crop.sellPrice * (isFavored(crop, seasonId) ? 1.5 : 1));
}

// Growth stage 0..4: seed in the soil, sprout, leaves, buds, ripe and ready.
export function plotStage(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  if (plot.growth >= crop.days) return 4;
  return Math.floor((plot.growth / crop.days) * 4);
}

export function isMature(plot) {
  return plot.crop !== null && plotStage(plot) === 4;
}

export function plotLabel(plot) {
  if (!plot.crop) return plot.moisture > 0 ? 'Wet empty soil' : 'Empty soil';
  const crop = cropById(plot.crop);
  const stages = ['seed', 'sprout', 'leafy', 'budding', 'ripe'];
  return `${crop.name} — ${stages[plotStage(plot)]}${plot.slug ? ' (a slug is nibbling it!)' : ''}`;
}

function say(state, message) {
  state.message = message;
}

export function plantAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false };
  if (plot.slug) return shooSlug(state, index);
  if (plot.crop) return { ok: false, message: 'That bed is already planted.' };
  const crop = cropById(state.seedId);
  if (!crop) return { ok: false };
  if ((state.seeds[crop.id] ?? 0) <= 0) {
    return { ok: false, message: `No ${crop.name} seeds left — buy more at the shop.` };
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.slug = false;
  state.stats.planted += 1;
  state.today.planted += 1;
  say(state, `Planted ${crop.name}. Water it so it grows!`);
  return { ok: true, plot: index, message: `Planted ${crop.name}` };
}

export function waterAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false };
  if (plot.slug) return shooSlug(state, index);
  plot.moisture = MOISTURE_AFTER_WATER;
  state.stats.watered += 1;
  state.today.watered += 1;
  say(state, plot.crop ? `Watered the ${cropById(plot.crop).name}.` : 'Watered the soil — ready for seeds.');
  return { ok: true, plot: index, water: true };
}

export function harvestAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false };
  if (plot.slug) return shooSlug(state, index);
  if (!plot.crop) return { ok: false, message: 'Nothing to pick here yet.' };
  if (!isMature(plot)) {
    return { ok: false, message: `${cropById(plot.crop).name} is not ripe yet — give it another day.` };
  }
  const crop = cropById(plot.crop);
  const season = seasonOf(state);
  const amount = cropYield(crop, season.id);
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + amount;
  state.stats.harvested += amount;
  state.today.harvested += amount;
  plot.crop = null;
  plot.growth = 0;
  plot.slug = false;
  say(state, `Picked ${amount} ${crop.name}${amount > 1 ? 's' : ''} into your basket.`);
  return { ok: true, plot: index, message: `+${amount} ${crop.name}` };
}

export function clearAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false };
  if (plot.slug) return shooSlug(state, index);
  if (!plot.crop) return { ok: false, message: 'That bed is already empty.' };
  const name = cropById(plot.crop).name;
  plot.crop = null;
  plot.growth = 0;
  plot.slug = false;
  say(state, `Dug out the ${name}. The bed is free again.`);
  return { ok: true, plot: index };
}

export function shooSlug(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.slug) return { ok: false };
  plot.slug = false;
  say(state, 'Shooed the slug away! The crop can grow again.');
  return { ok: true, plot: index, message: 'Slug shooed!' };
}

export function buySeed(state, id) {
  const crop = cropById(id);
  if (!crop) return { ok: false };
  if (state.coins < crop.seedPrice) {
    return { ok: false, message: `Not enough coins for ${crop.name} seeds (${crop.seedPrice} coins).` };
  }
  state.coins -= crop.seedPrice;
  state.seeds[id] = (state.seeds[id] ?? 0) + 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`);
  return { ok: true };
}

export function harvestValue(state) {
  const season = seasonOf(state);
  let total = 0;
  for (const [id, count] of Object.entries(state.harvest)) {
    total += count * cropPrice(cropById(id), season.id);
  }
  return total;
}

export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) return { ok: false, message: 'Your basket is empty — harvest something ripe first.' };
  const count = Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
  state.harvest = {};
  state.coins += value;
  state.stats.earned += value;
  state.stats.sold += count;
  state.today.earned += value;
  if (state.coins >= GOAL_COINS && !state.won) {
    state.won = true;
    say(state, `Sold ${count} crops for ${value} coins — ${GOAL_COINS} coins! You are a Garden Master!`);
  } else {
    say(state, `Sold ${count} crops for ${value} coins.`);
  }
  return { ok: true, value, count };
}

// Roll the weather for the coming day. Rain waters every bed for free.
function rollWeather(state) {
  const next = weightedPick(state.rng, WEATHER);
  state.weather = next;
  if (WEATHER[next].waters) {
    for (const plot of state.plots) plot.moisture = MOISTURE_AFTER_WATER;
  }
  return next;
}

function maybeSlug(state) {
  if (!chance(state.rng, SLUG_CHANCE_PER_DAY)) return false;
  const planted = state.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && !plot.slug);
  if (planted.length === 0) return false;
  const target = planted[pickIndex(state.rng, planted.length)];
  target.plot.slug = true;
  return true;
}

export function endDay(state) {
  const seasonBefore = seasonOf(state);
  let grew = 0;
  for (const plot of state.plots) {
    if (!plot.crop) {
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRY_PER_DAY);
      continue;
    }
    if (plot.slug) {
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRY_PER_DAY);
      continue;
    }
    if (plot.moisture > 0) {
      plot.growth += 1;
      grew += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRY_PER_DAY);
  }
  const slug = maybeSlug(state);
  const weather = rollWeather(state);
  state.day += 1;
  const seasonAfter = seasonOf(state);
  const seasonChanged = seasonAfter.id !== seasonBefore.id;
  state.summary = {
    day: state.day - 1,
    season: seasonBefore.name,
    weather: WEATHER[weather].name,
    grew,
    planted: state.today.planted,
    watered: state.today.watered,
    harvested: state.today.harvested,
    earned: state.today.earned,
    slug,
    seasonChanged,
    nextSeason: seasonAfter.name,
  };
  state.today = { planted: 0, watered: 0, harvested: 0, earned: 0 };
  if (seasonChanged) {
    say(state, `A new season begins: ${seasonAfter.name}! ${seasonAfter.tip}`);
  } else if (weather === 'rainy') {
    say(state, 'Rain overnight — every bed is watered for free!');
  } else {
    say(state, `Day ${state.day} — ${seasonAfter.name}, ${WEATHER[weather].name.toLowerCase()}.`);
  }
  return state.summary;
}

export function seedCount(state) {
  return Object.values(state.seeds).reduce((sum, n) => sum + n, 0);
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
}

export { CROPS };
