// WORD RAIN — main.js
// One job: boot the game and wire input to it. Keyboard types letters,
// Enter scores, Backspace drops, H hints, P pauses, M mutes, R restarts,
// 1/2 pick a mode, Escape goes back to the menu. Clicking a falling letter
// catches it too, and clicking a menu card picks that mode.

import { CONFIG } from './config.js';
import { makeAudio } from './audio.js';
import { makeGame } from './game.js';
import { makeRenderer } from './render.js';
import { stageShot } from './shots.js';
import { dailySeed } from './random.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const audio = makeAudio();
const game = makeGame(audio);
const renderer = makeRenderer(canvas);
// Debug handle for headless playtests (read-only state inspection).
window.__wordrain = game;

game.todayLabel = new Date().toISOString().slice(0, 10);
game.audioMuted = false;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CONFIG.WIDTH, window.innerHeight / CONFIG.HEIGHT);
  canvas.style.width = `${Math.floor(CONFIG.WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.HEIGHT * scale)}px`;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function startMode(mode) {
  audio.unlock();
  game.start(mode, mode === 'daily' ? dailySeed() : undefined);
  announce(mode === 'daily' ? 'Daily Storm started. 120 seconds.' : 'Classic mode started.');
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CONFIG.WIDTH / rect.width;
  const scaleY = CONFIG.HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function menuCardAt(x, y) {
  if (y >= 480 && y <= 630) {
    if (x >= 180 && x <= 620) return 'classic';
    if (x >= 660 && x <= 1100) return 'daily';
  }
  return null;
}

canvas.addEventListener('click', (event) => {
  audio.unlock();
  const { x, y } = canvasPos(event);
  if (game.state === 'menu') {
    const mode = menuCardAt(x, y);
    if (mode) {
      game.menuMode = mode;
      startMode(mode);
    }
    return;
  }
  if (game.state !== 'playing') return;
  // Click a falling letter to catch it: nearest tile within 48px.
  let best = null;
  let bestDist = 48;
  for (const tile of game.rain.letters) {
    const tx = game.rain.laneX(tile.lane);
    const d = Math.hypot(tx - x, tile.y - y);
    if (d < bestDist) { best = tile; bestDist = d; }
  }
  if (best) {
    // Catch by letter so the tray rules stay identical to typing.
    game.typeLetter(best.letter);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'm' || key === 'M') {
    game.audioMuted = audio.toggleMute();
    return;
  }
  if (game.state === 'menu') {
    if (key === 'Enter') { startMode(game.menuMode); return; }
    if (key === '1') { game.menuMode = 'classic'; return; }
    if (key === '2') { game.menuMode = 'daily'; return; }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      game.menuMode = game.menuMode === 'classic' ? 'daily' : 'classic';
      return;
    }
    return;
  }
  if (key === 'Escape') {
    if (game.state === 'playing' || game.state === 'paused') {
      game.state = game.state === 'paused' ? 'playing' : 'paused';
      if (game.state === 'paused') announce('Paused.');
    }
    if (game.state === 'over') game.state = 'menu';
    return;
  }
  if (key === 'p' || key === 'P') {
    if (game.state === 'playing' || game.state === 'paused') {
      game.state = game.state === 'paused' ? 'playing' : 'paused';
      announce(game.state === 'paused' ? 'Paused.' : 'Resumed.');
    }
    return;
  }
  if (key === 'r' || key === 'R') {
    if (game.state === 'over' || game.state === 'paused') startMode(game.mode);
    return;
  }
  if (game.state !== 'playing') return;
  if (key === 'Enter') {
    event.preventDefault();
    game.submitWord();
    return;
  }
  if (key === 'Backspace') {
    event.preventDefault();
    game.backspace();
    return;
  }
  if (key === 'h' || key === 'H') { game.useHint(); return; }
  if (/^[a-zA-Z]$/.test(key)) {
    audio.unlock();
    game.typeLetter(key.toUpperCase());
  }
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

// Shot mode (?shot=menu|play|daily|end&seed=N): stage a frozen state and
// draw one frame. The clock never advances, so the frame is deterministic.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;
if (shot) {
  stageShot(game, shot, seed);
  renderer.render(game);
  announce(`WORD RAIN screenshot: ${shot}.`);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(now - last, 100);
    last = now;
    if (game.state === 'playing') game.update(dt);
    else if (game.state !== 'paused') game.updateFx(dt);
    renderer.render(game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
