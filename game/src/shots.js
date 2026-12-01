// Sunnypatch Garden — the screenshot scenes behind ?shot=.
//
// One clear job: play the real rules forward from a fresh garden for a fixed
// number of days, so each screenshot is a frame of a genuine game, not a
// mock-up. The same seed always grows the same frame.

import {
  newWorld, plantAt, waterAt, harvestAt, buySeed, sellHarvest, endDay,
  seasonOf,
} from './world.js';
import { CROPS } from './config.js';

function waterAll(state) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].crop) waterAt(state, i);
  }
}

function plantRow(state, bed, cropId, count) {
  state.seedId = cropId;
  state.tool = 'seed';
  const start = bed * 6;
  for (let n = 0; n < count; n += 1) {
    plantAt(state, start + n);
  }
}

function playDays(state, days) {
  for (let d = 0; d < days; d += 1) {
    waterAll(state);
    endDay(state);
  }
  state.summary = null;
}

// A full summer garden: ripe radishes and lettuce, tomatoes and carrots
// coming ripe, sunflowers tall, pumpkins still budding — every stage at once.
function stageGarden(state) {
  plantRow(state, 0, 'radish', 6);
  plantRow(state, 1, 'lettuce', 4);
  playDays(state, 2);
  // Cash in the quick radishes to afford summer seeds.
  for (let i = 0; i < 6; i += 1) harvestAt(state, i);
  sellHarvest(state);
  buySeed(state, 'tomato');
  buySeed(state, 'tomato');
  buySeed(state, 'tomato');
  buySeed(state, 'sunflower');
  buySeed(state, 'sunflower');
  buySeed(state, 'pumpkin');
  buySeed(state, 'pumpkin');
  buySeed(state, 'carrot');
  buySeed(state, 'carrot');
  plantRow(state, 2, 'carrot', 4);
  plantRow(state, 3, 'tomato', 3);
  playDays(state, 2);
  // Sunflowers go in the two free plots of the lettuce bed.
  state.seedId = 'sunflower';
  state.tool = 'seed';
  plantAt(state, 10);
  plantAt(state, 11);
  state.seedId = 'pumpkin';
  plantRow(state, 0, 'pumpkin', 2);
  playDays(state, 5);
  // Pick a little for the basket, so it shows a real harvest.
  harvestAt(state, 6);
  harvestAt(state, 8);
  harvestAt(state, 9);
  harvestAt(state, 12);
  harvestAt(state, 20);
  // Keep a few seeds in the pouch so it reads as stocked, not empty.
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'tomato');
  waterAll(state);
  state.tool = 'water';
  state.seedId = 'tomato';
  state.summary = null;
}

// Spring morning, day two: the first seeds are in and sprouting, the
// gardener has the watering can in hand.
function stagePlanting(state) {
  plantRow(state, 0, 'radish', 3);
  plantRow(state, 1, 'lettuce', 2);
  waterAll(state);
  endDay(state);
  waterAll(state);
  state.tool = 'water';
  state.seedId = 'lettuce';
  state.summary = null;
}

// Autumn harvest: ripe pumpkins, carrots and radishes still in the beds,
// and a basket already full from the morning's picking.
function stageHarvest(state) {
  plantRow(state, 0, 'radish', 6);
  plantRow(state, 1, 'lettuce', 4);
  playDays(state, 4);
  // Sell the quick radishes to fund the autumn planting.
  for (let i = 0; i < 6; i += 1) harvestAt(state, i);
  sellHarvest(state);
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'radish');
  buySeed(state, 'pumpkin');
  buySeed(state, 'pumpkin');
  buySeed(state, 'pumpkin');
  buySeed(state, 'carrot');
  buySeed(state, 'carrot');
  buySeed(state, 'carrot');
  plantRow(state, 0, 'radish', 6);
  playDays(state, 8);
  plantRow(state, 2, 'pumpkin', 3);
  plantRow(state, 3, 'carrot', 3);
  playDays(state, 7);
  // Pick some of each crop for the basket, and leave some ripe in the beds.
  harvestAt(state, 0);
  harvestAt(state, 1);
  harvestAt(state, 6);
  harvestAt(state, 18);
  harvestAt(state, 19);
  state.tool = 'harvest';
  state.seedId = 'carrot';
  state.summary = null;
}

// A day that ends cleanly: the day report is open beside the beds.
function stageSummary(state) {
  plantRow(state, 0, 'radish', 4);
  plantRow(state, 1, 'lettuce', 3);
  playDays(state, 2);
  for (let i = 0; i < 4; i += 1) harvestAt(state, i);
  waterAll(state);
  endDay(state);
  state.tool = 'seed';
  state.seedId = 'carrot';
  // Leave the summary un-seen so the report panel stays open.
}

const SCENES = { garden: stageGarden, planting: stagePlanting, harvest: stageHarvest, summary: stageSummary };

export function stageShot(name, seed) {
  const state = newWorld(seed);
  const stage = SCENES[name] ?? SCENES.garden;
  stage(state);
  return state;
}

export function shotNames() {
  return Object.keys(SCENES);
}

export { CROPS, seasonOf };
