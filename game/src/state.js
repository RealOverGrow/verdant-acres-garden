// Game state and rules for Verdant Acres: the garden grid, the day and season
// calendar, seeds and harvests, and every action a player can take. Rendering
// and input live elsewhere; this file is the whole ruleset, testable alone.

import { CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS, WATER_DRAIN_PER_DAY, WATER_FULL } from './config.js';
import { mulberry32 } from './random.js';

export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 20 days, one year

// A plot: { crop: null | cropId, growth: 0..days, moisture: 0..100, ready: bool }
function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0 };
}

export function newGame(seed = 1) {
  const seeds = {};
  const harvested = {};
  for (const id of CROP_ORDER) {
    seeds[id] = CROPS[id].startSeeds;
    harvested[id] = 0;
  }
  return {
    seed,
    rand: mulberry32(seed),
    screen: 'title', // title | play | over
    day: 1, // 1..20
    coins: 0,
    totalHarvested: 0,
    totalEarned: 0,
    seeds,
    harvested,
    plots: Array.from({ length: 24 }, () => emptyPlot()),
    tool: 'seeds',
    selectedCrop: 'carrot',
    muted: false,
    paused: false,
    message: 'Welcome to Verdant Acres! Press Enter to start.',
    messageAge: 0,
    hover: null, // {col,row} of the plot under the cursor
    dayFlash: 0, // frames left of the "new day" banner
    lastSeasonIndex: 0,
  };
}

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonOf(state) {
  return SEASONS[seasonIndexOf(state.day)];
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(state) {
  return seasonOf(state).name;
}

// Value of one harvested crop, doubled in its favourite season.
export function cropValue(state, cropId) {
  const crop = CROPS[cropId];
  const bonus = crop.season === seasonOf(state).id;
  return { coins: crop.value * (bonus ? 2 : 1), bonus };
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= 6 || row < 0 || row >= 4) return null;
  return state.plots[row * 6 + col];
}

export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.growth >= CROPS[plot.crop].days;
}

// Growth stage 0..3 for drawing: 0 seed, 1 sprout, 2 growing, 3 mature.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  if (isMature(plot)) return 3;
  const crop = CROPS[plot.crop];
  return Math.min(2, Math.floor((plot.growth / crop.days) * 3));
}

function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (plot.crop) { say(state, 'That bed is already planted.'); return false; }
  const crop = CROPS[state.selectedCrop];
  if (state.seeds[crop.id] <= 0) {
    say(state, `Out of ${crop.name} seeds — buy more with the + button!`);
    return 'empty';
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.moisture = 0;
  say(state, `Planted a ${crop.name} seed. Water it so it grows!`);
  return true;
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (!plot.crop) { say(state, 'Nothing planted here to water.'); return false; }
  if (isMature(plot)) { say(state, 'It is ripe — harvest it instead of watering!'); return false; }
  plot.moisture = WATER_FULL;
  say(state, `Watered the ${CROPS[plot.crop].name}.`);
  return true;
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (!plot.crop) { say(state, 'Nothing to harvest here.'); return false; }
  if (!isMature(plot)) { say(state, 'Not ripe yet — keep watering it.'); return false; }
  const { coins, bonus } = cropValue(state, plot.crop);
  const name = CROPS[plot.crop].name;
  state.coins += coins;
  state.totalEarned += coins;
  state.totalHarvested += 1;
  state.harvested[plot.crop] += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  say(state, bonus
    ? `Harvested a ${name} in its favourite season: +${coins} coins!`
    : `Harvested a ${name}: +${coins} coins.`);
  return coins;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `A ${crop.name} seed costs ${crop.seedCost} coins — you have ${state.coins}.`);
    return 'poor';
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

// How many beds hold a ripe crop right now (for the HUD hint and tests).
export function countRipe(state) {
  return state.plots.filter((p) => isMature(p)).length;
}

export function countPlanted(state) {
  return state.plots.filter((p) => p.crop !== null).length;
}
