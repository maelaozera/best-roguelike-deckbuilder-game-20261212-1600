// mapgen.js — the Ashen Spire as a branching map of rooms. Fourteen
// floors: fights, elites, rests, shops, events and treasure, ending in
// a single boss door at the top.

export const FLOOR_COUNT = 14;
export const BOSS_ROW = FLOOR_COUNT - 1;

export const NODE_INFO = {
  battle: { label: 'Battle', glyph: 'blade', hue: 18 },
  elite: { label: 'Elite', glyph: 'horns', hue: 275 },
  rest: { label: 'Rest Site', glyph: 'campfire', hue: 36 },
  shop: { label: 'Shop', glyph: 'coin', hue: 50 },
  event: { label: 'Mystery', glyph: 'question', hue: 190 },
  treasure: { label: 'Treasure', glyph: 'chest', hue: 46 },
  boss: { label: 'The Hollow Kiln', glyph: 'kiln', hue: 10 },
};

function roomType(rng, row) {
  if (row === 0) return 'battle';
  if (row === BOSS_ROW) return 'boss';
  if (row === BOSS_ROW - 1) return 'rest';
  const pairs = [
    ['battle', 46],
    ['event', 16],
    ['rest', row >= 3 ? 13 : 4],
    ['shop', row >= 2 ? 11 : 0],
    ['elite', row >= 4 ? 13 : 0],
  ].filter((pair) => pair[1] > 0);
  return rng.weighted(pairs);
}

export function generateMap(rng) {
  const rows = [];
  const nodes = [];
  let nextId = 0;
  for (let row = 0; row < FLOOR_COUNT; row++) {
    let count;
    if (row === BOSS_ROW) count = 1;
    else if (row === BOSS_ROW - 1) count = 2;
    else count = rng.int(3, 4);
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      const spread = count === 1 ? 0.5 : 0.14 + (0.72 * col) / (count - 1);
      const node = {
        id: nextId++,
        row,
        col,
        x: Math.min(0.92, Math.max(0.08, spread + (rng.next() - 0.5) * 0.07)),
        type: roomType(rng, row),
        next: [],
        visited: false,
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    // One guaranteed treasure on each of two mid floors, and never let a
    // floor be all elites or all rests: soften duplicates past the first.
    if (row === 5 || row === 9) rng.pick(rowNodes).type = 'treasure';
    // The floor before the boss is all rest sites on purpose: never soften it.
    for (const kind of row === BOSS_ROW - 1 ? [] : ['elite', 'rest', 'shop']) {
      const ofKind = rowNodes.filter((n) => n.type === kind);
      for (let i = 1; i < ofKind.length; i++) ofKind[i].type = 'battle';
    }
    rows.push(rowNodes);
  }

  // Wire each floor to the next: every node reaches its nearest neighbour
  // above and often a second one; every node above is reachable.
  for (let row = 0; row < FLOOR_COUNT - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    for (const target of above) {
      const hasIncoming = here.some((n) => n.next.includes(target.id));
      if (!hasIncoming) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

export function reachableNodes(run) {
  if (run.currentNode === null) return run.map.rows[0];
  const current = run.map.byId[run.currentNode];
  return current.next.map((id) => run.map.byId[id]);
}

export function encounterBand(row) {
  if (row <= 3) return 'early';
  if (row <= 8) return 'mid';
  return 'late';
}
