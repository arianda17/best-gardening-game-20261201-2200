// Input: keyboard and mouse, stateless action bits + cursor position.
export const ACTION_PLANT = 1;
export const ACTION_WATER = 2;
export const ACTION_HARVEST = 4;
export const ACTION_PEST = 8;
export const ACTION_BUY = 16;
export const ACTION_REFILL = 32;
export const ACTION_CONFIRM = 64;
export const ACTION_PAUSE = 128;

export function createInput(canvas) {
  const state = { dir: 0, actions: 0, cursorX: 0, cursorY: 0, mouseDown: false };
  let pressed = new Set();

  function onKeyDown(e) {
    const k = e.code.toLowerCase();
    pressed.add(k);
    if (k === 'keyw' || k === 'arrowup') state.dir = -1;
    else if (k === 'keys' || k === 'arrowdown') state.dir = 1;
    else if (k === 'space') state.actions |= ACTION_CONFIRM;
    else if (k === 'keyp') state.actions |= ACTION_PAUSE;
    else if (k === 'digit1') state.actions |= ACTION_PLANT;
    else if (k === 'digit2') state.actions |= ACTION_WATER;
    else if (k === 'digit3') state.actions |= ACTION_HARVEST;
    else if (k === 'digit4') state.actions |= ACTION_PEST;
    else if (k === 'keyb') state.actions |= ACTION_BUY;
    else if (k === 'keyr') state.actions |= ACTION_REFILL;
  }

  function onKeyUp(e) {
    const k = e.code.toLowerCase();
    pressed.delete(k);
    if ((k === 'keyw' || k === 'arrowup') && !pressed.has('keys') && !pressed.has('arrowdown')) state.dir = 0;
    else if ((k === 'keys' || k === 'arrowdown') && !pressed.has('keyw') && !pressed.has('arrowup')) state.dir = 0;
    if (k === 'space') state.actions &= ~ACTION_CONFIRM;
    if (k === 'keyp') state.actions &= ~ACTION_PAUSE;
    if (k === 'digit1') state.actions &= ~ACTION_PLANT;
    if (k === 'digit2') state.actions &= ~ACTION_WATER;
    if (k === 'digit3') state.actions &= ~ACTION_HARVEST;
    if (k === 'digit4') state.actions &= ~ACTION_PEST;
    if (k === 'keyb') state.actions &= ~ACTION_BUY;
    if (k === 'keyr') state.actions &= ~ACTION_REFILL;
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    state.cursorX = (e.clientX - rect.left) / rect.width * canvas.width;
    state.cursorY = (e.clientY - rect.top) / rect.height * canvas.height;
  }

  function onMouseDown(e) {
    if (e.button === 0) state.mouseDown = true;
  }

  function onMouseUp(e) {
    if (e.button === 0) state.mouseDown = false;
  }

  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function takeActions() {
    const a = state.actions;
    state.actions = 0;
    return a;
  }

  function direction() {
    if (pressed.has('keya') || pressed.has('arrowleft')) return -1;
    if (pressed.has('keyd') || pressed.has('arrowright')) return 1;
    return state.dir;
  }

  function getCursor() { return { x: state.cursorX, y: state.cursorY, down: state.mouseDown }; }

  return { takeActions, direction, getCursor };
}