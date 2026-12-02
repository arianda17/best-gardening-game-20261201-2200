// Drawing: simple fixed 1280x720 canvas, no scaling transforms.
import { CROPS, DAYS_PER_SEASON, DAY_LENGTH, GRID, PALETTE, SEASONS, TOOLS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const FIELD_WIDTH = 1280, FIELD_HEIGHT = 720;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  // Force canvas to 1280x720 backing store
  canvas.width = FIELD_WIDTH;
  canvas.height = FIELD_HEIGHT;

  const fonts = new Map();
  function text(value, x, y, size, color, align, baseline = 'alphabetic') {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    ctx.font = fonts.get(size);
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = baseline;
    ctx.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  }

  function drawPlant(cropId, stage, x, y, w, h, t) {
    const crop = CROPS.find((c) => c.id === cropId) || { color: '#8d6e63' };
    const cx = x + w / 2, cy = y + h - 6;
    if (stage <= 1) {
      ctx.fillStyle = '#c8e6c9';
      ctx.beginPath(); ctx.arc(cx, cy - 10, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4caf50'; ctx.fillRect(cx - 2, cy - 20, 4, 14);
      ctx.fillStyle = '#66bb6a';
      ctx.beginPath(); ctx.arc(cx - 6, cy - 14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 6, cy - 14, 5, 0, Math.PI * 2); ctx.fill();
    } else if (stage <= 3) {
      ctx.fillStyle = '#5d4037'; ctx.fillRect(cx - 4, y + h - 40, 8, 38);
      ctx.fillStyle = stage === 3 ? '#8bc34a' : '#43a047';
      ctx.beginPath(); ctx.ellipse(cx - w * 0.45, cy - 14, 16, 10, Math.sin(t) * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + w * 0.45, cy - 14, 16, 10, -Math.sin(t) * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - w * 0.55, cy + 6, 14, 9, Math.sin(t) * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + w * 0.55, cy + 6, 14, 9, -Math.sin(t) * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(cx, cy - 10, Math.min(8, w * 0.5), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#5d4037'; ctx.fillRect(cx - 5, y + h - 52, 10, 50);
      ctx.fillStyle = '#43a047';
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + t * 0.5;
        const lx = cx + Math.cos(ang) * 14, ly = cy - 18 + Math.sin(ang) * 6;
        ctx.beginPath(); ctx.ellipse(lx, ly, 10, 7, ang, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(cx - 6, cy - 16, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 7, cy - 18, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 1, cy - 10, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.9 + Math.sin(t * 3) * 0.1;
      ctx.fillRect(cx - 1, cy - 20, 2, 4);
      ctx.globalAlpha = 1;
    }
  }

  function drawBed(bed, x, y, t) {
    const hydrated = bed.water > 0.15;
    ctx.fillStyle = hydrated ? '#a1887f' : '#4e342e';
    roundRect(x + 8, y + 10, GRID.bedW - 16, GRID.bedH - 20, 10); ctx.fill();
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3; roundRect(x + 8, y + 10, GRID.bedW - 16, GRID.bedH - 20, 10); ctx.stroke();
    const wl = bed.water * (GRID.bedH - 40);
    ctx.fillStyle = PALETTE.water; ctx.globalAlpha = 0.55;
    ctx.fillRect(x + 12, y + GRID.bedH - 22 - wl, GRID.bedW - 24, wl);
    ctx.globalAlpha = 1;
    if (bed.pest) {
      ctx.fillStyle = PALETTE.pest;
      ctx.beginPath(); ctx.arc(x + GRID.bedW - 24, y + 26, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', x + GRID.bedW - 24, y + 31);
    }
    if (bed.crop) {
      drawPlant(bed.crop, bed.stage, x + 8, y + 8, GRID.bedW - 16, GRID.bedH - 20, t);
    } else {
      ctx.fillStyle = hydrated ? '#8d6e63' : '#795548';
      ctx.beginPath(); ctx.arc(x + GRID.bedW / 2, y + GRID.bedH - 28, 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawWateringCan(x, y, level, t) {
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.lineTo(x + 30, y + 30); ctx.lineTo(x + 6, y + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8860b'; ctx.fillRect(x + 18, y + 30, 10, 22);
    if (level > 0) {
      ctx.strokeStyle = '#29b6f6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 30, y + 6); ctx.lineTo(x + 46, y + 26 + Math.sin(t * 12) * 2); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#4fc3f7';
        ctx.beginPath(); ctx.arc(x + 40 + i * 4, y + 20 + Math.sin(t * 10 + i) * 4, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#29b6f6'; ctx.globalAlpha = 0.7;
    ctx.fillRect(x + 10, y + 6, 20, Math.max(0, 14 * (level / 100)));
    ctx.globalAlpha = 1;
  }

  function drawWateringInUse(x, y, t) {
    // Watering can held over the bed, angled, with droplets falling into wet soil
    const cx = x + GRID.bedW / 2;
    const cy = y - 10;
    // Wet/darkened soil patch under the can
    ctx.fillStyle = '#3e2723';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(cx + 20, y + GRID.bedH - 40, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Water droplets falling from can spout to soil
    ctx.fillStyle = '#4fc3f7';
    for (let i = 0; i < 6; i++) {
      const fall = ((t * 60 + i * 14) % 50);
      const dy = cy + 40 + fall;
      const dx = cx + 34 + Math.sin(i * 1.7) * 4;
      ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill();
    }
    // Watering can body (yellow), tilted
    ctx.save();
    ctx.translate(cx + 4, cy + 18);
    ctx.rotate(0.35);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(30, 0); ctx.lineTo(26, 28); ctx.lineTo(2, 28); ctx.closePath(); ctx.fill();
    // Spout
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, 4); ctx.lineTo(48, 18); ctx.stroke();
    ctx.restore();
    // Extra splash particles near soil
    ctx.fillStyle = '#81d4fa';
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + t * 2;
      ctx.beginPath(); ctx.arc(cx + 20 + Math.cos(ang) * 18, y + GRID.bedH - 38 + Math.sin(ang) * 8, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawHud(state, t, cursorX, cursorY) {
    ctx.fillStyle = PALETTE.panel; ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, FIELD_WIDTH, 92); ctx.globalAlpha = 1;
    drawWateringCan(34, 16, state.canWater, t);
    text(`Day ${Math.floor(state.day) + 1}`, 118, 44, 22, PALETTE.text, 'left');
    text(`Season ${SEASONS[state.season]}  `, 118, 72, 16, PALETTE.muted, 'left');
    text(`Score ${state.score}`, 240, 44, 22, PALETTE.coin, 'left');
    text(`Coins ${state.coins}`, 260, 72, 16, PALETTE.muted, 'left');
    const cx = 600, cy = 48, cell = 14, gap = 3;
    text('Calendar', cx - 10, cy - 10, 14, PALETTE.muted, 'left');
    for (let i = 0; i < DAYS_PER_SEASON; i++) {
      const sx = cx + i * (cell + gap), sy = cy;
      const done = (Math.floor(state.day) % DAYS_PER_SEASON) > i;
      const cur = (Math.floor(state.day) % DAYS_PER_SEASON) === i;
      ctx.fillStyle = cur ? '#ffd54f' : (done ? '#4caf50' : '#37474f');
      ctx.fillRect(sx, sy, cell, cell);
    }
    text(`Day ${(Math.floor(state.day) % DAYS_PER_SEASON) + 1} / ${DAYS_PER_SEASON}`, cx + DAYS_PER_SEASON * (cell + gap) + 8, cy + 7, 12, PALETTE.muted, 'left');
    const ty = 94; const bw = 70, bh = 40, gapx = 10, ox = 24;
    TOOLS.forEach((tool, i) => {
      const sx = ox + i * (bw + gapx);
      const active = state.selectedTool === tool;
      ctx.fillStyle = active ? '#ffd54f' : PALETTE.panel;
      roundRect(sx, ty, bw, bh, 6); ctx.fill();
      ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2; roundRect(sx, ty, bw, bh, 6); ctx.stroke();
      const label = tool.charAt(0).toUpperCase() + tool.slice(1);
      ctx.fillStyle = active ? '#263238' : PALETTE.text;
      text(label, sx + bw / 2, ty + bh / 2 + 5, 14, active ? '#263238' : PALETTE.text, 'center', 'middle');
    });
    text(`1 2 3 4 = tools   B=buy seed   R=refill can   P=pause`, ox, ty + bh + 16, 12, PALETTE.muted, 'left');
    const ix = 900, iy = 24, iw = 360, ih = 60;
    ctx.fillStyle = PALETTE.panel; ctx.globalAlpha = 0.85;
    ctx.fillRect(ix, iy, iw, ih); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2; ctx.strokeRect(ix, iy, iw, ih);
    text('Seeds & Harvest', ix + 12, iy + 20, 14, PALETTE.text, 'left');
    let sx = ix + 12, sy = iy + 36;
    CROPS.forEach((crop) => {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(sx, sy + 2, 7, 0, Math.PI * 2); ctx.fill();
      text(`${state.seeds[crop.id] || 0}`, sx + 14, sy + 7, 13, PALETTE.text, 'left');
      sx += 62;
    });
    text(`Harvested: ${state.harvested}`, sx + 6, sy + 7, 13, PALETTE.coin, 'left');
    const seed = CROPS.find((c) => c.id === state.selectedSeed);
    if (seed) {
      ctx.fillStyle = seed.color; ctx.globalAlpha = 0.35;
      ctx.beginPath(); ctx.arc(cursorX, cursorY, 10, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  function drawPanel(title, lines, prompt) {
    const w = 640, h = 340, x = (FIELD_WIDTH - w) / 2, y = (FIELD_HEIGHT - h) / 2;
    ctx.fillStyle = PALETTE.panel; ctx.globalAlpha = 0.95;
    roundRect(x, y, w, h, 12); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; roundRect(x, y, w, h, 12); ctx.stroke();
    ctx.textBaseline = 'alphabetic';
    text(title, FIELD_WIDTH / 2, y + 80, 46, '#ffd54f', 'center');
    for (let i = 0; i < lines.length; i++) {
      text(lines[i], FIELD_WIDTH / 2, y + 140 + i * 30, 18, PALETTE.text, 'center');
    }
    text(prompt, FIELD_WIDTH / 2, y + h - 60, 20, '#eceff1', 'center');
  }

  function drawField(state, t) {
    ctx.fillStyle = '#87ceeb'; ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
    ctx.fillStyle = '#2e7d32'; ctx.fillRect(0, 560, FIELD_WIDTH, FIELD_HEIGHT - 560);
    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    for (let i = 0; i < FIELD_WIDTH; i += 40) {
      const h = 20 + Math.sin((i + t * 20) * 0.05) * 6;
      if (i === 0) ctx.moveTo(i, 560);
      else ctx.lineTo(i, 560 - h);
    }
    ctx.lineTo(FIELD_WIDTH, 560); ctx.fill();

    const beds = state.beds;
    const colW = GRID.bedW + GRID.gap;
    const rowH = GRID.bedH + GRID.gap;
    beds.forEach((b) => {
      const x = GRID.originX + b.col * colW;
      const y = GRID.originY + b.row * rowH;
      drawBed(b, x, y, t);
    });
  }

  function draw(state, screen, best, cursorX, cursorY, scene) {
    const t = state.elapsed;
    // No transforms — draw directly at 1:1
    drawField(state, t);
    if (screen === SCREEN_TITLE) {
      drawPanel('Greenward', ['Plant seeds, water your beds and watch them grow.', 'Each season different crops thrive. Watch out for pests!', `Best season score: ${best}`], 'Press Space or click to start');
      return;
    }
    drawHud(state, t, cursorX, cursorY);
    // Watering can in use over a bed (shot scene)
    if (scene && scene.wateringBed) {
      const wb = scene.wateringBed;
      const x = GRID.originX + wb.col * (GRID.bedW + GRID.gap);
      const y = GRID.originY + wb.row * (GRID.bedH + GRID.gap);
      drawWateringInUse(x, y, t);
    }
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['Take a breath. Your garden waits.'], 'Press P to resume');
      return;
    }
    if (screen === SCREEN_OVER) {
      const season = SEASONS[state.season];
      drawPanel(`Season ${season} complete`, [
        `Harvested ${state.harvested} crops this season.`,
        `Season score: ${state.score}`,
        `Best score: ${best}`,
      ], 'Press Space or click to plant again');
      return;
    }
  }

  return { draw, resize: () => {} };
}

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';