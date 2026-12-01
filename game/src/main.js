// Verdant Acres — entry point. Boots the canvas, runs the frame loop, owns
// the day/season clock, and wires input to the state. Play it with keyboard
// and mouse; `?shot=start|play|end&seed=1` renders a deterministic scene for
// screenshots instead of a fresh title screen.

import { CANVAS_W, CANVAS_H, WATER_DRAIN_PER_DAY } from './config.js';
import { newGame, seasonIndexOf, seasonOf, TOTAL_DAYS } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMouseMove } from './input.js';
import { sfx, setMuted } from './audio.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

let state = shot ? buildShot(shot, seed) : newGame(seed);
let lastTime = 0;

function describe(state) {
  if (state.screen === 'title') return 'Verdant Acres title screen. Press Enter to start gardening.';
  if (state.screen === 'over') {
    return `Game over. Final score ${state.coins} coins, ${state.totalHarvested} crops harvested. Press Enter to play again.`;
  }
  const season = seasonOf(state);
  return `Day ${state.day} of ${TOTAL_DAYS}, ${season.name}. Coins ${state.coins}. Harvested ${state.totalHarvested}. ${state.message}`;
}

function syncStatus() {
  if (statusEl) statusEl.textContent = describe(state);
}

export function startGame() {
  const fresh = newGame(state.seed);
  fresh.screen = 'play';
  state = fresh;
  syncStatus();
}

export function nextDay() {
  if (state.screen !== 'play') return;
  // Dawn: every watered crop grows one step; moisture drains.
  for (const plot of state.plots) {
    if (plot.crop && plot.moisture > 0) {
      plot.growth = Math.min(plot.growth + 1, 99);
    }
    plot.moisture = Math.max(0, plot.moisture - WATER_DRAIN_PER_DAY);
  }
  const before = seasonIndexOf(state.day);
  state.day += 1;
  state.dayFlash = 90;
  if (state.day > TOTAL_DAYS) {
    state.screen = 'over';
    state.message = 'Year complete!';
    sfx.season();
  } else {
    sfx.day();
    if (seasonIndexOf(state.day) !== before) sfx.season();
  }
  syncStatus();
}

export function restartGame() {
  startGame();
}

function frame(time) {
  const dt = Math.min(100, time - lastTime);
  lastTime = time;
  if (state.messageAge < 10000) state.messageAge += dt;
  if (state.dayFlash > 0) state.dayFlash -= 1;
  render(ctx, state, time);
  requestAnimationFrame(frame);
}

function toCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

canvas.addEventListener('click', (event) => {
  const p = toCanvasPoint(event);
  if (state.screen === 'title') { startGame(); return; }
  if (state.screen === 'over') { restartGame(); return; }
  handleClick(state, p.x, p.y, nextDay);
  syncStatus();
});
canvas.addEventListener('mousemove', (event) => {
  const p = toCanvasPoint(event);
  handleMouseMove(state, p.x, p.y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (event.key === 'p' || event.key === 'P') {
    if (state.screen === 'play') state.paused = !state.paused;
    return;
  }
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key, startGame, nextDay, restartGame);
  syncStatus();
});

syncStatus();
requestAnimationFrame(frame);

// Play-tests and screenshots read live state through this hook.
window.__gameState = () => state;

// Screenshots wait for this flag: one frame has rendered the shot scene.
if (shot) {
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}
