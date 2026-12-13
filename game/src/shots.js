// The four screenshots, staged through the game's own logic: real
// creels recorded and priced by day-log.js, a real fight started by
// fight.js, the real clock and falling water. ?shot=fight|bite|catch|table
// freezes one moment of a season so it can be photographed.

import { recordCatch } from './day-log.js';
import { startFight } from './fight.js';

function rig(game, rod, line, bait) {
  game.gear = { rod, line, bait };
  game.owned = [...new Set(['rod1', 'line1', 'bait1', rod, line, bait, 'bait2'])];
}

function aMorningInTheCreel(game) {
  recordCatch(game, 'perch', 0.6, 6 * 60 + 40, 'orchard');
  recordCatch(game, 'carp', 4.2, 8 * 60, 'orchard');
  recordCatch(game, 'largemouth', 2.1, 9 * 60 + 20, 'orchard');
  recordCatch(game, 'rainbow', 1.4, 11 * 60, 'dam');
  recordCatch(game, 'smallmouth', 1.6, 12 * 60 + 20, 'dam');
  recordCatch(game, 'browntrout', 1.2, 13 * 60 + 20, 'channel');
}

export function stageShot(game, name) {
  game.t = 2.4;
  if (name === 'fight') {
    game.day = 2; game.minutes = 14 * 60 + 20; game.spotId = 'dam'; game.money = 96;
    rig(game, 'rod2', 'line2', 'bait3');
    aMorningInTheCreel(game);
    game.aim = { dist: 28, depth: 6 };
    game.hook = { speciesId: 'pike', kg: 8.4 };
    startFight(game);
    Object.assign(game.fight, { beat: 'leap', dist: 27, tension: 79, reads: 5, beatsDone: 6, flash: 'read it' });
    game.fight.beatT = game.fight.beatLen * 0.34;
  } else if (name === 'bite') {
    game.day = 2; game.minutes = 8 * 60 + 40; game.spotId = 'orchard'; game.money = 96;
    rig(game, 'rod2', 'line2', 'bait1');
    recordCatch(game, 'perch', 0.6, 6 * 60 + 40, 'orchard');
    recordCatch(game, 'largemouth', 1.8, 7 * 60 + 40, 'orchard');
    game.aim = { dist: 19, depth: 3 };
    game.hook = { speciesId: 'carp', kg: 4.6 };
    game.mode = 'bite';
    game.bite = { t: 1.25, opens: 1.0, closes: 2.25 };
  } else if (name === 'catch') {
    game.day = 3; game.minutes = 16 * 60 + 40; game.spotId = 'channel'; game.money = 140;
    rig(game, 'rod3', 'line3', 'bait3');
    aMorningInTheCreel(game);
    game.aim = { dist: 30, depth: 9 };
    game.landed = recordCatch(game, 'sturgeon', 14.2, game.minutes, 'channel');
    game.mode = 'landed';
  } else if (name === 'table') {
    game.day = 3; game.minutes = 18 * 60; game.spotId = 'channel'; game.money = 140;
    rig(game, 'rod2', 'line2', 'bait3');
    aMorningInTheCreel(game);
    recordCatch(game, 'pike', 8.4, 14 * 60 + 40, 'dam');
    recordCatch(game, 'sturgeon', 14.2, 16 * 60 + 40, 'channel');
    // Earlier days in the species book.
    Object.assign(game.book, { bluegill: 0.4, pumpkinseed: 0.3, walleye: 2.6, catfish: 5.4 });
    game.mode = 'table';
  }
  return game;
}
