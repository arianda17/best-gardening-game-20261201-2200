// Screenshot scenes behind ?shot=start|play|end. Deterministic: same seed, same frame.
import { CROPS, DAYS_PER_SEASON, DAY_LENGTH, GRID } from './config.js';

const PLAY_SECONDS = 24;
const END_SECONDS = 46;

function autopilot(world) {
  const s = world.state;
  for (const b of s.beds) {
    if (b.pest) world.selectTool('pest');
    else if (b.crop && b.stage >= 4) world.selectTool('harvest');
    else if (b.crop && b.water < 0.35) world.selectTool('water');
    else if (!b.crop && s.seeds[s.selectedSeed] > 0) world.selectTool('plant');
    else continue;
    // find bed pixel center
    const x = GRID.originX + b.col * (GRID.bedW + GRID.gap) + GRID.bedW / 2;
    const y = GRID.originY + b.row * (GRID.bedH + GRID.gap) + GRID.bedH / 2;
    world.handleClick(x, y);
  }
  // refill can if low
  if (s.canWater < 20) world.refillCan();
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: 'title', best: 0 };
  }
  const limit = name === 'end' ? END_SECONDS : PLAY_SECONDS;
  const seedOrder = ['carrot', 'tomato', 'sunflower', 'pumpkin'];
  let si = 0;
  for (let t = 0; t < limit; t += 0.5) {
    // rotate selected seed occasionally
    if (Math.floor(t) % 3 === 0) world.selectSeed(seedOrder[si++ % seedOrder.length]);
    autopilot(world);
    world.step(0.5);
  }
  const over = name === 'end';
  return { screen: over ? 'over' : 'play', best: world.state.score };
}

// Manual staging for the play shot: 12 beds with diverse, clearly different growth stages
export function stageShotPlay(world) {
  world.reset();
  const s = world.state;
  const beds = s.beds;
  // 4x3 grid = 12 beds
  // Row 0: Seedlings (stage 1)
  // Row 1: Growing (stage 2-3)
  // Row 2: Ready to harvest (stage 4)
  // Make sure seeds inventory shows non-zero
  s.seeds = { carrot: 5, tomato: 4, pumpkin: 3, sunflower: 4 };
  s.coins = 128;
  s.day = 18; // Spring season (0), day 18
  s.season = 0;
  s.score = 128;
  s.harvested = 8;
  s.canWater = 85;
  s.selectedTool = 'water';
  s.selectedSeed = 'carrot';
  s.elapsed = 5; // so render animations (water droplets) have a real t

  // Helper to set a bed
  function setBed(col, row, cropId, stage, water = 0.9, pest = false) {
    const b = beds[row * GRID.cols + col];
    b.crop = cropId;
    b.stage = stage;
    b.progress = stage === 1 ? 0.1 : (stage === 2 ? 0.4 : (stage === 3 ? 0.7 : 1.0));
    b.water = water;
    b.pest = pest;
    b.pestTimer = 0;
  }

  // Row 0 (y=0): Seedlings - stage 1, small green shoots
  setBed(0, 0, 'carrot', 1);
  setBed(1, 0, 'tomato', 1);
  setBed(2, 0, 'pumpkin', 1);
  setBed(3, 0, 'sunflower', 1);

  // Row 1 (y=1): Growing - stage 2-3, taller leafy plants
  setBed(0, 1, 'carrot', 2);
  setBed(1, 1, 'tomato', 2);
  setBed(2, 1, 'pumpkin', 3);
  setBed(3, 1, 'sunflower', 3);

  // Row 2 (y=2): Ready to harvest - stage 4, mature with visible fruit/veg
  setBed(0, 2, 'carrot', 4);
  setBed(1, 2, 'tomato', 4);
  setBed(2, 2, 'pumpkin', 4);
  setBed(3, 2, 'sunflower', 4);

  // For the watering can "in use" effect: mark bed (1,1) as being watered
  // We'll use a special flag on the state
  s.__wateringBed = { col: 1, row: 1 };

  return { screen: 'play', best: s.score, wateringBed: s.__wateringBed };
}