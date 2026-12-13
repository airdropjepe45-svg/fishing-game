// The dam-keeper's table: nine pieces of gear, and every one of them
// changes the cast itself. Rods reach farther across the falling lake,
// lines widen the tension window before a snap, and baits sink to a
// depth and call to particular fish.

export const GEAR = [
  { id: 'rod1', kind: 'rod', name: 'Orchard cane rod', price: 0, reach: 22,
    effect: 'casts 22 m', note: 'cut from the shore trees' },
  { id: 'rod2', kind: 'rod', name: 'Surveyor rod', price: 180, reach: 32,
    effect: 'casts 32 m', note: 'reaches the old river bed' },
  { id: 'rod3', kind: 'rod', name: 'Dam-keeper rod', price: 420, reach: 44,
    effect: 'casts 44 m', note: 'to the painted bands themselves' },

  { id: 'line1', kind: 'line', name: 'Cotton line', price: 0, window: 100, forgive: 0,
    effect: 'snaps at 100 tension', note: 'honest, and it shows' },
  { id: 'line2', kind: 'line', name: 'Braided line', price: 90, window: 128, forgive: 6,
    effect: 'snaps at 128 tension', note: 'forgives one wrong read' },
  { id: 'line3', kind: 'line', name: 'Sturgeon braid', price: 220, window: 160, forgive: 12,
    effect: 'snaps at 160 tension', note: 'built for the channel at five' },

  { id: 'bait1', kind: 'bait', name: 'Bread and corn', price: 0, sink: 3, calls: ['carp', 'bluegill', 'pumpkinseed'],
    effect: 'sinks 3 m', note: 'carp and the little ones' },
  { id: 'bait2', kind: 'bait', name: 'Worms on a slider', price: 70, sink: 6, calls: ['perch', 'walleye', 'catfish', 'browntrout'],
    effect: 'sinks 6 m', note: 'perch, walleye, catfish' },
  { id: 'bait3', kind: 'bait', name: 'Silver spoon', price: 160, sink: 9, calls: ['pike', 'sturgeon', 'rainbow', 'smallmouth'],
    effect: 'sinks 9 m', note: 'pike and sturgeon water' },
];

export function gearById(id) {
  return GEAR.find((g) => g.id === id) ?? GEAR[0];
}

export function equipped(game) {
  return {
    rod: gearById(game.gear.rod),
    line: gearById(game.gear.line),
    bait: gearById(game.gear.bait),
  };
}

/** The deepest the float can be set with the bait on the line. */
export function maxDepth(game) {
  return equipped(game).bait.sink;
}

export function maxReach(game) {
  return equipped(game).rod.reach;
}

/**
 * Buy (or simply pick up) a piece of gear. Returns a sentence for the
 * strip, or null when the table will not part with it.
 */
export function buyGear(game, id) {
  const item = gearById(id);
  if (!game.owned.includes(id)) {
    if (game.money < item.price) return null;
    game.money -= item.price;
    game.owned.push(id);
  }
  game.gear[item.kind] = id;
  game.aim.depth = Math.min(game.aim.depth, maxDepth(game));
  game.aim.dist = Math.min(game.aim.dist, maxReach(game));
  return `${item.name} on — ${item.effect}.`;
}
