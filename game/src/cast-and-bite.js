// Casting and the bite. Where the float lands and how deep it hangs
// decide who can find it — spot, hour, depth, bait and the falling water
// all vote — and then the float speaks in the fish's own tell. Strike on
// the tell, not before it: a carp that has only lifted the float is not
// hooked yet.

import { SPECIES } from './species.js';
import { concentration } from './reservoir.js';
import { equipped } from './gear-shop.js';
import { random } from './day-log.js';

/** How likely each species is to find this exact cast. */
export function castWeights(game) {
  const hour = game.minutes / 60;
  const bait = equipped(game).bait;
  const crowd = concentration(game.spotId, game.minutes);
  return SPECIES.map((s) => {
    if (!s.spots.includes(game.spotId)) return { species: s, weight: 0 };
    const depthOff = Math.abs(s.depth - game.aim.depth);
    let weight = Math.exp(-depthOff * 0.55);                 // fish keep their depth
    const inHours = hour >= s.hours[0] && hour <= s.hours[1];
    weight *= inHours ? 1 : 0.12;                            // and their part of the day
    if (bait.calls.includes(s.id)) weight *= 2.4;            // the bait calls its own
    if (s.kg[1] > 4) weight *= crowd;                        // big fish gather as it falls
    if (s.id === 'sturgeon' && game.aim.depth < 7) weight = 0;
    return { species: s, weight };
  }).filter((w) => w.weight > 0.01);
}

/** The fish that finds the float, weighed before it is ever seen. */
export function pickFish(game) {
  const pool = castWeights(game);
  const total = pool.reduce((sum, w) => sum + w.weight, 0);
  let roll = random(game) * total;
  let species = pool[0].species;
  for (const w of pool) { roll -= w.weight; if (roll <= 0) { species = w.species; break; } }
  const crowd = concentration(game.spotId, game.minutes);
  const lean = Math.pow(random(game), 1.6) * Math.min(1.15, crowd * 0.82);
  const kg = species.kg[0] + Math.min(1, lean) * (species.kg[1] - species.kg[0]);
  return { speciesId: species.id, kg: +kg.toFixed(1) };
}

/** Seconds the tell plays before the hook can be set, by tell. */
const TELL_PATIENCE = { taps: 0.55, lift: 1.0, sideways: 0.7, sink: 1.15, quiver: 0.45, dip: 0.35 };

export function startCast(game) {
  game.mode = 'cast';
  game.castT = 0;
  game.hook = pickFish(game);
  game.bite = null;
  game.notice = '';
}

export function updateCastAndWait(game, dt) {
  if (game.mode === 'cast') {
    game.castT += dt;
    if (game.castT >= 0.75) { game.mode = 'wait'; game.waitT = 0; game.waitFor = 1.1 + random(game) * 2.2; }
    return;
  }
  if (game.mode === 'wait') {
    game.waitT += dt;
    if (game.waitT >= game.waitFor) {
      const species = SPECIES.find((s) => s.id === game.hook.speciesId);
      game.mode = 'bite';
      game.bite = { t: 0, opens: TELL_PATIENCE[species.tell], closes: TELL_PATIENCE[species.tell] + 1.25 };
    }
    return;
  }
  if (game.mode === 'bite') {
    game.bite.t += dt;
    if (game.bite.t > game.bite.closes + 0.4) {
      game.mode = 'lost';
      game.message = 'The float settles. Whatever it was, it has read you first.';
      game.hook = null;
    }
  }
}

export function biteWindowOpen(game) {
  return game.mode === 'bite' && game.bite.t >= game.bite.opens && game.bite.t <= game.bite.closes;
}

/** SPACE during a bite. Returns 'hooked', 'early' or 'late'. */
export function strike(game) {
  if (game.mode !== 'bite') return 'late';
  if (game.bite.t < game.bite.opens) {
    game.mode = 'lost';
    game.message = 'Too soon — it had only touched the bait. Read the whole tell.';
    game.hook = null;
    return 'early';
  }
  if (game.bite.t > game.bite.closes) return 'late';
  return 'hooked';
}

/**
 * Where the float stands while a tell plays: perch tap it, carp lift it
 * flat, pike tow it sideways, catfish take it down without hurrying.
 */
export function floatMotion(tell, t) {
  switch (tell) {
    case 'taps': return { dx: 0, dy: Math.max(0, Math.sin(t * 14)) * 7, tilt: Math.sin(t * 14) * 0.12 };
    case 'lift': return { dx: 3, dy: -Math.min(1, t * 1.4) * 10, tilt: Math.min(1, t * 1.4) * 1.15 };
    case 'sideways': return { dx: Math.min(1, t * 1.2) * 58, dy: 4, tilt: -0.5 };
    case 'sink': return { dx: 6, dy: Math.min(1, t * 0.8) * 26, tilt: 0.15 };
    case 'quiver': return { dx: Math.sin(t * 30) * 4, dy: t > 0.5 ? 18 : Math.abs(Math.sin(t * 24)) * 5, tilt: Math.sin(t * 30) * 0.2 };
    case 'dip': return { dx: 0, dy: Math.min(1, t * 3) * 16, tilt: 0.1 };
    default: return { dx: 0, dy: 0, tilt: 0 };
  }
}
