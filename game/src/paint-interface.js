// The interface, kept out of the water: chips up in the sky, one cream
// strip under the lake for the read you have to make right now, and the
// dam-keeper's table where the day is weighed, sold and re-rigged.

import { FRAME, clock, waterDrop, spotById, spotOpen, SPOTS, surfaceY } from './reservoir.js';
import { speciesById, SPECIES } from './species.js';
import { GEAR, equipped } from './gear-shop.js';
import { dayWorth, speciesKnown, heaviest } from './day-log.js';
import { BEATS, tensionShare } from './fight.js';
import { biteWindowOpen } from './cast-and-bite.js';
import { paintFish } from './paint-fish.js';
import { INK, CREAM, RED, roundRect, fightPose } from './paint-reservoir.js';

const SANS = 'Arial, "Liberation Sans", sans-serif';
const SERIF = 'Georgia, "Liberation Serif", serif';

function text(ctx, words, x, y, size, colour = INK, weight = 700, align = 'left', font = SANS) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(words, x, y);
}

function chip(ctx, x, y, w, h, fill = 'rgba(247,239,218,0.94)') {
  ctx.fillStyle = 'rgba(23,58,62,0.25)';
  roundRect(ctx, x + 3, y + 4, w, h, 12); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(23,58,62,0.35)'; ctx.lineWidth = 2; ctx.stroke();
}

export function paintHud(ctx, game) {
  const spot = spotById(game.spotId);
  ctx.fillStyle = 'rgba(247,239,218,0.75)';
  ctx.font = `700 47px ${SERIF}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('DRAWDOWN', 30, 42);
  text(ctx, 'DRAWDOWN', 28, 39, 47, '#8e2f1e', 700, 'left', SERIF);
  text(ctx, 'the dam drops the lake one band an hour', 30, 76, 20, INK, 700, 'left', SERIF);

  chip(ctx, 424, 18, 268, 58);
  text(ctx, spot.name.toUpperCase(), 442, 37, 19, INK, 800);
  text(ctx, `lake fallen ${waterDrop(game.minutes).toFixed(1)} m`, 442, 63, 20, RED);

  chip(ctx, 706, 18, 216, 58);
  text(ctx, `DAY ${game.day} · gates 18:00`, 724, 37, 16, '#5d6b60');
  text(ctx, clock(game.minutes), 724, 63, 30, INK);

  chip(ctx, 936, 18, 316, 58);
  text(ctx, `${game.creel.length} CAUGHT`, 956, 37, 16, '#5d6b60');
  text(ctx, `DAY WORTH ${dayWorth(game)} cr`, 956, 63, 27, '#8e2f1e');

  // The hooked fish names itself, up in the sky where the water is not.
  if (game.mode === 'fight' && game.hook) {
    const species = speciesById(game.hook.speciesId);
    const pose = fightPose(game, surfaceY(game.minutes));
    const label = `${species.name.toUpperCase()} · ${game.hook.kg.toFixed(1)} kg`;
    ctx.font = `700 26px ${SANS}`;
    const w = ctx.measureText(label).width + 40;
    const x = Math.max(430, Math.min(980 - w, pose.x - w / 2));
    chip(ctx, x, 94, w, 44, 'rgba(23,58,62,0.92)');
    text(ctx, label, x + w / 2, 117, 26, CREAM, 700, 'center');
  }
  if (game.notice && game.mode === 'aim') {
    chip(ctx, 430, 94, 520, 40);
    text(ctx, game.notice, 690, 114, 19, INK, 700, 'center');
  }
}

/** The cream strip under the lake: the read, the meter, the spots, the rig. */
export function paintStrip(ctx, game) {
  const y = FRAME.waterBottom;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, y, FRAME.w, FRAME.h - y);
  ctx.fillStyle = RED;
  ctx.fillRect(0, y, FRAME.w, 5);
  ctx.strokeStyle = 'rgba(23,58,62,0.25)'; ctx.lineWidth = 2;
  for (const x of [502, 856]) { ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, FRAME.h - 10); ctx.stroke(); }

  paintAction(ctx, game, y);
  paintMiddle(ctx, game, y);
  paintSpotsAndRig(ctx, game, y);
}

function paintAction(ctx, game, y) {
  const gear = equipped(game);
  if (game.mode === 'fight' && game.fight) {
    const beat = BEATS[game.fight.beat];
    const urgent = game.fight.beatT / game.fight.beatLen > 0.68;
    text(ctx, beat.words, 28, y + 30, 36, urgent ? RED : INK, 800);
    text(ctx, beat.answer, 28, y + 66, 25, '#8e2f1e');
    if (game.fight.flash) text(ctx, game.fight.flash, 486, y + 66, 18, '#5d6b60', 700, 'right', SERIF);
  } else if (game.mode === 'bite' && game.hook) {
    const species = speciesById(game.hook.speciesId);
    text(ctx, species.tellWords.toUpperCase(), 28, y + 29, 29, INK, 800);
    if (biteWindowOpen(game)) text(ctx, 'SPACE — strike now!', 28, y + 66, 27, RED, 800);
    else text(ctx, 'read it… not yet', 28, y + 66, 23, '#5d6b60', 700, 'left', SERIF);
  } else if (game.mode === 'landed' && game.landed) {
    const species = speciesById(game.landed.speciesId);
    text(ctx, `${species.name.toUpperCase()}  ${game.landed.kg.toFixed(1)} kg`, 28, y + 29, 33, INK, 800);
    text(ctx, `+${game.landed.value} cr${game.landed.trophy ? ' · TROPHY' : ''}   SPACE — cast again`, 28, y + 66, 23, '#8e2f1e');
  } else if (game.mode === 'lost') {
    text(ctx, 'GONE', 28, y + 27, 30, RED, 800);
    ctx.font = `700 18px ${SERIF}`;
    text(ctx, wrap(game.message, 52)[0] ?? '', 28, y + 60, 18, INK, 700, 'left', SERIF);
    text(ctx, (wrap(game.message, 52)[1] ?? '') + '   SPACE', 28, y + 80 - 6, 18, INK, 700, 'left', SERIF);
  } else if (game.mode === 'wait' || game.mode === 'cast') {
    text(ctx, game.mode === 'cast' ? 'THE CAST FLIES…' : 'WATCH THE FLOAT', 28, y + 29, 30, INK, 800);
    text(ctx, 'every fish speaks through it differently', 28, y + 66, 20, '#5d6b60', 700, 'left', SERIF);
  } else {
    text(ctx, `CAST ${Math.round(game.aim.dist)} m · FLOAT ${game.aim.depth} m DEEP`, 28, y + 29, 29, INK, 800);
    text(ctx, 'mouse aims · W/S depth · click or SPACE casts', 28, y + 66, 20, '#5d6b60');
  }
  void gear;
}

function paintMiddle(ctx, game, y) {
  const x = 526, w = 306;
  if (game.mode === 'fight' && game.fight) {
    const line = equipped(game).line;
    text(ctx, 'LINE TENSION', x, y + 22, 18, '#5d6b60');
    text(ctx, `${Math.round(game.fight.tension)}/${line.window}`, x + w, y + 22, 18, INK, 700, 'right');
    ctx.fillStyle = '#ddd2b2';
    roundRect(ctx, x, y + 36, w, 22, 11); ctx.fill();
    ctx.fillStyle = '#3f7d5c'; roundRect(ctx, x, y + 36, w * 0.55, 22, 11); ctx.fill();
    ctx.fillStyle = '#e0a52e'; ctx.fillRect(x + w * 0.55, y + 36, w * 0.24, 22);
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.roundRect(x + w * 0.79, y + 36, w * 0.21, 22, [0, 11, 11, 0]); ctx.fill();
    const nx = x + tensionShare(game) * w;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(nx, y + 30); ctx.lineTo(nx - 9, y + 16); ctx.lineTo(nx + 9, y + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 3, y + 32, 6, 30);
    text(ctx, `${Math.max(0, game.fight.dist).toFixed(0)} m of line out`, x, y + 74, 19, INK);
    text(ctx, `${game.fight.reads} reads`, x + w, y + 74, 19, '#5d6b60', 700, 'right');
    return;
  }
  // The creel, drawn: what is counted can be seen.
  text(ctx, `CREEL — ${game.creel.length} FISH · ${dayWorth(game)} cr`, x, y + 20, 18, '#5d6b60');
  if (!game.creel.length) {
    text(ctx, 'empty, for now', x, y + 54, 20, '#8a9078', 700, 'left', SERIF);
    return;
  }
  game.creel.slice(-6).forEach((f, i) => {
    paintFish(ctx, speciesById(f.speciesId), x + 30 + i * 52, y + 54, 62, { bend: 0.2 });
  });
}

function paintSpotsAndRig(ctx, game, y) {
  const x0 = 876;
  SPOTS.forEach((spot, i) => {
    const x = x0 + i * 128;
    const open = spotOpen(spot, game.minutes);
    const active = spot.id === game.spotId;
    ctx.fillStyle = active ? INK : open ? '#e7dcc0' : '#d8cfb6';
    roundRect(ctx, x, y + 12, 120, 38, 9); ctx.fill();
    const short = { dam: 'DAM WALL', orchard: 'ORCHARD', channel: 'CHANNEL' }[spot.id];
    text(ctx, `${spot.key} ${short}`, x + 60, y + 27, 16, active ? CREAM : open ? INK : '#8a8270', 800, 'center');
    text(ctx, open ? (spot.id === 'channel' ? 'big fish gather' : 'open water') : (game.minutes < spot.opens ? 'opens 11:00' : 'left dry'),
      x + 60, y + 43, 12.5, active ? '#cfe3d4' : '#7a7462', 700, 'center');
  });
  const gear = equipped(game);
  text(ctx, `${gear.rod.name.replace(' rod', '')} ${gear.rod.reach} m · ${gear.bait.name} · L`, x0, y + 68, 17, INK);
}

function wrap(words, width) {
  const lines = [''];
  for (const word of words.split(' ')) {
    if ((lines[lines.length - 1] + ' ' + word).trim().length > width) lines.push(word);
    else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + word).trim();
  }
  return lines;
}

/** Clickable gear cards on the dam-keeper's table. */
export function gearCardRects() {
  const rects = [];
  ['rod', 'line', 'bait'].forEach((kind, col) => {
    GEAR.filter((g) => g.kind === kind).forEach((item, row) => {
      rects.push({ id: item.id, x: 668 + col * 192, y: 196 + row * 112, w: 182, h: 102 });
    });
  });
  return rects;
}

/** The log and the shop on one table: what the day was worth, and the rig it buys. */
export function paintTable(ctx, game) {
  ctx.fillStyle = 'rgba(10,46,56,0.55)';
  ctx.fillRect(0, 0, FRAME.w, FRAME.h);
  ctx.fillStyle = CREAM;
  roundRect(ctx, 34, 26, 1212, 668, 18); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.stroke();

  text(ctx, "THE DAM-KEEPER'S TABLE", 66, 70, 40, '#8e2f1e', 700, 'left', SERIF);
  text(ctx, `day ${game.day} · ${clock(game.minutes)} · the lake fell ${waterDrop(game.minutes).toFixed(1)} m`,
    68, 108, 20, '#5d6b60', 700, 'left', SERIF);
  const big = heaviest(game);
  text(ctx, `DAY WORTH ${dayWorth(game)} cr`, 1214, 66, 42, INK, 800, 'right');
  text(ctx, `${game.creel.length} fish${big ? ` · heaviest ${speciesById(big.speciesId).name.toLowerCase()} ${big.kg.toFixed(1)} kg` : ''} · purse ${game.money} cr`,
    1214, 106, 20, '#5d6b60', 700, 'right');

  // ---- the log ---------------------------------------------------------
  text(ctx, 'THE DAY LOG', 66, 150, 21, RED, 800);
  if (!game.creel.length) text(ctx, 'Nothing weighed yet. The lake is still falling.', 66, 200, 21, INK, 700, 'left', SERIF);
  game.creel.slice(0, 8).forEach((f, i) => {
    const y = 186 + i * 47;
    if (i % 2 === 0) { ctx.fillStyle = '#efe4c8'; roundRect(ctx, 58, y - 21, 578, 43, 8); ctx.fill(); }
    paintFish(ctx, speciesById(f.speciesId), 122, y, 96, { bend: 0.15 });
    text(ctx, speciesById(f.speciesId).name, 188, y, 21, INK);
    text(ctx, clock(f.minutes), 408, y, 17, '#7a7462');
    text(ctx, `${f.kg.toFixed(1)} kg`, 548, y, 22, INK, 800, 'right');
    text(ctx, `${f.value} cr`, 622, y, 22, '#8e2f1e', 800, 'right');
    if (f.trophy) text(ctx, '★', 640, y, 20, '#d99b27', 800, 'center');
  });
  if (game.creel.length > 8) text(ctx, `…and ${game.creel.length - 8} more in the creel`, 66, 572, 18, '#7a7462', 700, 'left', SERIF);

  // ---- the shop --------------------------------------------------------
  text(ctx, 'GEAR — EVERY PIECE CHANGES THE CAST', 668, 150, 21, RED, 800);
  for (const [col, label] of [[0, 'RODS · REACH'], [1, 'LINES · TENSION'], [2, 'BAITS · DEPTH']]) {
    text(ctx, label, 668 + col * 192, 178, 15, '#5d6b60', 800);
  }
  for (const rect of gearCardRects()) {
    const item = GEAR.find((g) => g.id === rect.id);
    const on = game.gear[item.kind] === item.id;
    const owned = game.owned.includes(item.id);
    ctx.fillStyle = on ? INK : '#efe4c8';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 11); ctx.fill();
    if (!on) { ctx.strokeStyle = 'rgba(23,58,62,0.3)'; ctx.lineWidth = 2; ctx.stroke(); }
    const ink = on ? CREAM : INK;
    wrap(item.name, 17).slice(0, 2).forEach((line, i) => text(ctx, line, rect.x + 13, rect.y + 20 + i * 20, 18, ink, 800));
    text(ctx, item.effect, rect.x + 13, rect.y + 66, 17, on ? '#f2c66a' : RED, 800);
    text(ctx, on ? 'ON THE ROD' : owned ? 'yours — click' : `${item.price} cr`,
      rect.x + 13, rect.y + 88, 16, on ? '#cfe3d4' : '#5d6b60');
  }

  // ---- the species book ------------------------------------------------
  const y = 612;
  ctx.strokeStyle = 'rgba(23,58,62,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(62, y - 34); ctx.lineTo(1218, y - 34); ctx.stroke();
  text(ctx, `SPECIES BOOK ${speciesKnown(game)}/12`, 66, y - 12, 19, RED, 800);
  SPECIES.forEach((s, i) => {
    const x = 110 + i * 96;
    if (game.book[s.id]) {
      paintFish(ctx, s, x, y + 28, 86, {});
      text(ctx, `${game.book[s.id].toFixed(1)} kg`, x, y + 66, 14, INK, 700, 'center');
    } else {
      paintFish(ctx, s, x, y + 28, 86, { silhouette: '#c4b995' });
      text(ctx, '?', x, y + 66, 15, '#a2987c', 700, 'center');
    }
  });
  text(ctx, game.minutes >= 18 * 60 ? 'ENTER — sell the day, let the lake refill' : 'ESC — back to the boat · click gear to buy',
    1214, y - 12, 18, INK, 800, 'right');
}
