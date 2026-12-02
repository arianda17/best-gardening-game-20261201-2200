// Garden rules and state: beds, crops, water, seasons, pests. step() advances time.
import { CROPS, DAYS_PER_SEASON, DAY_LENGTH, GRID, SEASONS, TOOLS } from './config.js';

const BEDS = GRID.cols * GRID.rows;

function bedIndex(col, row) { return row * GRID.cols + col; }

export function createWorld(random) {
  const beds = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      beds.push({ col: c, row: r, crop: null, stage: 0, progress: 0, water: 0.3, pest: false, pestTimer: 0 });
    }
  }
  const state = {
    beds, seeds: { carrot: 3, tomato: 2, pumpkin: 1, sunflower: 2 },
    coins: 20, day: 0, season: 0, selectedTool: 'plant', selectedSeed: 'carrot',
    canWater: 100, score: 0, harvested: 0, pestsSpawned: 0, pestTimer: 6,
    elapsed: 0,
  };

  function reset() {
    for (const b of beds) { b.crop = null; b.stage = 0; b.progress = 0; b.water = 0.3; b.pest = false; b.pestTimer = 0; }
    state.seeds = { carrot: 3, tomato: 2, pumpkin: 1, sunflower: 2 };
    state.coins = 20; state.day = 0; state.season = 0;
    state.selectedTool = 'plant'; state.selectedSeed = 'carrot';
    state.canWater = 100; state.score = 0; state.harvested = 0;
    state.pestsSpawned = 0; state.pestTimer = 6;
    state.elapsed = 0;
  }

  function cropOf(id) { return CROPS.find((c) => c.id === id); }

  function bedAt(px, py) {
    const gx = (px - GRID.originX) / (GRID.bedW + GRID.gap);
    const gy = (py - GRID.originY) / (GRID.bedH + GRID.gap);
    const c = Math.floor(gx); const r = Math.floor(gy);
    if (c < 0 || c >= GRID.cols || r < 0 || r >= GRID.rows) return null;
    const lx = px - (GRID.originX + c * (GRID.bedW + GRID.gap));
    const ly = py - (GRID.originY + r * (GRID.bedH + GRID.gap));
    if (lx < 0 || lx > GRID.bedW || ly < 0 || ly > GRID.bedH) return null;
    return beds[bedIndex(c, r)];
  }

  function handleClick(px, py) {
    const bed = bedAt(px, py);
    if (!bed) {
      // toolbar region handled by input; here just beds
      return;
    }
    if (state.selectedTool === 'plant') {
      if (bed.crop === null && state.seeds[state.selectedSeed] > 0) {
        bed.crop = state.selectedSeed; bed.stage = 1; bed.progress = 0; bed.water = 0.6;
        state.seeds[state.selectedSeed]--;
      }
    } else if (state.selectedTool === 'water') {
      if (bed.crop !== null && state.canWater >= 10) {
        bed.water = Math.min(1, bed.water + 0.45);
        state.canWater = Math.max(0, state.canWater - 10);
      }
    } else if (state.selectedTool === 'harvest') {
      if (bed.crop !== null && bed.stage >= 4) {
        const crop = cropOf(bed.crop);
        state.coins += crop.harvestValue; state.score += crop.harvestValue; state.harvested++;
        bed.crop = null; bed.stage = 0; bed.progress = 0; bed.water = 0.3; bed.pest = false;
      }
    } else if (state.selectedTool === 'pest') {
      if (bed.pest) { bed.pest = false; }
    }
  }

  function selectTool(t) { if (TOOLS.includes(t)) state.selectedTool = t; }
  function selectSeed(id) { if (state.seeds[id] !== undefined) state.selectedSeed = id; }
  function buySeed(id) {
    const crop = cropOf(id);
    if (state.coins >= crop.seedCost) { state.coins -= crop.seedCost; state.seeds[id]++; }
  }
  function refillCan() {
    if (state.coins >= 3) { state.coins -= 3; state.canWater = 100; }
  }

  function step(dt) {
    state.day += dt / DAY_LENGTH;
    state.elapsed += dt;
    const newSeason = Math.floor(state.day / DAYS_PER_SEASON) % 4;
    state.season = newSeason;

    // water decay
    for (const b of beds) {
      if (b.crop) {
        b.water = Math.max(0, b.water - 0.02 * dt);
        const crop = cropOf(b.crop);
        const seasonBonus = (state.season === crop.bestSeason) ? 1.3 : 0.85;
        const waterFactor = b.water > 0.15 ? 1 : 0.3;
        const pestPenalty = b.pest ? 0.2 : 1;
        b.progress += (dt / DAY_LENGTH) * seasonBonus * waterFactor * pestPenalty;
        // stage thresholds
        const total = crop.growDays;
        if (b.progress >= total) { b.stage = 4; }
        else if (b.progress >= total * 0.6) { b.stage = 3; }
        else if (b.progress >= total * 0.3) { b.stage = 2; }
        else { b.stage = 1; }
        // pest kills if left too long
        if (b.pest) {
          b.pestTimer += dt;
          if (b.pestTimer > 8) { b.crop = null; b.stage = 0; b.progress = 0; b.pest = false; }
        }
      }
      // refill water slowly in rain (spring)
      if (state.season === 0) b.water = Math.min(1, b.water + 0.005 * dt);
    }

    // pest spawning
    state.pestTimer -= dt;
    if (state.pestTimer <= 0) {
      const candidates = beds.filter((b) => b.crop && !b.pest);
      if (candidates.length > 0) {
        const idx = Math.floor(random() * candidates.length);
        candidates[idx].pest = true;
        candidates[idx].pestTimer = 0;
        state.pestsSpawned++;
      }
      state.pestTimer = 5 + random() * 6;
    }

    // can water regen slightly
    state.canWater = Math.min(100, state.canWater + 0.5 * dt);
  }

  reset();
  return { state, reset, step, handleClick, selectTool, selectSeed, buySeed, refillCan, bedAt };
}