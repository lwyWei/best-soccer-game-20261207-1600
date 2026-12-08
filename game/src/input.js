// input.js — keyboard and mouse input: movement keys, shoot, pass,
// sprint, mute, and the canvas position of the mouse pointer.
import { PITCH } from './config.js';

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: PITCH.width / 2, y: PITCH.height / 2, clicked: false, clickX: 0, clickY: 0 },
    shootPressed: false,
    passPressed: false,
    anyKeyPressed: false,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
  };

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    input.anyKeyPressed = true;
    const mapped = KEYMAP[e.code];
    if (mapped) input.keys.add(mapped);
    if (e.code === 'Space' && !e.repeat) input.shootPressed = true;
    if ((e.code === 'KeyX' || e.code === 'KeyP') && !e.repeat) input.passPressed = true;
    if (e.code === 'KeyM' && !e.repeat) input.mutePressed = true;
    if (e.code === 'Enter' && !e.repeat) input.startPressed = true;
    if (e.code === 'KeyR' && !e.repeat) input.restartPressed = true;
  });
  window.addEventListener('keyup', (e) => {
    const mapped = KEYMAP[e.code];
    if (mapped) input.keys.delete(mapped);
  });
  window.addEventListener('blur', () => input.keys.clear());

  function toGameCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PITCH.width,
      y: ((e.clientY - rect.top) / rect.height) * PITCH.height,
    };
  }
  canvas.addEventListener('mousemove', (e) => {
    const p = toGameCoords(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toGameCoords(e);
    input.mouse.clicked = true;
    input.mouse.clickX = p.x;
    input.mouse.clickY = p.y;
    input.anyKeyPressed = true;
    input.startPressed = true; // clicking also starts from the title screen
  });

  return input;
}

export function moveVector(input) {
  let dx = 0;
  let dy = 0;
  if (input.keys.has('left')) dx -= 1;
  if (input.keys.has('right')) dx += 1;
  if (input.keys.has('up')) dy -= 1;
  if (input.keys.has('down')) dy += 1;
  return { dx, dy, sprint: input.keys.has('sprint') };
}

// Consume one-shot presses after the game loop reads them.
export function consumePresses(input) {
  const out = {
    shoot: input.shootPressed,
    pass: input.passPressed,
    mute: input.mutePressed,
    start: input.startPressed,
    restart: input.restartPressed,
    click: input.mouse.clicked,
    clickX: input.mouse.clickX,
    clickY: input.mouse.clickY,
  };
  input.shootPressed = false;
  input.passPressed = false;
  input.mutePressed = false;
  input.startPressed = false;
  input.restartPressed = false;
  input.mouse.clicked = false;
  return out;
}
