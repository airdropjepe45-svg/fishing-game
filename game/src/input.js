// Keyboard and mouse: the mouse aims the cast across the falling lake,
// W/S set the float's depth, and in a fight four keys answer the fish.
// 1/2/3 row between spots while the water still allows it, L opens the
// dam-keeper's table, M mutes.

import { SPOTS, spotOpen, spotClosedReason, advanceClock, xToDistance, DAY_END } from './reservoir.js';
import { startCast, strike } from './cast-and-bite.js';
import { startFight, answerBeat } from './fight.js';
import { buyGear, maxDepth, maxReach } from './gear-shop.js';
import { endDay, saveSeason } from './day-log.js';
import { gearCardRects } from './paint-interface.js';
import { playSound } from './sound.js';

/** A cast is over: the clock and the lake move on together. */
export function finishCast(game) {
  game.fight = null;
  game.landed = null;
  game.bite = null;
  const over = advanceClock(game);
  game.mode = over ? 'table' : 'aim';
  if (over) game.notice = 'The gates shut at six. Time to weigh the day.';
  saveSeason(game);
}

function cast(game) {
  startCast(game);
  playSound(game, 'cast');
}

export function handleKey(game, rawKey) {
  const key = rawKey.length === 1 ? rawKey.toLowerCase() : rawKey;
  if (key === 'm') { game.muted = !game.muted; return; }

  if (game.mode === 'table') {
    if (key === 'Enter' && game.minutes >= DAY_END) { endDay(game); saveSeason(game); playSound(game, 'coin'); }
    else if ((key === 'Escape' || key === 'l' || key === 'b') && game.minutes < DAY_END) game.mode = 'aim';
    return;
  }
  if ((key === 'l' || key === 'b') && ['aim', 'landed', 'lost'].includes(game.mode)) {
    if (game.mode !== 'aim') finishCast(game);
    if (game.mode === 'aim') game.mode = 'table';
    return;
  }

  if (game.mode === 'fight') {
    const answer = { ' ': ' ', a: 'a', d: 'd', s: 's', ArrowLeft: 'a', ArrowRight: 'd', ArrowDown: 's' }[key];
    if (answer !== undefined) {
      const result = answerBeat(game, answer);
      playSound(game, result === 'landed' ? 'splash' : result === 'snapped' ? 'snap' : 'reel');
      if (result === 'landed') saveSeason(game);
    }
    return;
  }
  if (game.mode === 'bite' && key === ' ') {
    if (strike(game) === 'hooked') { startFight(game); playSound(game, 'strike'); }
    else playSound(game, 'plip');
    return;
  }
  if ((game.mode === 'landed' || game.mode === 'lost') && (key === ' ' || key === 'Enter')) {
    finishCast(game);
    return;
  }
  if (game.mode !== 'aim') return;

  const spot = SPOTS.find((s) => s.key === key);
  if (spot) {
    if (spotOpen(spot, game.minutes)) {
      game.spotId = spot.id;
      game.notice = `${spot.name} — ${spot.blurb}.`;
      game.aim.depth = Math.min(Math.max(game.aim.depth, spot.depth[0]), Math.min(spot.depth[1], maxDepth(game)));
    } else {
      game.notice = `${spot.name}: ${spotClosedReason(spot, game.minutes)}.`;
    }
    return;
  }
  if (key === 'w' || key === 'ArrowUp') game.aim.depth = Math.max(1, game.aim.depth - 1);
  else if (key === 's' || key === 'ArrowDown') game.aim.depth = Math.min(maxDepth(game), game.aim.depth + 1);
  else if (key === 'a' || key === 'ArrowLeft') game.aim.dist = Math.max(6, game.aim.dist - 2);
  else if (key === 'd' || key === 'ArrowRight') game.aim.dist = Math.min(maxReach(game), game.aim.dist + 2);
  else if (key === ' ') cast(game);
}

export function handleMouseMove(game, x) {
  if (game.mode !== 'aim') return;
  game.aim.dist = Math.max(6, Math.min(maxReach(game), Math.round(xToDistance(x))));
}

export function handleClick(game, x, y) {
  if (game.mode === 'table') {
    const rect = gearCardRects().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (rect) {
      const said = buyGear(game, rect.id);
      if (said) { game.notice = said; playSound(game, 'coin'); saveSeason(game); }
    }
    return;
  }
  if (game.mode === 'aim') cast(game);
  else if (game.mode === 'bite') handleKey(game, ' ');
  else if (game.mode === 'landed' || game.mode === 'lost') finishCast(game);
}

export function handleWheel(game, deltaY) {
  if (game.mode !== 'aim') return;
  game.aim.depth = Math.max(1, Math.min(maxDepth(game), game.aim.depth + (deltaY > 0 ? 1 : -1)));
}
