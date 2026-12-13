// The twelve fish of the reservoir. Each one keeps to a depth, a spot and
// a part of the day, speaks through the float in its own way, and fights
// in its own style — so the float tells you who is down there before you
// ever see it. Art recipes live here too; paint-fish.js does the drawing.

export const SPECIES = [
  { id: 'perch', name: 'Yellow perch', spots: ['orchard', 'dam'], depth: 2, hours: [7, 17],
    tell: 'taps', tellWords: 'two quick taps', style: 'runner', kg: [0.2, 0.9], price: 26, strength: 0.5,
    body: 0.34, pattern: 'bars', snout: 'round',
    art: { back: '#5c6e2f', flank: '#c9a83c', belly: '#f0dfae', mark: '#39441d', fin: '#c7512c' } },
  { id: 'bluegill', name: 'Bluegill', spots: ['orchard'], depth: 1.5, hours: [8, 16],
    tell: 'taps', tellWords: 'tiny repeated taps', style: 'steady', kg: [0.1, 0.6], price: 22, strength: 0.4,
    body: 0.52, pattern: 'gill', snout: 'round',
    art: { back: '#3d5a66', flank: '#7d9b8e', belly: '#e8b26a', mark: '#22303a', fin: '#4d6b74' } },
  { id: 'pumpkinseed', name: 'Pumpkinseed', spots: ['orchard', 'channel'], depth: 2, hours: [10, 18],
    tell: 'quiver', tellWords: 'the float skitters', style: 'leaper', kg: [0.1, 0.5], price: 30, strength: 0.45,
    body: 0.5, pattern: 'speckle', snout: 'round',
    art: { back: '#6b6a35', flank: '#d08a3e', belly: '#f2d49b', mark: '#2e6f73', fin: '#b06a2e' } },
  { id: 'carp', name: 'Common carp', spots: ['orchard', 'channel'], depth: 4, hours: [6, 14],
    tell: 'lift', tellWords: 'the float lifts and pauses', style: 'roller', kg: [1.2, 7.5], price: 13, strength: 1.1,
    body: 0.32, pattern: 'scales', snout: 'lips',
    art: { back: '#6e5a2e', flank: '#b08a45', belly: '#e3c88f', mark: '#57451f', fin: '#8a5a33' } },
  { id: 'largemouth', name: 'Largemouth bass', spots: ['orchard', 'channel'], depth: 3.5, hours: [7, 15],
    tell: 'dip', tellWords: 'one sharp dip', style: 'leaper', kg: [0.5, 3.2], price: 30, strength: 1.0,
    body: 0.34, pattern: 'stripe', snout: 'jaw',
    art: { back: '#44582e', flank: '#7d8f52', belly: '#e6e2c4', mark: '#2c3a1e', fin: '#55663a' } },
  { id: 'smallmouth', name: 'Smallmouth bass', spots: ['dam', 'channel'], depth: 5, hours: [6, 12],
    tell: 'dip', tellWords: 'a fast double dip', style: 'surger', kg: [0.4, 2.4], price: 34, strength: 1.05,
    body: 0.32, pattern: 'faintbars', snout: 'jaw',
    art: { back: '#6a5a33', flank: '#a98a52', belly: '#eadfc0', mark: '#4d3f20', fin: '#77653a' } },
  { id: 'pike', name: 'Northern pike', spots: ['dam', 'channel', 'orchard'], depth: 5.5, hours: [9, 18],
    tell: 'sideways', tellWords: 'the float runs sideways', style: 'runner', kg: [1.5, 9.5], price: 22, strength: 1.35,
    body: 0.165, pattern: 'beans', snout: 'duckbill',
    art: { back: '#3f5526', flank: '#6d7f3a', belly: '#dfe0bd', mark: '#e8e3b0', fin: '#a8542c' } },
  { id: 'walleye', name: 'Walleye', spots: ['dam', 'channel'], depth: 7, hours: [14, 18],
    tell: 'sink', tellWords: 'the tip sinks, slowly', style: 'surger', kg: [0.7, 4.2], price: 36, strength: 1.1,
    body: 0.26, pattern: 'mottle', snout: 'point',
    art: { back: '#5a5c38', flank: '#9a945f', belly: '#e9e4c8', mark: '#3e4026', fin: '#6d6c44' } },
  { id: 'catfish', name: 'Channel catfish', spots: ['channel', 'dam'], depth: 8, hours: [12, 18],
    tell: 'sink', tellWords: 'the float sinks and keeps going', style: 'roller', kg: [1.0, 8.0], price: 15, strength: 1.25,
    body: 0.27, pattern: 'plain', snout: 'whiskers',
    art: { back: '#4c5a63', flank: '#7b8a91', belly: '#dcd8c8', mark: '#39444b', fin: '#5a686f' } },
  { id: 'browntrout', name: 'Brown trout', spots: ['channel', 'dam'], depth: 4, hours: [6, 10],
    tell: 'quiver', tellWords: 'a quiver, then it vanishes', style: 'leaper', kg: [0.3, 2.2], price: 44, strength: 1.0,
    body: 0.27, pattern: 'spots', snout: 'point',
    art: { back: '#6b5a33', flank: '#b08d4f', belly: '#ecd9a8', mark: '#7a2f1d', fin: '#8a6c3c' } },
  { id: 'rainbow', name: 'Rainbow trout', spots: ['dam', 'channel'], depth: 4.5, hours: [8, 18],
    tell: 'quiver', tellWords: 'a quick dart under', style: 'leaper', kg: [0.3, 2.6], price: 40, strength: 1.05,
    body: 0.27, pattern: 'rainbow', snout: 'point',
    art: { back: '#4a6470', flank: '#93a8a4', belly: '#ece5d2', mark: '#b04a4a', fin: '#5d767c' } },
  { id: 'sturgeon', name: 'Lake sturgeon', spots: ['channel', 'dam'], depth: 8.5, hours: [13, 18],
    tell: 'sink', tellWords: 'the float drifts down like a stone', style: 'surger', kg: [5.0, 19.0], price: 17, strength: 1.6,
    body: 0.175, pattern: 'scutes', snout: 'shovel',
    art: { back: '#5d5a4c', flank: '#8b8672', belly: '#d8d2ba', mark: '#e2dcc2', fin: '#6d695a' } },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}

/** What a fish of this weight is worth at the dam-keeper's table. */
export function fishValue(species, kg) {
  const trophy = kg > species.kg[0] + (species.kg[1] - species.kg[0]) * 0.78 ? 1.35 : 1;
  return Math.max(3, Math.round(kg * species.price * trophy));
}

export function isTrophy(species, kg) {
  return kg > species.kg[0] + (species.kg[1] - species.kg[0]) * 0.78;
}

/**
 * How long the fish is drawn, from its real weight: a perch stays a perch
 * and a sturgeon fills the boat. Cube root, because weight is volume.
 */
export function drawnLength(species, kg) {
  const base = 104 + 128 * Math.cbrt(kg);
  return species.id === 'sturgeon' || species.id === 'pike' ? base * 1.12 : base;
}
