// Mouse and keyboard input for Verdant Acres: clicking a bed uses the tool
// in hand, clicking the sidebar picks a tool or a seed or buys one, and the
// keyboard mirrors it all. Coordinates are canvas pixels, so the game plays
// the same at any window size.

import { CROPS, CROP_ORDER, GRID, SIDEBAR } from './config.js';
import { buySeed, harvestPlot, plantSeed, waterPlot } from './state.js';
import { sfx, unlockAudio } from './audio.js';

export function plotFromPoint(x, y) {
  const col = Math.floor((x - GRID.x) / (GRID.w + GRID.gap));
  const row = Math.floor((y - GRID.y) / (GRID.h + GRID.gap));
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  const px = GRID.x + col * (GRID.w + GRID.gap);
  const py = GRID.y + row * (GRID.h + GRID.gap);
  if (x < px || x > px + GRID.w || y < py || y > py + GRID.h) return null;
  return { col, row };
}

// Sidebar hit zones, shared with render.js so clicks land where the art is.
export function sidebarZones() {
  const zones = [];
  // Tool buttons: three stacked rows under the "Tools" heading.
  const tools = ['seeds', 'can', 'hand'];
  tools.forEach((tool, i) => {
    zones.push({ kind: 'tool', tool, x: 12, y: 118 + i * 44, w: 152, h: 38 });
  });
  // Seed cards: one row per crop, with a small "+" buy button at the right.
  CROP_ORDER.forEach((id, i) => {
    const y = 308 + i * 52;
    zones.push({ kind: 'seed', crop: id, x: 12, y, w: 112, h: 46 });
    zones.push({ kind: 'buy', crop: id, x: 128, y: y + 8, w: 36, h: 30 });
  });
  // Next-day button at the bottom of the sidebar.
  zones.push({ kind: 'nextday', x: 12, y: 606, w: 152, h: 44 });
  return zones;
}

function zoneAt(x, y) {
  if (x < SIDEBAR.x || x > SIDEBAR.x + SIDEBAR.w || y < SIDEBAR.y) return null;
  for (const z of sidebarZones()) {
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

// Apply the tool in hand to a bed. Returns true when something happened.
function useToolOnPlot(state, col, row) {
  if (state.tool === 'seeds') {
    const r = plantSeed(state, col, row);
    if (r === true) sfx.plant();
    else if (r === 'empty') sfx.deny();
    return r === true;
  }
  if (state.tool === 'can') {
    const r = waterPlot(state, col, row);
    if (r) sfx.water();
    else sfx.deny();
    return r;
  }
  const coins = harvestPlot(state, col, row);
  if (typeof coins === 'number') { sfx.harvest(); sfx.coin(); return true; }
  sfx.deny();
  return false;
}

export function handleClick(state, x, y, onNextDay) {
  unlockAudio();
  if (state.screen !== 'play') return;
  const zone = zoneAt(x, y);
  if (zone) {
    if (zone.kind === 'tool') {
      state.tool = zone.tool;
      if (zone.tool === 'seeds') state.selectedCrop = state.selectedCrop || 'carrot';
      sfx.click();
      return;
    }
    if (zone.kind === 'seed') {
      state.selectedCrop = zone.crop;
      state.tool = 'seeds';
      sfx.click();
      return;
    }
    if (zone.kind === 'buy') {
      const r = buySeed(state, zone.crop);
      if (r === true) sfx.buy();
      else sfx.deny();
      return;
    }
    if (zone.kind === 'nextday') {
      onNextDay();
      return;
    }
  }
  const plot = plotFromPoint(x, y);
  if (plot) useToolOnPlot(state, plot.col, plot.row);
}

export function handleMouseMove(state, x, y) {
  state.hover = plotFromPoint(x, y);
}

export function handleKey(state, key, onStart, onNextDay, onRestart) {
  unlockAudio();
  if (key === 'Enter') {
    if (state.screen === 'title') { onStart(); return; }
    if (state.screen === 'over') { onRestart(); return; }
  }
  if (state.screen === 'title' && (key === ' ' || key === 'Spacebar')) { onStart(); return; }
  if (state.screen === 'over' && (key === 'r' || key === 'R')) { onRestart(); return; }
  if (state.screen !== 'play' || state.paused) return;
  const crop = CROP_ORDER.find((id) => CROPS[id].key === key);
  if (crop) {
    state.selectedCrop = crop;
    state.tool = 'seeds';
    sfx.click();
    return;
  }
  if (key === 'c' || key === 'C') { state.tool = 'can'; sfx.click(); return; }
  if (key === 'h' || key === 'H') { state.tool = 'hand'; sfx.click(); return; }
  if (key === 'n' || key === 'N') { onNextDay(); return; }
  if (key === ' ') { onNextDay(); return; }
}
