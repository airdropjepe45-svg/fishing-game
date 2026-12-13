// The creel and the day's worth: every fish landed is named, weighed and
// priced here, the species book remembers your best of each, and the
// whole season is kept in the browser between visits.

import { fishValue, isTrophy, speciesById, SPECIES } from './species.js';
import { DAY_START } from './reservoir.js';

export function newGame() {
  return {
    day: 1, minutes: DAY_START, money: 40, spotId: 'orchard',
    gear: { rod: 'rod1', line: 'line1', bait: 'bait1' },
    owned: ['rod1', 'line1', 'bait1'],
    creel: [], book: {}, lifetimeCaught: 0, bestDay: 0,
    mode: 'aim', returnMode: 'aim',
    aim: { dist: 16, depth: 3 },
    hook: null, bite: null, fight: null, landed: null,
    castT: 0, waitT: 0, notice: '', message: '', muted: false,
    t: 0, rngState: 20261214,
  };
}

/** A small seeded random, so a saved day and a screenshot replay alike. */
export function random(game) {
  game.rngState = (game.rngState * 1664525 + 1013904223) >>> 0;
  return game.rngState / 4294967296;
}

/** Put a landed fish in the creel, priced from its real weight. */
export function recordCatch(game, speciesId, kg, minutes = game.minutes, spotId = game.spotId) {
  const species = speciesById(speciesId);
  const entry = {
    speciesId, kg: +kg.toFixed(1), value: fishValue(species, kg),
    trophy: isTrophy(species, kg), minutes, spotId,
  };
  game.creel.push(entry);
  game.lifetimeCaught += 1;
  if (!game.book[speciesId] || kg > game.book[speciesId]) game.book[speciesId] = +kg.toFixed(1);
  return entry;
}

/** What the day was worth so far, in credits. */
export function dayWorth(game) {
  return game.creel.reduce((sum, f) => sum + f.value, 0);
}

export function heaviest(game) {
  return game.creel.reduce((best, f) => (!best || f.kg > best.kg ? f : best), null);
}

export function speciesKnown(game) {
  return SPECIES.filter((s) => game.book[s.id]).length;
}

/** Sell the creel at the dam-keeper's table and let the lake refill. */
export function endDay(game) {
  const worth = dayWorth(game);
  game.money += worth;
  game.bestDay = Math.max(game.bestDay, worth);
  game.creel = [];
  game.day += 1;
  game.minutes = DAY_START;
  game.spotId = 'orchard';
  game.hook = game.bite = game.fight = game.landed = null;
  game.mode = 'aim';
  game.notice = 'Overnight the gates closed. The lake is full again.';
  return worth;
}

const SAVE_KEY = 'drawdown-season-v1';

export function saveSeason(game) {
  try {
    const { day, minutes, money, spotId, gear, owned, creel, book, lifetimeCaught, bestDay, muted } = game;
    localStorage.setItem(SAVE_KEY, JSON.stringify(
      { day, minutes, money, spotId, gear, owned, creel, book, lifetimeCaught, bestDay, muted }));
  } catch { /* a browser that will not keep it still plays */ }
}

export function loadSeason(game) {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null');
    if (saved && saved.gear && Array.isArray(saved.creel)) Object.assign(game, saved);
  } catch { /* start the season fresh */ }
  return game;
}
