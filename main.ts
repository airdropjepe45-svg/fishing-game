// DRAWDOWN — a fishing game about a lake that will not stay put.
//
// The dam lets a mountain reservoir down one painted band an hour, from
// 06:00 to 18:00. You fish it from a red rowboat: the dam wall stays deep
// all day, the drowned orchard is left dry by mid-afternoon, and the old
// river channel is only uncovered late, holding everything big that the
// shrinking lake has gathered into it. Twelve freshwater species speak
// through the float in twelve ways — perch tap it, carp lift it, pike tow
// it sideways, a sturgeon takes it down like a stone — and a hooked fish
// is read beat by beat: give line to a surge, bow the rod to a leap, steer
// against a run, touch nothing through a roll, reel when it tires. At six
// the creel is weighed at the dam-keeper's table and the day's worth buys
// rods that reach farther, lines that hold more tension, and baits that
// sink deeper.
//
// The game is this directory's game/ folder: static files a desktop
// browser loads offline, no library and no network request, played with
// keyboard and mouse. This program hands it in: it copies game/ and
// screenshots/ to /output and writes /output/dossier.json with the
// vendored make.fun library.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Refuse early, in plain words, if the lake or its photographs are missing.
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('main.ts: game/index.html is missing — there is no reservoir to hand in');
}
const photographs = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((name) => !name.startsWith('.'))
  : [];
if (photographs.length < 3 || photographs.length > 4) {
  throw new Error(`main.ts: screenshots/ holds ${photographs.length} images, and the bounty asks for 3 or 4`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: the dossier text, four screenshots of 256 KiB,
// and a game/ tree that leaves the platform's output cap room to breathe.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`DRAWDOWN handed in: game/, ${photographs.length} screenshots, dossier.json`);
