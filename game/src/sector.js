// Coordinates are chart positions. Distances and storm lanes are surveyed separately.
export const HOME = 'home';
const star = (id, name, x, y, lane, sites, hidden = false) => ({ id, name, x, y, lane, sites, hidden });
const site = (id, name, type, au, finds) => ({ id, name, type, au, finds });

export const stars = [
  star(HOME, 'Home Star', 117, 238, 0, []),
  star('carrow', 'Carrow', 312, 197, 4, [
    site('cairn', 'Cairn', 'rock', 1.1, ['ore', 'fragment']),
    site('wreck', 'The Carrow', 'wreck', 2.7, ['core', 'tanks']),
  ]),
  star('quiet', 'Quiet Star', 540, 129, 5, [
    site('vesk', 'Vesk Prime', 'garden', 1.4, ['garden']),
    site('aureole', 'Aureole', 'gas', 3.8, ['scoop']),
  ], true),
  star('bight', 'Bight', 202, 116, 2, [site('silt', 'Silt', 'rock', 1.9, ['fossil'])]),
  star('vela', 'Vela', 151, 321, 2, [site('vela-iv', 'Vela IV', 'gas', 2.9, ['scoop'])]),
  star('sere', 'Sere', 284, 302, 3, [site('needle', 'Needle', 'ice', 3.2, ['ice'])]),
  star('morrow', 'Morrow', 388, 104, 3, [site('echo', 'Echo Gate', 'signal', 4.1, ['signal'])]),
  star('vesper', 'Vesper', 435, 250, 4, [site('capsule', 'Vesper Capsule', 'wreck', 2.2, ['cell'])]),
  star('thimble', 'Thimble', 515, 320, 4, [site('loam', 'Loam', 'rock', 0.8, ['fossil'])]),
  star('loom', 'Loom', 653, 235, 5, [site('loom-v', 'Loom V', 'gas', 4.2, ['scoop'])]),
  star('ember', 'Ember', 647, 89, 5, [site('shard', 'Shard', 'rock', 2.6, ['ore'])]),
  star('meridian', 'Meridian', 690, 302, 5, [site('orchard', 'Orchard', 'garden', 1.6, ['orchard'])], true),
];

export const lanes = [
  [HOME, 'carrow', 9, 1], [HOME, 'quiet', 6, 0], [HOME, 'bight', 8, 1],
  [HOME, 'vela', 14, 1], ['bight', 'morrow', 7, 2], ['morrow', 'carrow', 8, 3],
  ['carrow', 'quiet', 9, 5], ['vela', 'sere', 6, 2], ['sere', 'carrow', 14, 3],
  ['sere', 'thimble', 9, 3], ['carrow', 'vesper', 12, 4], ['vesper', 'thimble', 4, 4],
  ['quiet', 'ember', 6, 5], ['quiet', 'loom', 7, 5], ['loom', 'ember', 8, 5],
  ['loom', 'meridian', 6, 5], ['thimble', 'meridian', 10, 5],
].map(([a, b, ly, index]) => ({ a, b, ly, index }));

export function exits(id, visible, sector = sectors[0]) {
  return sector.lanes.flatMap(lane => {
    const to = lane.a === id ? lane.b : lane.b === id ? lane.a : null;
    return to && visible.has(to) ? [{ lane, to }] : [];
  });
}

function makeSector(id, name, seed, stars, lanes) {
  return {
    id, name, seed, stars, lanes,
    byId: Object.fromEntries(stars.map(star => [star.id, star])),
  };
}

const shoalSites = {
  bight: [site('kiln', 'The Kiln', 'volcanic', 1.9, ['glass'])],
  vesper: [site('relay', 'Vesper Relay', 'station', 2.2, ['relay'])],
};

export const sectors = [
  makeSector('reach', 'Kestrel Reach', 2941, stars, lanes),
  makeSector('shoal', 'Sable Shoal', 8603, stars.map(star => ({
    ...star, y: 410 - star.y, sites: shoalSites[star.id] ?? star.sites,
  })), lanes.map(lane => {
    if (lane.a === 'bight' && lane.b === 'morrow') return { ...lane, b: 'sere' };
    if (lane.a === 'sere' && lane.b === 'carrow') return { ...lane, b: 'morrow' };
    return lane;
  })),
];
