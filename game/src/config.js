// Sunnypatch Garden — tuning, crops and seasons.
//
// One clear job: every number the rules use lives here, so balancing the game
// never touches the logic in world.js or the drawing in render.js.

export const GRID = { beds: 4, plotsPerBed: 6 };
export const SEASON_DAYS = 7;
export const START_COINS = 40;
export const SEED_POUCH_START = { radish: 6, lettuce: 4, carrot: 2, tomato: 0, sunflower: 0, pumpkin: 0 };
export const GOAL_COINS = 500;
export const WATER_PER_DAY = 1;

// A crop pays off on its own schedule: quick radishes for fast coins, slow
// pumpkins for a big harvest. `season` is the season that rewards it: planted
// in its favourite season it yields one extra crop and sells for half again.
export const CROPS = [
  { id: 'radish',    name: 'Radish',    days: 2, seedPrice: 4,  sellPrice: 9,  season: 'spring', yield: 2, leaf: '#4da34d', fruit: '#e14b5a', shape: 'root' },
  { id: 'lettuce',   name: 'Lettuce',   days: 3, seedPrice: 6,  sellPrice: 14, season: 'spring', yield: 2, leaf: '#7cc24a', fruit: '#a8d94e', shape: 'leaf' },
  { id: 'carrot',    name: 'Carrot',    days: 4, seedPrice: 8,  sellPrice: 20, season: 'autumn', yield: 2, leaf: '#3f8f3a', fruit: '#ef7d2e', shape: 'root' },
  { id: 'tomato',    name: 'Tomato',    days: 5, seedPrice: 12, sellPrice: 32, season: 'summer', yield: 3, leaf: '#2f7d32', fruit: '#d9382b', shape: 'vine' },
  { id: 'sunflower', name: 'Sunflower', days: 6, seedPrice: 14, sellPrice: 40, season: 'summer', yield: 2, leaf: '#4a8f3c', fruit: '#f2b705', shape: 'flower' },
  { id: 'pumpkin',   name: 'Pumpkin',   days: 7, seedPrice: 18, sellPrice: 55, season: 'autumn', yield: 2, leaf: '#2e6b2e', fruit: '#e8721c', shape: 'mound' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

// Four seasons, seven days each. Winter grows nothing's favourite, so it is
// the season to sell, save and plan the spring beds.
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#bfe6a8', tip: 'Radish & lettuce love spring: +1 yield, +50% price.' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: '#ffe9a8', tip: 'Tomato & sunflower love summer: +1 yield, +50% price.' },
  { id: 'autumn', name: 'Autumn', color: '#e8721c', sky: '#f7c489', tip: 'Carrot & pumpkin love autumn: +1 yield, +50% price.' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', sky: '#d6e8f5', tip: 'No crop loves winter — sell the harvest and rest the soil.' },
];

export function seasonById(id) {
  return SEASONS.find((season) => season.id === id) ?? SEASONS[0];
}

// Weather rolls each morning. Rain waters every bed for free; a slug may move
// in after a cloudy night and sit on a crop until you click it away.
export const WEATHER = {
  sunny:  { name: 'Sunny',  weight: 68, waters: false },
  cloudy: { name: 'Cloudy', weight: 17, waters: false },
  rainy:  { name: 'Rainy',  weight: 15, waters: true },
};
export const SLUG_CHANCE_PER_DAY = 0.14;
export const MOISTURE_AFTER_WATER = 100;
export const MOISTURE_DRY_PER_DAY = 55;

export const TOOLS = [
  { id: 'seed',    name: 'Plant',    key: '1', hint: 'Click an empty bed to plant the chosen seed' },
  { id: 'water',   name: 'Water',    key: '2', hint: 'Click a bed to water it — crops only grow on wet soil' },
  { id: 'harvest', name: 'Harvest',  key: '3', hint: 'Click a ripe crop to pick it into your basket' },
  { id: 'shovel',  name: 'Clear',    key: '4', hint: 'Click a bed to dig a crop out and free the soil' },
];

export const SHOP_SEED_BONUS = 0;
