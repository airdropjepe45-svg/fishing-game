// The fight, read beat by beat. A hooked fish does one clear thing at a
// time — surges, leaps, runs, rolls, tires — and exactly one answer is
// right, including, for a roll, touching nothing at all. Mashing loses
// fish here; reading lands them.

import { speciesById } from './species.js';
import { equipped } from './gear-shop.js';
import { random, recordCatch } from './day-log.js';

export const BEATS = {
  surge: { words: 'IT SURGES DEEP', key: 's', answer: 'S — give it line' },
  leap: { words: 'IT LEAPS!', key: 's', answer: 'S — bow the rod' },
  left: { words: 'IT RUNS LEFT', key: 'd', answer: 'D — steer against it' },
  right: { words: 'IT RUNS RIGHT', key: 'a', answer: 'A — steer against it' },
  roll: { words: 'IT ROLLS', key: null, answer: 'hands off — touch nothing' },
  tired: { words: 'IT TIRES', key: ' ', answer: 'SPACE — reel it in' },
};

/** What each kind of fish reaches for when it is hooked. */
const STYLE_BEATS = {
  leaper: ['leap', 'leap', 'left', 'right', 'surge'],
  surger: ['surge', 'surge', 'surge', 'left', 'roll'],
  roller: ['roll', 'roll', 'surge', 'left', 'right'],
  runner: ['left', 'right', 'leap', 'surge', 'left'],
  steady: ['left', 'right', 'surge', 'roll'],
};

export function startFight(game) {
  const species = speciesById(game.hook.speciesId);
  game.mode = 'fight';
  game.fight = {
    dist: Math.max(9, game.aim.dist * 0.72 + 5),
    startDist: Math.max(9, game.aim.dist * 0.72 + 5),
    tension: 34, beat: null, beatT: 0, beatLen: 1.4, beatsDone: 0,
    reads: 0, misses: 0, flash: '',
  };
  nextBeat(game, species);
  return game.fight;
}

function nextBeat(game, species = speciesById(game.hook.speciesId)) {
  const f = game.fight;
  // Every third beat the fish has spent itself and can be reeled.
  if (f.beatsDone % 3 === 2) f.beat = 'tired';
  else {
    const pool = STYLE_BEATS[species.style];
    f.beat = pool[Math.floor(random(game) * pool.length)];
  }
  f.beatT = 0;
  f.beatLen = Math.max(1.05, 1.65 - species.strength * 0.28 - game.hook.kg * 0.012);
}

function settle(game) {
  const f = game.fight;
  const line = equipped(game).line;
  if (f.tension >= line.window) {
    game.mode = 'lost';
    game.message = `The ${line.name.toLowerCase()} parts with a crack. It was a ${speciesById(game.hook.speciesId).name.toLowerCase()}.`;
    game.hook = null;
    return 'snapped';
  }
  if (f.dist <= 3) {
    game.landed = recordCatch(game, game.hook.speciesId, game.hook.kg);
    game.mode = 'landed';
    game.hook = null;
    return 'landed';
  }
  f.beatsDone += 1;
  nextBeat(game);
  return 'fighting';
}

/** One key during a beat. Returns 'read', 'wrong', or the fight's end. */
export function answerBeat(game, key) {
  if (game.mode !== 'fight') return 'wrong';
  const f = game.fight;
  const species = speciesById(game.hook.speciesId);
  const right = BEATS[f.beat].key === key;
  if (right) {
    f.reads += 1;
    f.flash = 'read it';
    f.tension = Math.max(8, f.tension - 15);
    f.dist -= f.beat === 'tired' ? 6.5 : 1.6;
  } else {
    f.misses += 1;
    f.flash = f.beat === 'roll' ? 'you touched it' : 'wrong read';
    f.tension += (24 - equipped(game).line.forgive) * species.strength;
    f.dist += 2.2;
  }
  const end = settle(game);
  return end === 'fighting' ? (right ? 'read' : 'wrong') : end;
}

export function updateFight(game, dt) {
  if (game.mode !== 'fight') return;
  const f = game.fight;
  f.beatT += dt;
  f.tension += dt * 3.2 * speciesById(game.hook.speciesId).strength;
  if (f.beatT < f.beatLen) return;
  if (f.beat === 'roll') {           // hands off was the whole answer
    f.reads += 1;
    f.flash = 'you let it roll';
    f.tension = Math.max(8, f.tension - 17);
    f.dist -= 1.6;
  } else if (f.beat === 'tired') {
    f.flash = 'the moment passes';
    f.tension += 5;
  } else {
    f.misses += 1;
    f.flash = 'too slow';
    f.tension += 19 * speciesById(game.hook.speciesId).strength;
    f.dist += 2;
  }
  settle(game);
}

/** Tension as a share of what this line can hold, for the meter. */
export function tensionShare(game) {
  return game.fight ? Math.min(1, game.fight.tension / equipped(game).line.window) : 0;
}
