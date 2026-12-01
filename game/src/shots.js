// Deterministic screenshot scenes for Verdant Acres: `?shot=start|play|end`
// builds a fixed garden from the seed so the dossier screenshots are real
// renders of the game's own code, identical on every run. Normal play ignores
// the shot parameter entirely.

import { CROP_ORDER, CROPS } from './config.js';
import { newGame, plantSeed, waterPlot, harvestPlot, cropValue, seasonOf } from './state.js';
import { mulberry32, pick } from './random.js';

// Fill a garden with a plausible mid-game mix: beds at every growth stage.
function scatterGarden(state, rand) {
  const ids = CROP_ORDER;
  for (let i = 0; i < state.plots.length; i += 1) {
    const roll = rand();
    if (roll < 0.18) continue; // a few empty beds
    const cropId = pick(rand, ids);
    const plot = state.plots[i];
    plot.crop = cropId;
    const days = CROPS[cropId].days;
    // Growth from sprout to mature, weighted toward mid-growth.
    plot.growth = Math.min(days, Math.floor(rand() * (days + 1)));
    plot.moisture = rand() < 0.6 ? 60 + Math.floor(rand() * 40) : 10 + Math.floor(rand() * 30);
  }
}

function plantAndWater(state, col, row, cropId, growth, moisture) {
  // Clear the bed first so the showcase row reads exactly as staged,
  // whatever the scatter pass planted there.
  const target = state.plots[row * 6 + col];
  target.crop = null;
  target.growth = 0;
  target.moisture = 0;
  state.selectedCrop = cropId;
  plantSeed(state, col, row);
  const plot = state.plots[row * 6 + col];
  plot.growth = growth;
  plot.moisture = moisture;
}

// The three screenshot scenes, in dossier order.
export const SHOT_NAMES = ['start', 'play', 'end'];

export function buildShot(shot, seed = 1) {
  const state = newGame(seed);
  const rand = mulberry32(seed * 7919 + shot.length * 131);
  if (shot === 'start') {
    // Title screen over a garden that already shows every growth stage.
    state.screen = 'title';
    scatterGarden(state, rand);
    state.coins = 0;
    return state;
  }
  if (shot === 'play') {
    // Summer, day 7: beds at several stages, the watering can in hand, a
    // seed pouch and a harvest basket that already hold something.
    state.screen = 'play';
    state.day = 7;
    state.coins = 42;
    state.totalHarvested = 6;
    state.totalEarned = 42;
    state.harvested = { carrot: 3, tomato: 2, pumpkin: 0, snowpea: 1 };
    state.seeds = { carrot: 5, tomato: 3, pumpkin: 2, snowpea: 4 };
    state.tool = 'can';
    state.selectedCrop = 'tomato';
    scatterGarden(state, rand);
    // Make sure the first row reads clearly: seed, sprout, growing, mature.
    plantAndWater(state, 0, 0, 'carrot', 0, 80);
    plantAndWater(state, 1, 0, 'carrot', 1, 90);
    plantAndWater(state, 2, 0, 'tomato', 2, 70);
    plantAndWater(state, 3, 0, 'tomato', CROPS.tomato.days, 40);
    plantAndWater(state, 4, 0, 'pumpkin', 2, 85);
    plantAndWater(state, 5, 0, 'snowpea', CROPS.snowpea.days, 30);
    state.message = 'Summer day 2 — water the thirsty beds, then harvest the ripe ones!';
    return state;
  }
  if (shot === 'end') {
    // Game over after a full year: the final score on screen.
    state.screen = 'over';
    state.day = 20;
    state.coins = 187;
    state.totalHarvested = 23;
    state.totalEarned = 187;
    state.harvested = { carrot: 8, tomato: 6, pumpkin: 4, snowpea: 5 };
    scatterGarden(state, rand);
    state.message = 'Year complete!';
    return state;
  }
  return state;
}
