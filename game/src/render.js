// Canvas drawing for Verdant Acres: the HUD with coins and the season
// calendar, the sidebar with the seed and harvest inventory and the watering
// can in hand, the garden beds with crops at four growth stages, and the
// title and game-over screens. All art is drawn shapes, no image files.

import { CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, DAYS_PER_SEASON, GRID, HUD, SEASONS, SIDEBAR } from './config.js';
import { dayInSeason, growthStage, isMature, seasonIndexOf, seasonOf, TOTAL_DAYS } from './state.js';

const FONT = (px, bold = false) => `${bold ? 'bold ' : ''}${px}px "Trebuchet MS", Verdana, sans-serif`;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, { font = FONT(14), color = '#fff', align = 'left', baseline = 'alphabetic' } = {}) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

// ---- crop drawing: one plant per growth stage, drawn from shapes ----

function drawCrop(ctx, crop, stage, cx, baseY, size, time = 0) {
  const s = size / 40;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    // A seed: two dots in the soil.
    ctx.fillStyle = '#e8d9a8';
    ctx.beginPath(); ctx.arc(-5, -2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -3, 3, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // A sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, -10, -9, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -10, 9, -13); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-9, -13, 5, 2.6, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -13, 5, 2.6, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // Growing: a bushy plant, no fruit yet.
    ctx.strokeStyle = '#2c6e2c';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-11, -14, 7], [11, -14, 7], [0, -22, 8], [-6, -8, 6], [6, -8, 6]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.62, dx / 14, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Mature: full plant with its fruit, glowing softly so it reads as ripe.
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time / 300);
    ctx.fillStyle = '#fff7ae';
    ctx.beginPath(); ctx.arc(0, -16, 26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#2c6e2c';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-13, -16, 8], [13, -16, 8], [0, -26, 9], [-7, -9, 6], [7, -9, 6]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.62, dx / 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'carrot') {
      ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, -6); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3f9e3f';
      ctx.fillRect(-5, -14, 3, 9);
      ctx.fillRect(2, -14, 3, 9);
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, -2, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b35a10';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-4, -11); ctx.quadraticCurveTo(-6, 0, -4, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -11); ctx.quadraticCurveTo(6, 0, 4, 7); ctx.stroke();
    } else if (crop.id === 'tomato') {
      for (const [dx, dy] of [[-8, -8], [8, -10], [0, -2]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Snowpea pods.
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, rot] of [[-9, -8, -0.5], [9, -10, 0.5], [0, -2, 0]]) {
        ctx.save();
        ctx.translate(dx, dy); ctx.rotate(rot);
        roundRect(ctx, -3.5, -9, 7, 18, 3.5); ctx.fill();
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

// ---- HUD: coins, season calendar, day counter ----

function drawHUD(ctx, state) {
  ctx.fillStyle = '#22331f';
  ctx.fillRect(HUD.x, HUD.y, HUD.w, HUD.h);
  ctx.fillStyle = '#3a5a34';
  ctx.fillRect(0, HUD.h - 3, HUD.w, 3);

  text(ctx, '🌱 VERDANT ACRES', 16, 40, { font: FONT(24, true), color: '#cde8a8' });
  text(ctx, `🪙 ${state.coins} coins`, 300, 40, { font: FONT(22, true), color: '#ffd94d' });
  text(ctx, `🧺 ${state.totalHarvested} harvested`, 480, 40, { font: FONT(18), color: '#e8f5d8' });

  // Season calendar: four season chips, the current one lit, with the day
  // of the season and the year progress underneath.
  const season = seasonOf(state);
  const calX = 640;
  text(ctx, 'SEASON', calX, 20, { font: FONT(11, true), color: '#9db98f' });
  SEASONS.forEach((s, i) => {
    const x = calX + i * 72;
    const current = i === seasonIndexOf(state.day);
    ctx.fillStyle = current ? s.color : '#31402e';
    roundRect(ctx, x, 26, 64, 24, 6);
    ctx.fill();
    text(ctx, s.name, x + 32, 43, { font: FONT(12, true), color: current ? '#1d2b1a' : '#c9d8bd', align: 'center' });
  });
  text(ctx, `${season.name} · day ${dayInSeason(state)} of ${DAYS_PER_SEASON} · year day ${state.day}/${TOTAL_DAYS}`,
    calX, 60, { font: FONT(12), color: '#c9d8bd' });
}

// ---- sidebar: tools, seed inventory, harvest basket, next day ----

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8fd6';
  roundRect(ctx, -14, -10, 28, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#4a7cc0';
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(28, -14); ctx.lineTo(30, -8); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb2e8';
  ctx.beginPath(); ctx.arc(30, -13, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a7cc0';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-14, 0, 8, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#9ecfff';
  ctx.beginPath(); ctx.arc(33, -6, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, 0, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSidebar(ctx, state) {
  ctx.fillStyle = '#2c3f28';
  ctx.fillRect(SIDEBAR.x, SIDEBAR.y, SIDEBAR.w, SIDEBAR.h);
  ctx.fillStyle = '#3a5a34';
  ctx.fillRect(SIDEBAR.w - 3, SIDEBAR.y, 3, SIDEBAR.h);

  text(ctx, 'TOOLS', 16, 92, { font: FONT(12, true), color: '#9db98f' });
  const tools = [
    { id: 'seeds', label: '🌰 Seed pouch', hint: '1-4' },
    { id: 'can', label: '💧 Watering can', hint: 'C' },
    { id: 'hand', label: '✋ Harvest hand', hint: 'H' },
  ];
  tools.forEach((t, i) => {
    const y = 118 + i * 44;
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#7ec850' : '#22331f';
    roundRect(ctx, 12, y, 152, 38, 8);
    ctx.fill();
    if (active) { ctx.strokeStyle = '#e8f5d8'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, t.label, 22, y + 24, { font: FONT(14, active), color: active ? '#1d2b1a' : '#e8f5d8' });
    text(ctx, t.hint, 150, y + 24, { font: FONT(12), color: active ? '#1d2b1a' : '#9db98f', align: 'right' });
  });

  // The watering can in hand: drawn big under the tools when selected, so
  // the screenshots show it clearly. The seed cards start below it.
  if (state.tool === 'can') {
    drawWateringCan(ctx, 88, 256, 1.4, -0.25);
    text(ctx, 'Watering can in hand', 88, 282, { font: FONT(11), color: '#9ecfff', align: 'center' });
  }

  text(ctx, 'SEEDS  (click to plant, + to buy)', 16, 300, { font: FONT(11, true), color: '#9db98f' });
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 308 + i * 52;
    const selected = state.tool === 'seeds' && state.selectedCrop === id;
    ctx.fillStyle = selected ? '#4a6b3f' : '#22331f';
    roundRect(ctx, 12, y, 112, 46, 8);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; ctx.stroke(); }
    drawCrop(ctx, crop, 3, 34, y + 38, 26);
    text(ctx, crop.name, 52, y + 20, { font: FONT(13, true), color: '#e8f5d8' });
    text(ctx, `×${state.seeds[id]}  ·  ${crop.seedCost}🪙`, 52, y + 37, { font: FONT(11), color: '#c9d8bd' });
    ctx.fillStyle = state.coins >= crop.seedCost ? '#7ec850' : '#5a6b52';
    roundRect(ctx, 128, y + 8, 36, 30, 6);
    ctx.fill();
    text(ctx, '+', 146, y + 30, { font: FONT(18, true), color: '#1d2b1a', align: 'center' });
  });

  text(ctx, 'HARVEST BASKET', 16, 530, { font: FONT(11, true), color: '#9db98f' });
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 542 + i * 16;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(22, y - 4, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name}: ${state.harvested[id]}`, 34, y, { font: FONT(12), color: '#e8f5d8' });
  });

  ctx.fillStyle = '#e07b39';
  roundRect(ctx, 12, 606, 152, 44, 8);
  ctx.fill();
  text(ctx, '☀ Next day  (Space)', 88, 633, { font: FONT(14, true), color: '#fff', align: 'center' });
}

// ---- garden beds ----

function drawPlot(ctx, state, col, row, time) {
  const x = GRID.x + col * (GRID.w + GRID.gap);
  const y = GRID.y + row * (GRID.h + GRID.gap);
  const plot = state.plots[row * GRID.cols + col];
  const hovered = state.hover && state.hover.col === col && state.hover.row === row;

  // Soil bed with a grassy rim.
  ctx.fillStyle = '#4a7a35';
  roundRect(ctx, x - 3, y - 3, GRID.w + 6, GRID.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = plot.moisture > 40 ? '#5d3d24' : '#7a5233';
  roundRect(ctx, x, y, GRID.w, GRID.h, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let f = 1; f < 4; f += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + (f * GRID.h) / 4);
    ctx.lineTo(x + GRID.w - 8, y + (f * GRID.h) / 4);
    ctx.stroke();
  }
  if (hovered && state.screen === 'play') {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 3, y - 3, GRID.w + 6, GRID.h + 6, 10);
    ctx.stroke();
  }

  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(plot);
    drawCrop(ctx, crop, stage, x + GRID.w / 2, y + GRID.h - 34, 52, time);
    if (isMature(plot)) {
      text(ctx, 'RIPE!', x + GRID.w / 2, y + 22, { font: FONT(13, true), color: '#ffe9a8', align: 'center' });
    } else {
      text(ctx, crop.name, x + GRID.w / 2, y + 20, { font: FONT(11), color: '#e8d9c0', align: 'center' });
    }
    // Moisture bar at the foot of the bed.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, x + 12, y + GRID.h - 16, GRID.w - 24, 8, 4);
    ctx.fill();
    ctx.fillStyle = plot.moisture > 40 ? '#4aa3df' : '#c98f2e';
    roundRect(ctx, x + 12, y + GRID.h - 16, (GRID.w - 24) * (plot.moisture / 100), 8, 4);
    ctx.fill();
    text(ctx, plot.moisture > 40 ? '💧 watered' : '💧 dry', x + GRID.w / 2, y + GRID.h - 22, { font: FONT(10), color: '#d7e9f7', align: 'center' });
  } else {
    text(ctx, '+ plant', x + GRID.w / 2, y + GRID.h / 2, { font: FONT(12), color: 'rgba(232,217,192,0.55)', align: 'center' });
  }
}

function drawGarden(ctx, state, time) {
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      drawPlot(ctx, state, col, row, time);
    }
  }
  // Hint line under the garden, on a dark strip so it reads on any sky.
  ctx.fillStyle = 'rgba(20,30,16,0.78)';
  roundRect(ctx, GRID.x, 678, 748, 28, 6);
  ctx.fill();
  text(ctx, state.message, GRID.x + 10, 697, { font: FONT(14), color: '#e8f5d8' });
  if (state.dayFlash > 0) {
    const season = seasonOf(state);
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.dayFlash / 30);
    ctx.fillStyle = 'rgba(20,30,16,0.72)';
    roundRect(ctx, 300, 300, 360, 80, 12);
    ctx.fill();
    text(ctx, `Day ${state.day} — ${season.name}`, 480, 332, { font: FONT(26, true), color: '#ffe9a8', align: 'center' });
    text(ctx, state.day > TOTAL_DAYS ? '' : 'Water your crops!', 480, 362, { font: FONT(15), color: '#e8f5d8', align: 'center' });
    ctx.restore();
  }
}

// ---- title and game-over screens ----

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(15,25,12,0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, '🌻 VERDANT ACRES 🌻', CANVAS_W / 2, 180, { font: FONT(52, true), color: '#cde8a8', align: 'center' });
  text(ctx, 'A gardening game — plant, water, harvest, and beat the seasons.', CANVAS_W / 2, 226, { font: FONT(19), color: '#e8f5d8', align: 'center' });
  text(ctx, 'Plant seeds with keys 1–4, water with C, harvest with H,', CANVAS_W / 2, 300, { font: FONT(16), color: '#c9d8bd', align: 'center' });
  text(ctx, 'advance the day with Space. Crops pay double in their favourite season!', CANVAS_W / 2, 326, { font: FONT(16), color: '#c9d8bd', align: 'center' });
  text(ctx, 'Carrot loves Spring · Tomato loves Summer · Pumpkin loves Autumn · Snowpea loves Winter', CANVAS_W / 2, 360, { font: FONT(14), color: '#ffd94d', align: 'center' });
  const pulse = 0.6 + 0.4 * Math.sin(time / 400);
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press Enter or click to start  ◀', CANVAS_W / 2, 440, { font: FONT(22, true), color: '#fff', align: 'center' });
  ctx.restore();
  text(ctx, '20 days · 4 seasons · one year on the farm', CANVAS_W / 2, 500, { font: FONT(14), color: '#9db98f', align: 'center' });
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(15,25,12,0.86)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, '🎃  YEAR COMPLETE  🎃', CANVAS_W / 2, 170, { font: FONT(44, true), color: '#ffd94d', align: 'center' });
  text(ctx, 'The harvest is in. Here is how your year went:', CANVAS_W / 2, 214, { font: FONT(18), color: '#e8f5d8', align: 'center' });
  text(ctx, `FINAL SCORE: ${state.coins} coins`, CANVAS_W / 2, 300, { font: FONT(34, true), color: '#cde8a8', align: 'center' });
  text(ctx, `${state.totalHarvested} crops harvested  ·  ${state.totalEarned} coins earned`, CANVAS_W / 2, 344, { font: FONT(18), color: '#e8f5d8', align: 'center' });
  const best = CROP_ORDER.reduce((a, b) => (state.harvested[a] >= state.harvested[b] ? a : b));
  text(ctx, `Best crop: ${CROPS[best].name} (${state.harvested[best]} harvested)`, CANVAS_W / 2, 380, { font: FONT(16), color: '#ffd94d', align: 'center' });
  text(ctx, 'Press Enter to play another year', CANVAS_W / 2, 460, { font: FONT(20, true), color: '#fff', align: 'center' });
}

// ---- the frame ----

export function render(ctx, state, time) {
  const season = seasonOf(state);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Soft sun and drifting clouds for the season sky.
  ctx.fillStyle = 'rgba(255,244,180,0.9)';
  ctx.beginPath(); ctx.arc(880, 40, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  const drift = (time / 60) % 200;
  ctx.beginPath(); ctx.ellipse(300 + drift, 46, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(620 - drift * 0.5, 30, 40, 11, 0, 0, Math.PI * 2); ctx.fill();

  drawGarden(ctx, state, time);
  drawSidebar(ctx, state);
  drawHUD(ctx, state);

  if (state.screen === 'title') drawTitle(ctx, state, time);
  if (state.screen === 'over') drawGameOver(ctx, state);
  if (state.paused && state.screen === 'play') {
    ctx.fillStyle = 'rgba(15,25,12,0.6)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    text(ctx, 'PAUSED — press P to resume', CANVAS_W / 2, CANVAS_H / 2, { font: FONT(30, true), color: '#fff', align: 'center' });
  }
}
