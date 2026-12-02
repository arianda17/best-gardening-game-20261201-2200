// Boot and the one loop. Keyboard + mouse, shot states via ?shot=.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_PLANT, ACTION_WATER, ACTION_HARVEST, ACTION_PEST, ACTION_BUY, ACTION_REFILL, ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot, stageShotPlay } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.tabIndex = 0;
canvas.focus();

const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch {} }

function runShot(name) {
  let scene;
  if (name === 'play') {
    scene = stageShotPlay(world);
  } else {
    scene = stageShot(name, world);
  }
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, 0, 0, scene);
    painted += 1;
    if (painted < 2) setTimeout(paint, 16);
    else window.__shotReady = true;
  }
  setTimeout(paint, 16);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(m) { status.textContent = m; }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Water, plant, harvest!');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    announce(`Season complete. Score ${world.state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
    const s = world.state;
    if (actions & ACTION_PLANT) s.selectedTool = 'plant';
    if (actions & ACTION_WATER) s.selectedTool = 'water';
    if (actions & ACTION_HARVEST) s.selectedTool = 'harvest';
    if (actions & ACTION_PEST) s.selectedTool = 'pest';
    if (actions & ACTION_BUY) world.buySeed(s.selectedSeed);
    if (actions & ACTION_REFILL) world.refillCan();
    const cur = input.getCursor();
    if (cur.down) {
      if (screen === SCREEN_PLAY) world.handleClick(cur.x, cur.y);
      else if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) { world.step(STEP); return; }
    world.step(STEP);
    if (world.state.day >= 40) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    const cur = input.getCursor();
    renderer.draw(world.state, screen, best, cur.x, cur.y);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });

  announce('Greenward. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();