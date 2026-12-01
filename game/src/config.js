// Tuning and content for Verdant Acres: crops, seasons, prices and layout.
// One file holds every number a designer would tweak, so balancing the game
// never means hunting through the drawing or input code.

export const CANVAS_W = 960;
export const CANVAS_H = 720;

// The garden grid: 6 beds across, 4 down, drawn right of the sidebar.
export const GRID = { cols: 6, rows: 4, x: 196, y: 84, w: 118, h: 138, gap: 8 };
export const SIDEBAR = { x: 0, y: 64, w: 176, h: 656 };
export const HUD = { x: 0, y: 0, w: 960, h: 64 };

export const DAYS_PER_SEASON = 5;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#bfe8a8', soil: '#6b4a2f' },
  { id: 'summer', name: 'Summer', color: '#f2c531', sky: '#ffe9a8', soil: '#7a5233' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: '#f7c98f', soil: '#5f4128' },
  { id: 'winter', name: 'Winter', color: '#8fc3e8', sky: '#d7e9f7', soil: '#4a3a2c' },
];

// Each crop: days of watering to mature, base coin value, seed price, and the
// season it loves (harvests in its favourite season pay double).
export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Carrot', key: '1', days: 2, value: 6, seedCost: 2,
    season: 'spring', leaf: '#3f9e3f', fruit: '#e8862e', startSeeds: 8,
  },
  tomato: {
    id: 'tomato', name: 'Tomato', key: '2', days: 3, value: 10, seedCost: 3,
    season: 'summer', leaf: '#2f8f3a', fruit: '#d9382b', startSeeds: 6,
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', key: '3', days: 4, value: 18, seedCost: 5,
    season: 'autumn', leaf: '#2e7d32', fruit: '#e07b1f', startSeeds: 4,
  },
  snowpea: {
    id: 'snowpea', name: 'Snowpea', key: '4', days: 3, value: 14, seedCost: 4,
    season: 'winter', leaf: '#4a9e6d', fruit: '#7fd6a4', startSeeds: 5,
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'snowpea'];

export const TOOLS = {
  seeds: { id: 'seeds', name: 'Seed pouch', key: '1' },
  can: { id: 'can', name: 'Watering can', key: 'C' },
  hand: { id: 'hand', name: 'Harvest hand', key: 'H' },
};

// A crop at full growth needs this many watered days; moisture is 0..100 and
// watering fills it. A crop only grows on a day it was watered.
export const WATER_FULL = 100;
export const WATER_DRAIN_PER_DAY = 55;

// The year in full: four seasons back to back, then the game is over.
export const TOTAL_SEASONS = SEASONS.length;
