// Painting the reservoir: bright mountain daylight, a cream dam with
// red depth bands, turquoise water you can see into, and the vermilion
// wet lines the lake leaves behind every hour it falls. The boat, the
// bent rod, the line and the float live here too.

import { FRAME, surfaceY, waterDrop, distanceX, depthY } from './reservoir.js';
import { speciesById, drawnLength } from './species.js';
import { paintFish } from './paint-fish.js';
import { floatMotion } from './cast-and-bite.js';
import { tensionShare } from './fight.js';

export const INK = '#173a3e';
export const CREAM = '#f7efda';
export const RED = '#b6402a';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function daylight(minutes) {
  if (minutes < 10 * 60) return { top: '#a8dcd8', horizon: '#f8e3b4', far: '#6d9587', near: '#4c7563', sun: '#f4b84e' };
  if (minutes < 15.5 * 60) return { top: '#8fd2dc', horizon: '#eef0cf', far: '#5d8a7c', near: '#3f6b58', sun: '#f7c948' };
  return { top: '#a9c9c4', horizon: '#f9d49c', far: '#667d68', near: '#47634e', sun: '#ee9a3e' };
}

export function paintScene(ctx, game) {
  const S = surfaceY(game.minutes);
  const sky = daylight(game.minutes);
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FRAME.w, S + 2);

  // The sun walks the ridge; its place is the clock too.
  const dayShare = (game.minutes - 360) / 720;
  const sunX = 180 + dayShare * 880, sunY = 150 - Math.sin(dayShare * Math.PI) * 78;
  ctx.fillStyle = 'rgba(247,201,72,0.35)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, 7); ctx.fill();
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  paintClouds(ctx, game.t);
  ctx.strokeStyle = 'rgba(23,58,62,0.75)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x, y, s] of [[520, 66, 1], [572, 88, 0.75], [884, 140, 0.85]]) {
    const flap = Math.sin(game.t * 3 + x) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 17 * s, y + flap); ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 17 * s, y + flap);
    ctx.stroke();
  }

  ridge(ctx, sky.far, 196, [0, 130, 250, 90, 430, 140, 600, 84, 790, 132, 960, 92, 1130, 138, 1280, 104], S);
  ridge(ctx, sky.near, 250, [0, 208, 170, 168, 340, 216, 520, 176, 700, 222, 880, 184, 1060, 226, 1280, 196], S);
  pineSlope(ctx, S);

  // The shore the lake has already given up: pale mud, and a vermilion
  // contour for every hour's waterline.
  const full = surfaceY(360);
  if (S > full + 4) {
    const mud = ctx.createLinearGradient(0, full - 6, 0, S + 4);
    mud.addColorStop(0, '#cbb489');
    mud.addColorStop(1, '#9a7c58');
    ctx.fillStyle = mud;
    ctx.fillRect(0, full - 6, FRAME.w, S - full + 8);
    ctx.fillStyle = 'rgba(120,94,60,0.55)';
    for (let x = 8; x < FRAME.w; x += 26) {
      const y = full + ((x * 37) % Math.max(8, S - full));
      ctx.beginPath(); ctx.ellipse(x, y, 9, 3, 0, 0, 7); ctx.fill();
    }
    for (let hour = 0; hour <= 12; hour += 2) {
      const y = surfaceY(360 + hour * 60);
      if (y > S - 4) break;
      ctx.strokeStyle = 'rgba(182,64,42,0.62)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = 0; x <= FRAME.w; x += 32) {
        const yy = y + Math.sin(x * 0.014 + hour * 2.1) * 3;
        x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.stroke();
    }
  }

  paintWater(ctx, game, S);
  if (game.spotId === 'orchard') paintOrchard(ctx, game, S);
  if (game.spotId === 'channel') paintChannel(ctx, game, S);
  if (game.spotId === 'dam') paintDam(ctx, game, S);
  else paintGauge(ctx, game, S, game.spotId === 'orchard' ? 1172 : 1120);
  ambientFish(ctx, game, S);
  paintBoatAndLine(ctx, game, S);
}

function ridge(ctx, colour, base, points, S) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, S + 4);
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1] + base - 196);
  ctx.lineTo(FRAME.w, S + 4);
  ctx.closePath(); ctx.fill();
}

function pineSlope(ctx, S) {
  ctx.fillStyle = '#2f5747';
  for (let x = 14; x < FRAME.w; x += 34) {
    const h = 26 + ((x * 53) % 30);
    const y = Math.min(S - 8, 268 + Math.sin(x * 0.011) * 16);
    if (x > 990) continue;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x - 9, y); ctx.lineTo(x + 9, y);
    ctx.closePath(); ctx.fill();
  }
}

function paintClouds(ctx, t) {
  ctx.fillStyle = 'rgba(255,252,240,0.92)';
  for (const [cx, cy, s] of [[250, 74, 1], [640, 52, 0.75], [1010, 88, 1.15], [820, 128, 0.55]]) {
    const x = cx + Math.sin(t * 0.05 + cx) * 8;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -12, 26]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, cy + dy * s, r * s, r * 0.52 * s, 0, 0, 7); ctx.fill();
    }
  }
}

function paintWater(ctx, game, S) {
  const grad = ctx.createLinearGradient(0, S, 0, FRAME.waterBottom);
  grad.addColorStop(0, '#37b3a6');
  grad.addColorStop(0.35, '#1d8b92');
  grad.addColorStop(1, '#0a4a5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, S, FRAME.w, FRAME.waterBottom - S);

  // Sunlight leaning into the water.
  ctx.save();
  ctx.beginPath(); ctx.rect(0, S, FRAME.w, FRAME.waterBottom - S); ctx.clip();
  ctx.fillStyle = 'rgba(255,240,190,0.13)';
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 185 + Math.sin(game.t * 0.4 + i) * 10;
    ctx.beginPath();
    ctx.moveTo(x, S); ctx.lineTo(x + 58, S);
    ctx.lineTo(x + 150, FRAME.waterBottom); ctx.lineTo(x + 40, FRAME.waterBottom);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(190,240,225,0.28)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let row = 0; row < 6; row++) {
    const y = S + 30 + row * 48;
    if (y > FRAME.waterBottom - 34) break;
    for (let x = (row % 2) * 74 + 26; x < FRAME.w; x += 148) {
      const dx = Math.sin(game.t + row * 2 + x) * 7;
      ctx.beginPath();
      ctx.moveTo(x + dx, y);
      ctx.quadraticCurveTo(x + dx + 16, y - 5, x + dx + 32, y);
      ctx.quadraticCurveTo(x + dx + 48, y + 5, x + dx + 62, y);
      ctx.stroke();
    }
  }
  // Faint depth lines, so a float set at six metres means something.
  ctx.font = '700 15px Arial, "Liberation Sans", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const m of [3, 6, 9]) {
    const y = S + m * 27;
    if (y > FRAME.waterBottom - 16) continue;
    ctx.strokeStyle = 'rgba(220,244,230,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 10]);
    ctx.beginPath(); ctx.moveTo(54, y); ctx.lineTo(game.spotId === 'dam' ? 1006 : 1264, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(220,244,230,0.75)';
    ctx.fillText(`${m} m`, 16, y);
  }
  // The old lake bed: sand, stone, weed.
  ctx.fillStyle = '#7a6a4c';
  ctx.beginPath();
  ctx.moveTo(0, FRAME.waterBottom);
  for (let x = 0; x <= FRAME.w; x += 64) ctx.lineTo(x, FRAME.waterBottom - 20 - Math.sin(x * 0.008 + 2) * 14 - ((x * 29) % 12));
  ctx.lineTo(FRAME.w, FRAME.waterBottom);
  ctx.closePath(); ctx.fill();
  for (const [x, r] of [[150, 46], [390, 34], [560, 54], [820, 40], [960, 30]]) {
    if (game.spotId === 'dam' && x > 920) continue;
    ctx.fillStyle = '#5f6d68';
    ctx.beginPath(); ctx.ellipse(x, FRAME.waterBottom - 20, r, r * 0.52, 0, Math.PI, 7); ctx.fill();
    ctx.fillStyle = 'rgba(190,214,196,0.5)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, FRAME.waterBottom - 20 - r * 0.34, r * 0.42, r * 0.16, -0.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(46,110,84,0.85)';
  ctx.lineWidth = 4;
  for (let x = 30; x < FRAME.w; x += 58) {
    if (game.spotId === 'dam' && x > 980) continue;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x + b * 7, FRAME.waterBottom - 16);
      ctx.quadraticCurveTo(x + b * 14 + Math.sin(game.t * 1.3 + x) * 5, FRAME.waterBottom - 58,
        x + b * 20 + Math.sin(game.t * 1.3 + x + 1) * 8, FRAME.waterBottom - 92 - ((x * 17) % 34));
      ctx.stroke();
    }
  }
  ctx.restore();

  // The surface itself, bright enough to read at thumbnail size.
  ctx.strokeStyle = '#d9f4e4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 0; x <= FRAME.w; x += 16) {
    const y = S + Math.sin(x * 0.045 + game.t * 2.2) * 2.6;
    x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  for (let x = 40; x < FRAME.w; x += 118) {
    ctx.beginPath();
    ctx.arc(x + Math.sin(game.t * 1.6 + x) * 8, S + 12, 20, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
}

/** The cream dam, its red railing, and the painted bands the lake falls past. */
function paintDam(ctx, game, S) {
  const x = 1024;
  ctx.fillStyle = '#e6dcc2';
  ctx.beginPath();
  ctx.moveTo(x, 168); ctx.lineTo(FRAME.w, 168);
  ctx.lineTo(FRAME.w, FRAME.waterBottom); ctx.lineTo(x - 26, FRAME.waterBottom);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,134,102,0.55)';
  for (let y = 214; y < FRAME.waterBottom; y += 46) ctx.fillRect(x - 10, y, FRAME.w - x + 10, 4);
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 60 + i * 52, 168, 4, FRAME.waterBottom - 168);
  // Wet stain where the lake used to be.
  ctx.fillStyle = 'rgba(64,110,104,0.4)';
  ctx.fillRect(x - 14, surfaceY(360), FRAME.w - x + 14, Math.max(0, S - surfaceY(360)));
  ctx.fillStyle = 'rgba(10,74,94,0.35)';
  ctx.fillRect(x - 20, S, FRAME.w - x + 20, FRAME.waterBottom - S);

  // Crest road, railing, gate house.
  ctx.fillStyle = '#cbbd9c'; ctx.fillRect(x - 8, 150, FRAME.w - x + 8, 20);
  ctx.strokeStyle = RED; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 4, 128); ctx.lineTo(FRAME.w, 128); ctx.stroke();
  ctx.lineWidth = 3.4;
  for (let rx = x + 4; rx < FRAME.w; rx += 26) {
    ctx.beginPath(); ctx.moveTo(rx, 128); ctx.lineTo(rx, 152); ctx.stroke();
  }
  // Buttresses and their shade, so the wall has weight.
  for (let i = 0; i < 4; i++) {
    const bx = x + 96 + i * 58;
    ctx.fillStyle = 'rgba(122,106,78,0.5)';
    ctx.beginPath();
    ctx.moveTo(bx, 190); ctx.lineTo(bx + 20, 190);
    ctx.lineTo(bx + 34, FRAME.waterBottom); ctx.lineTo(bx - 8, FRAME.waterBottom);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,228,0.55)';
    ctx.fillRect(bx, 190, 6, FRAME.waterBottom - 190);
  }
  // The gate tower on the crest, with its wheel.
  ctx.fillStyle = '#d8cbab'; ctx.fillRect(1076, 92, 54, 62);
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.moveTo(1068, 94); ctx.lineTo(1103, 66); ctx.lineTo(1138, 94); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(1103, 122, 15, 0, 7); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(1103, 122);
    ctx.lineTo(1103 + Math.cos(i * 1.57 + 0.6) * 15, 122 + Math.sin(i * 1.57 + 0.6) * 15);
    ctx.stroke();
  }

  paintGauge(ctx, game, S, x + 18);
  // The sluice, open: the reason the lake is falling.
  ctx.fillStyle = '#2c3a3e';
  ctx.beginPath();
  ctx.moveTo(1178, 612); ctx.lineTo(1178, 556);
  ctx.arc(1206, 556, 28, Math.PI, 0);
  ctx.lineTo(1234, 612);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,78,58,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = 'rgba(232,250,242,0.92)';
  for (let i = 0; i < 26; i++) {
    const bx = 1186 - ((i * 53) % 150);
    const by = 548 + ((i * 37) % 66) - (1186 - bx) * 0.12;
    ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 4) * 1.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,246,235,0.8)';
  for (let i = 0; i < 5; i++) {
    ctx.lineWidth = 3.2 - i * 0.4;
    ctx.beginPath();
    ctx.moveTo(1182, 560 + i * 11);
    ctx.quadraticCurveTo(1110, 548 + i * 13, 1036 - i * 6, 572 + i * 9);
    ctx.stroke();
  }
}

/** The surveyor's gauge: red and cream bands, numbered in metres fallen. */
function paintGauge(ctx, game, S, x) {
  const top = surfaceY(360) - 58;
  ctx.fillStyle = '#31474a';
  roundRect(ctx, x - 6, top - 10, 72, 168, 8); ctx.fill();
  for (let m = 0; m <= 7; m++) {
    const y = surfaceY(360) + m * 10 - 5;
    ctx.fillStyle = m % 2 ? RED : CREAM;
    ctx.fillRect(x, y, 34, 10);
    if (m % 2 === 0) {
      ctx.fillStyle = CREAM;
      ctx.font = '700 19px Arial, "Liberation Sans", sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${m}m`, x + 38, y + 7);
    }
  }
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(x - 22, S); ctx.lineTo(x - 4, S - 10); ctx.lineTo(x - 4, S + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = '700 17px Arial, "Liberation Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAKE', x + 30, top + 18);
  ctx.font = '700 13px Arial, "Liberation Sans", sans-serif';
  ctx.fillText('fallen', x + 30, top + 38);
}

function paintOrchard(ctx, game, S) {
  const trees = [[420, 1.05], [600, 0.8], [770, 1.2], [940, 0.9], [1090, 0.7], [300, 0.62]];
  for (const [x, s] of trees) {
    const bed = FRAME.waterBottom - 18;
    const crownY = 238 - s * 46 + (x % 37);
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 13 * s;
    ctx.beginPath();
    ctx.moveTo(x, bed);
    ctx.quadraticCurveTo(x - 14 * s, (bed + crownY) / 2, x + 6 * s, crownY + 40 * s);
    ctx.stroke();
    ctx.lineWidth = 6 * s;
    for (const [dx, dy] of [[-58, -6], [52, -18], [-30, -44], [34, -52]]) {
      ctx.beginPath();
      ctx.moveTo(x + 4 * s, crownY + 46 * s);
      ctx.quadraticCurveTo(x + dx * s * 0.6, crownY + 20 * s, x + dx * s, crownY + dy * s + 30);
      ctx.stroke();
    }
    // Roots the falling lake has just uncovered.
    if (S > 342) {
      ctx.strokeStyle = '#5d4830'; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(x, S + 26);
        ctx.quadraticCurveTo(x + i * 22, S + 44, x + i * 34, S + 78); ctx.stroke();
      }
    }
    const drowned = crownY + 60 * s > S;
    ctx.fillStyle = drowned ? 'rgba(63,107,88,0.92)' : '#4d7a52';
    for (const [dx, dy, r] of [[0, 0, 50], [-46, 16, 36], [46, 10, 38], [-16, -28, 34], [26, -22, 31]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, crownY + dy * s, r * s, r * 0.78 * s, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(126,168,102,0.9)';
    for (const [dx, dy, r] of [[-24, -18, 34], [34, -6, 28]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, crownY + dy * s, r * s, r * 0.7 * s, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = RED;
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + x;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 62 * s, crownY + Math.sin(a) * 40 * s + 8, 5.4 * s, 0, 7);
      ctx.fill();
    }
  }
}

function paintChannel(ctx, game, S) {
  // Cracked mud terraces either side of the water that is left.
  for (const [x0, x1, flip] of [[0, 300, 1], [980, 1280, -1]]) {
    for (let step = 0; step < 4; step++) {
      const y = S - 66 + step * 22;
      const inset = step * 34 * flip;
      ctx.fillStyle = ['#c9ab7c', '#bb9a6c', '#a98a60', '#967854'][step];
      ctx.beginPath();
      ctx.moveTo(x0, y + 26);
      ctx.lineTo(flip > 0 ? x1 - inset : x0 - inset, y + 10);
      ctx.lineTo(flip > 0 ? x1 - inset - 26 : x0 - inset + 26, y + 40);
      ctx.lineTo(x0, y + 52);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(110,84,52,0.8)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 9; i++) {
      const x = x0 + 24 + ((i * 67) % Math.max(40, x1 - x0 - 50));
      const y = S - 44 + (i % 3) * 22;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y + 7); ctx.lineTo(x + 38, y + 2); ctx.stroke();
    }
  }
  // The old bridge piles and a dead tree, out of the water since noon.
  ctx.fillStyle = '#5a4a36';
  for (const x of [862, 918, 974]) ctx.fillRect(x, S - 108, 15, 190);
  ctx.fillRect(848, S - 118, 158, 13);
  ctx.strokeStyle = '#4c3e2e'; ctx.lineWidth = 7;
  for (const [a, b] of [[870, 926], [926, 982]]) {
    ctx.beginPath(); ctx.moveTo(a, S - 100); ctx.lineTo(b, S - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a, S - 18); ctx.lineTo(b, S - 100); ctx.stroke();
  }
  ctx.fillStyle = '#6d5a40';
  for (let i = 0; i < 7; i++) ctx.fillRect(852 + i * 22, S - 128 - (i === 4 ? 7 : 0), 18, 9);
  ctx.strokeStyle = '#4c3e2e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(1086, S + 30); ctx.quadraticCurveTo(1072, S - 70, 1092, S - 128); ctx.stroke();
  ctx.lineWidth = 5;
  for (const [dx, dy] of [[-64, -150], [58, -168], [-30, -196], [26, -204]]) {
    ctx.beginPath(); ctx.moveTo(1090, S - 118);
    ctx.quadraticCurveTo(1090 + dx * 0.5, S - 140, 1090 + dx, S + dy + 40); ctx.stroke();
  }
  // Stones in the channel bed where the sturgeon lie.
  ctx.fillStyle = 'rgba(90,104,100,0.9)';
  for (const [x, r] of [[470, 42], [620, 30], [760, 50], [900, 34]]) {
    ctx.beginPath(); ctx.ellipse(x, FRAME.waterBottom - 26, r, r * 0.55, 0, 0, 7); ctx.fill();
  }
}

/** The lake is full of fish you are not catching yet. */
function ambientFish(ctx, game, S) {
  const casts = {
    dam: [['walleye', 800, 190, 150, 1], ['rainbow', 560, 120, 120, -1], ['perch', 920, 80, 86, 1], ['catfish', 700, 252, 170, -1]],
    orchard: [['bluegill', 880, 70, 92, -1], ['perch', 980, 130, 100, 1], ['largemouth', 760, 190, 140, 1], ['pumpkinseed', 470, 60, 80, -1]],
    channel: [['catfish', 880, 210, 170, 1], ['walleye', 980, 140, 130, -1], ['pike', 760, 90, 170, 1]],
  };
  for (const [id, x, dy, len, flip] of casts[game.spotId]) {
    const y = Math.min(FRAME.waterBottom - 56, S + dy);
    const drift = Math.sin(game.t * 0.5 + x) * 16;
    paintFish(ctx, speciesById(id), x + drift, y, len,
      { flip, alpha: 0.62, bend: Math.sin(game.t * 2 + x) * 0.35 });
  }
}

export function splash(ctx, x, y, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(230,250,240,0.95)';
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = 4.4 - i;
    ctx.beginPath(); ctx.ellipse(0, 6 + i * 7, 58 + i * 40, 11 + i * 5, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,252,246,0.96)';
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI - Math.PI;
    const r = 34 + ((i * 41) % 66);
    const dx = Math.cos(a) * r * 1.3;
    const dy = Math.sin(a) * r * 0.8 - ((i * 23) % 20);
    ctx.beginPath(); ctx.arc(dx, dy, 2.2 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore();
}

function paintFloat(ctx, x, y, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 20); ctx.stroke();
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.ellipse(0, -8, 13, 17, 0, Math.PI, 7); ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.ellipse(0, -8, 13, 17, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath(); ctx.arc(0, -36, 6.5, 0, 7); ctx.fill();
  ctx.restore();
}

/** Where the hooked fish stands this beat, and how it is posed. */
export function fightPose(game, S) {
  const f = game.fight;
  const x = Math.min(950, distanceX(Math.max(4, f.dist)) - 40);
  const p = Math.min(1, f.beatT / f.beatLen);
  const depth = depthY(game.minutes, game.aim.depth);
  switch (f.beat) {
    case 'leap': return { x, y: S - 40 - Math.sin(p * Math.PI) * 72, angle: 0.55 - p * 1.0, bend: 1.2, splash: 1.25 };
    case 'surge': return { x: x + 46, y: Math.min(FRAME.waterBottom - 70, depth + 74), angle: 0.34, bend: 0.7, splash: 0.4 };
    case 'roll': return { x, y: S + 62, angle: Math.sin(p * Math.PI * 2) * 0.3, bend: 1.3, splash: 0.9 };
    case 'left': return { x: x - 54, y: S + 96, angle: -0.12, bend: 0.8, splash: 0.55 };
    case 'right': return { x: x + 54, y: S + 96, angle: 0.12, bend: -0.8, splash: 0.55 };
    default: return { x, y: S + 48, angle: 0.08, bend: 0.35, splash: 0.5 };
  }
}

function paintBoatAndLine(ctx, game, S) {
  const bob = Math.sin(game.t * 1.7) * 3;
  const bx = FRAME.boatX, by = S + 12 + bob;
  const tension = game.mode === 'fight' ? tensionShare(game) : 0.16;
  const hands = { x: bx + 46, y: by - 96 };
  const tip = { x: bx + 212 - tension * 26, y: by - 192 + tension * 54 };

  // ---- the fish, the float and the line, by mode ----------------------
  let lineTo = null, floatAt = null, floatTilt = 0;
  const castX = distanceX(game.aim.dist);
  const baitY = depthY(game.minutes, game.aim.depth);

  if (game.mode === 'aim') {
    ctx.strokeStyle = 'rgba(247,239,218,0.95)';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([3, 11]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + castX) / 2, tip.y - 130, castX, S);
    ctx.stroke();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(247,239,218,0.8)';
    ctx.beginPath(); ctx.moveTo(castX, S + 8); ctx.lineTo(castX, baitY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = RED; ctx.lineWidth = 4;
    for (const r of [26, 46]) { ctx.beginPath(); ctx.ellipse(castX, S + 6, r, r * 0.24, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath(); ctx.arc(castX, baitY, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  } else if (game.mode === 'cast') {
    const p = Math.min(1, game.castT / 0.75);
    const x = tip.x + (castX - tip.x) * p;
    const y = tip.y + (S - tip.y) * p - Math.sin(p * Math.PI) * 150;
    lineTo = { x, y }; floatAt = { x, y };
  } else if (['wait', 'bite', 'lost'].includes(game.mode)) {
    let motion = { dx: 0, dy: Math.sin(game.t * 2.2) * 3, tilt: Math.sin(game.t * 2) * 0.08 };
    if (game.mode === 'bite' && game.hook) {
      motion = floatMotion(speciesById(game.hook.speciesId).tell, game.bite.t);
    }
    floatAt = { x: castX + motion.dx, y: S + motion.dy };
    floatTilt = motion.tilt;
    lineTo = floatAt;
    if (game.hook && game.mode !== 'lost') {
      const species = speciesById(game.hook.speciesId);
      const len = drawnLength(species, game.hook.kg);
      const gap = game.mode === 'bite' ? 6 : 90;
      const fx = floatAt.x + 26 + gap + len / 2;
      paintFish(ctx, species, fx, baitY + 12, len,
        { angle: -0.1, bend: Math.sin(game.t * 2.4) * 0.4, alpha: game.mode === 'bite' ? 1 : 0.8, mouthOpen: game.mode === 'bite' ? 0.8 : 0 });
      if (game.mode === 'bite') splash(ctx, floatAt.x, S + 4, 0.62, game.t);
    }
    // The line under the float, down to the bait.
    ctx.strokeStyle = 'rgba(240,248,240,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(floatAt.x, floatAt.y + 14);
    ctx.quadraticCurveTo(floatAt.x + 12, (S + baitY) / 2, floatAt.x + 26, baitY); ctx.stroke();
    ctx.fillStyle = '#f2b13c';
    ctx.beginPath(); ctx.arc(floatAt.x + 26, baitY, 7.5, 0, 7); ctx.fill();
  } else if (game.mode === 'fight' && game.hook) {
    const species = speciesById(game.hook.speciesId);
    const pose = fightPose(game, S);
    const len = drawnLength(species, game.hook.kg);
    splash(ctx, pose.x - 20, S + 8, pose.splash, game.t);
    paintFish(ctx, species, pose.x, pose.y, len,
      { angle: pose.angle, bend: pose.bend, mouthOpen: 1 });
    const mouth = {
      x: pose.x - Math.cos(pose.angle) * len * 0.49,
      y: pose.y - Math.sin(pose.angle) * len * 0.49,
    };
    lineTo = mouth;
    floatAt = { x: (tip.x + mouth.x) / 2 + 60, y: S - 4 };
    floatTilt = 0.9;
  } else if (game.mode === 'landed' && game.landed) {
    const species = speciesById(game.landed.speciesId);
    const len = Math.min(590, drawnLength(species, game.landed.kg) * 1.06);
    splash(ctx, 580, S + 74, 1.3, game.t);
    paintNet(ctx, 600, S + 18, len);
    paintFish(ctx, species, 600, S - 6, len, { angle: -0.1, bend: 0.5, mouthOpen: 0.7 });
    lineTo = { x: 600 - len * 0.48, y: S - 34 };
  }

  // ---- boat, angler, rod ----------------------------------------------
  ctx.fillStyle = 'rgba(8,60,74,0.45)';
  ctx.beginPath(); ctx.ellipse(bx, by + 40, 132, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8e3324';
  ctx.beginPath();
  ctx.moveTo(bx - 128, by - 16); ctx.lineTo(bx + 132, by - 16);
  ctx.quadraticCurveTo(bx + 108, by + 34, bx + 56, by + 42);
  ctx.lineTo(bx - 62, by + 42);
  ctx.quadraticCurveTo(bx - 112, by + 30, bx - 128, by - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(bx - 128, by - 16); ctx.lineTo(bx + 132, by - 16);
  ctx.lineTo(bx + 120, by + 4); ctx.lineTo(bx - 116, by + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = CREAM; ctx.fillRect(bx - 132, by - 24, 270, 10);
  ctx.fillStyle = '#6d4c2e'; ctx.fillRect(bx - 96, by - 14, 62, 9); ctx.fillRect(bx + 30, by - 14, 62, 9);
  // The creel in the stern, lid up.
  ctx.fillStyle = '#a97d46';
  roundRect(ctx, bx - 118, by - 52, 62, 34, 7); ctx.fill();
  ctx.strokeStyle = '#6d4c2e'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(bx - 112 + i * 13, by - 52); ctx.lineTo(bx - 112 + i * 13, by - 18); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(bx - 87, by - 52, 30, Math.PI, 7); ctx.stroke();

  // Water against the hull, so the boat floats in the lake, not on it.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(bx, S + 40, 152, 30, 0, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(29,139,146,0.5)';
  ctx.beginPath();
  ctx.moveTo(bx - 160, S + 26);
  for (let x = -160; x <= 160; x += 18) ctx.lineTo(bx + x, S + 22 + Math.sin(x * 0.09 + game.t * 2.4) * 4);
  ctx.lineTo(bx + 160, S + 76); ctx.lineTo(bx - 160, S + 76);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(230,250,240,0.9)'; ctx.lineWidth = 3.4;
  for (const [dx, r] of [[-96, 44], [6, 62], [112, 40]]) {
    ctx.beginPath(); ctx.ellipse(bx + dx, S + 30, r, 8, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }

  paintAngler(ctx, bx + 6, by - 18, tension, game);

  // The rod bends with the tension in it.
  ctx.strokeStyle = '#3c2c1c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx + 8, by - 78);
  ctx.quadraticCurveTo(hands.x + 92, hands.y - 96 + tension * 22, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hands.x + 40, hands.y - 52 + tension * 10);
  ctx.quadraticCurveTo(hands.x + 120, hands.y - 104 + tension * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#31474a';
  ctx.beginPath(); ctx.arc(bx + 30, by - 84, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9c2a8';
  ctx.beginPath(); ctx.arc(bx + 30, by - 84, 7, 0, 7); ctx.fill();

  if (lineTo) {
    const sag = game.mode === 'fight' ? 6 : 46;
    ctx.strokeStyle = 'rgba(20,44,48,0.9)';
    ctx.lineWidth = game.mode === 'fight' ? 3.6 : 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + lineTo.x) / 2, (tip.y + lineTo.y) / 2 + sag, lineTo.x, lineTo.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,246,0.85)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y - 2);
    ctx.quadraticCurveTo((tip.x + lineTo.x) / 2, (tip.y + lineTo.y) / 2 + sag - 2, lineTo.x, lineTo.y - 2);
    ctx.stroke();
  }
  if (floatAt) paintFloat(ctx, floatAt.x, floatAt.y, floatTilt);
  return { tip, S };
}

function paintNet(ctx, x, y, len) {
  // A landing net sagging under the fish's weight, handle to the boat.
  const w = len * 0.62;
  ctx.strokeStyle = '#31474a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - w / 2, y + 6); ctx.lineTo(x - w / 2 - 168, y - 66); ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x, y + 168, x + w / 2, y - 6);
  ctx.quadraticCurveTo(x, y + 34, x - w / 2, y);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(16,70,84,0.45)';
  ctx.fillRect(x - w / 2, y - 10, w, 180);
  ctx.strokeStyle = 'rgba(247,239,218,0.92)';
  ctx.lineWidth = 2.2;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 28 - 70, y - 16); ctx.lineTo(x + i * 28 + 70, y + 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + i * 28 + 70, y - 16); ctx.lineTo(x + i * 28 - 70, y + 150); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#31474a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(x, y + 4, w / 2, 26, -0.03, 0, 7); ctx.stroke();
}

/** The angler, leaning into whatever the line is doing. */
function paintAngler(ctx, x, y, tension, game) {
  const lean = -6 - tension * 17;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  // Boots and legs, braced in the boat.
  ctx.strokeStyle = '#33474e'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-30, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(34, -6); ctx.stroke();
  ctx.fillStyle = '#22333a';
  ctx.beginPath(); ctx.ellipse(-34, -2, 15, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(40, -4, 15, 7, 0, 0, 7); ctx.fill();
  // Mustard oilskin jacket.
  ctx.fillStyle = '#e0a52e';
  ctx.beginPath();
  ctx.moveTo(-24, -48);
  ctx.quadraticCurveTo(-30 + lean, -104, -12 + lean, -124);
  ctx.quadraticCurveTo(8 + lean, -136, 24 + lean, -122);
  ctx.quadraticCurveTo(34 + lean, -92, 26, -48);
  ctx.quadraticCurveTo(0, -38, -24, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,108,20,0.65)';
  ctx.fillRect(-3 + lean * 0.6, -126, 7, 80);
  ctx.fillStyle = '#c78d20';
  roundRect(ctx, -22, -72, 22, 18, 4); ctx.fill();
  // Arms to the rod.
  ctx.strokeStyle = '#d99b27'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(14 + lean, -116); ctx.quadraticCurveTo(44, -108, 40, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 + lean, -110); ctx.quadraticCurveTo(34, -96, 22, -64); ctx.stroke();
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(40, -78, 9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(22, -64, 9, 0, 7); ctx.fill();
  // Head, sou'wester hat, scarf.
  ctx.fillStyle = '#d29a6b';
  ctx.beginPath(); ctx.arc(6 + lean, -148, 19, 0, 7); ctx.fill();
  ctx.fillStyle = '#4c3a28';
  ctx.beginPath(); ctx.ellipse(12 + lean, -137, 10, 7, 0.2, 0, 7); ctx.fill();   // beard
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.ellipse(0 + lean, -124, 19, 7, -0.1, 0, 7); ctx.fill();   // scarf
  ctx.fillStyle = '#2f6b66';
  ctx.beginPath(); ctx.ellipse(4 + lean, -162, 34, 9, -0.07, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16 + lean, -162);
  ctx.quadraticCurveTo(-12 + lean, -192, 6 + lean, -194);
  ctx.quadraticCurveTo(26 + lean, -192, 24 + lean, -162);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(15 + lean, -150, 3, 0, 7); ctx.fill();
  ctx.restore();
}
