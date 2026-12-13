// DRAWDOWN — a fishing game about a lake that will not stay put.
// The dam lets the reservoir down one painted band an hour; you row
// between the dam wall, the drowned orchard and the old river channel,
// read the float, read the fight, and weigh the day at six.
// This file only keeps time and puts the pieces on the canvas.

import { FRAME } from './reservoir.js';
import { newGame, loadSeason } from './day-log.js';
import { updateCastAndWait } from './cast-and-bite.js';
import { updateFight } from './fight.js';
import { paintScene } from './paint-reservoir.js';
import { paintHud, paintStrip, paintTable } from './paint-interface.js';
import { handleKey, handleMouseMove, handleClick, handleWheel } from './input.js';
import { stageShot } from './shots.js';
import { playSound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const game = newGame();
if (shot) stageShot(game, shot);
else loadSeason(game);
window.__game = game;

function fitCanvas() {
  const scale = Math.min(innerWidth / FRAME.w, innerHeight / FRAME.h);
  canvas.width = FRAME.w;
  canvas.height = FRAME.h;
  canvas.style.width = `${FRAME.w * scale}px`;
  canvas.style.height = `${FRAME.h * scale}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function framePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (FRAME.w / rect.width),
    y: (event.clientY - rect.top) * (FRAME.h / rect.height),
  };
}

addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) event.preventDefault();
  if (!event.repeat) handleKey(game, event.key);
});
canvas.addEventListener('mousemove', (event) => handleMouseMove(game, framePoint(event).x));
canvas.addEventListener('click', (event) => {
  const p = framePoint(event);
  handleClick(game, p.x, p.y);
});
canvas.addEventListener('wheel', (event) => { event.preventDefault(); handleWheel(game, event.deltaY); }, { passive: false });

let last = performance.now();
let wasMode = game.mode;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    game.t += dt;
    updateCastAndWait(game, dt);
    updateFight(game, dt);
    if (game.mode === 'wait' && wasMode === 'cast') playSound(game, 'plip');
    if (game.mode === 'landed' && wasMode === 'fight') playSound(game, 'splash');
    if (game.mode !== wasMode) {
      status.textContent = `DRAWDOWN, day ${game.day}, ${game.mode}, ${game.creel.length} fish in the creel.`;
      wasMode = game.mode;
    }
  }
  paintScene(ctx, game);
  if (game.mode === 'table') paintTable(ctx, game);
  else { paintHud(ctx, game); paintStrip(ctx, game); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
