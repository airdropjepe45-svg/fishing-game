// The reservoir itself: the clock, the falling water, and the three spots
// the water opens and closes. The dam lets the lake down 0.55 m every hour
// from 06:00 to 18:00, so a spot is never the same water twice in a day.

export const DAY_START = 6 * 60;          // minutes after midnight
export const DAY_END = 18 * 60;
export const DROP_PER_HOUR = 0.55;        // metres of lake the dam lets go
export const MINUTES_PER_CAST = 40;       // a cast, a wait, a fight, a row

export const SPOTS = [
  {
    id: 'dam', key: '1', name: 'Dam Wall',
    blurb: 'deep all day, against the painted bands',
    depth: [2, 9], opens: DAY_START, closes: DAY_END,
  },
  {
    id: 'orchard', key: '2', name: 'Drowned Orchard',
    blurb: 'apple trees under water, until the lake leaves them',
    depth: [1, 6], opens: DAY_START, closes: 15 * 60,
  },
  {
    id: 'channel', key: '3', name: 'River Channel',
    blurb: 'the old river, uncovered late, holding everything big',
    depth: [3, 9], opens: 11 * 60, closes: DAY_END,
  },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) ?? SPOTS[0];
}

/** Metres the lake has fallen since 06:00. */
export function waterDrop(minutes) {
  const hours = Math.max(0, Math.min(12, (minutes - DAY_START) / 60));
  return +(hours * DROP_PER_HOUR).toFixed(2);
}

/** Which painted band of the dam the surface has reached, 0 (full) to 6. */
export function bandReached(minutes) {
  return Math.min(6, Math.floor(waterDrop(minutes) / 1.1));
}

export function spotOpen(spot, minutes) {
  return minutes >= spot.opens && minutes < spot.closes;
}

/** Why a spot cannot be fished right now, in the words the strip shows. */
export function spotClosedReason(spot, minutes) {
  if (minutes < spot.opens) return `still under the lake, opens ${clock(spot.opens)}`;
  if (minutes >= spot.closes) return 'the lake has left it dry';
  return '';
}

export function clock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * How concentrated the fish are: as the lake shrinks the same fish share
 * less water, so late casts meet bigger fish, most of all in the channel.
 * 1.0 at dawn, up to about 1.9 in the channel at closing time.
 */
export function concentration(spotId, minutes) {
  const fallen = waterDrop(minutes) / 6.6;             // 0 .. 1 over the day
  const base = 1 + fallen * 0.45;
  return spotId === 'channel' ? base + fallen * 0.45 : base;
}

/** Advance the clock one cast; returns true when the day is over. */
export function advanceClock(game) {
  game.minutes = Math.min(DAY_END, game.minutes + MINUTES_PER_CAST);
  if (!spotOpen(spotById(game.spotId), game.minutes) && game.minutes < DAY_END) {
    const open = SPOTS.find((s) => spotOpen(s, game.minutes));
    if (open) {
      game.spotId = open.id;
      game.notice = `The water moved you on to the ${open.name}.`;
    }
  }
  return game.minutes >= DAY_END;
}

// ---- where things stand on the 1280x720 frame -----------------------------
export const FRAME = { w: 1280, h: 720, waterBottom: 636, boatX: 198 };

/** The surface line sinks down the frame as the dam lets the lake go. */
export function surfaceY(minutes) {
  return 306 + waterDrop(minutes) * 10;
}

/** Cast distance in metres to a frame x. */
export function distanceX(metres) {
  return FRAME.boatX + 128 + metres * 14.5;
}

export function xToDistance(x) {
  return (x - FRAME.boatX - 128) / 14.5;
}

/** Float depth in metres to a frame y under today's surface. */
export function depthY(minutes, metres) {
  return Math.min(FRAME.waterBottom - 18, surfaceY(minutes) + metres * 27);
}
