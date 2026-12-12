// state.js — the run: one climber, one deck, one seed. Holds everything
// that persists between rooms and the reward drafting rules.

import { Rng, randomSeed } from './rng.js';
import {
  CARD_BY_ID, POTIONS, RELICS, RELIC_BY_ID, rewardPool, starterDeck,
} from './data.js';
import { generateMap } from './mapgen.js';

export const G = {
  screen: 'title',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  overlay: null,
  toast: '',
  shot: null,
};

export function newRun(seed) {
  const runSeed = seed === undefined ? randomSeed() : seed >>> 0;
  const rng = new Rng(runSeed);
  const run = {
    seed: runSeed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: [null, null, null],
    map: generateMap(rng.fork('map')),
    currentNode: null,
    visitedPath: [],
    floor: 0,
    featherUsed: false,
    stats: { kills: 0, cardsTaken: 0, goldEarned: 0, rooms: 0, turns: 0, damageDealt: 0 },
  };
  G.run = run;
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  return run;
}

export function hasRelic(id) {
  return G.run && G.run.relics.includes(id);
}

export function healPlayer(amount) {
  const run = G.run;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(amount) {
  const run = G.run;
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function addRelic(id) {
  const run = G.run;
  if (run.relics.includes(id)) {
    gainGold(40);
    return false;
  }
  run.relics.push(id);
  if (id === 'ember-heart') {
    run.maxHp += 10;
    healPlayer(10);
  }
  return true;
}

export function randomRelic(rng) {
  const owned = new Set(G.run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (pool.length === 0) return null;
  return rng.pick(pool).id;
}

export function randomPotion(rng) {
  return rng.pick(POTIONS).id;
}

export function addPotion(id) {
  const slot = G.run.potions.indexOf(null);
  if (slot === -1) return false;
  G.run.potions[slot] = id;
  return true;
}

export function addCard(id, upgraded = false) {
  G.run.deck.push({ id, up: upgraded });
  G.run.stats.cardsTaken += 1;
}

// Draft three distinct cards. Quality shifts the rarity odds:
// normal fights mostly common, elites and the boss lean rare.
export function draftCards(rng, quality = 'normal') {
  const odds = {
    normal: [['common', 62], ['uncommon', 32], ['rare', 6]],
    elite: [['common', 34], ['uncommon', 46], ['rare', 20]],
    boss: [['common', 0], ['uncommon', 45], ['rare', 55]],
    event: [['common', 20], ['uncommon', 50], ['rare', 30]],
  }[quality] || [['common', 62], ['uncommon', 32], ['rare', 6]];
  const chosen = [];
  let guard = 0;
  while (chosen.length < 3 && guard < 60) {
    guard += 1;
    const rarity = rng.weighted(odds.filter((pair) => pair[1] > 0));
    const pool = rewardPool(rarity).filter((c) => !chosen.includes(c.id));
    if (pool.length === 0) continue;
    chosen.push(rng.pick(pool).id);
  }
  return chosen.map((id) => ({ id, up: false }));
}

export function upgradeRandomCards(rng, count) {
  const candidates = G.run.deck.filter((inst) => !inst.up);
  const upgraded = [];
  for (let i = 0; i < count && candidates.length > 0; i++) {
    const inst = candidates.splice(Math.floor(rng.next() * candidates.length), 1)[0];
    inst.up = true;
    upgraded.push(CARD_BY_ID[inst.id].name);
  }
  return upgraded;
}

export function removeRandomCard(rng) {
  const deck = G.run.deck;
  if (deck.length <= 5) return null;
  const index = Math.floor(rng.next() * deck.length);
  const [removed] = deck.splice(index, 1);
  return CARD_BY_ID[removed.id].name;
}

export function deckSummary() {
  const counts = { attack: 0, skill: 0, power: 0, upgraded: 0 };
  for (const inst of G.run.deck) {
    counts[CARD_BY_ID[inst.id].type] += 1;
    if (inst.up) counts.upgraded += 1;
  }
  return counts;
}

export function relicName(id) {
  return RELIC_BY_ID[id] ? RELIC_BY_ID[id].name : id;
}

export function scoreRun(won) {
  const run = G.run;
  let score = run.floor * 40 + run.stats.kills * 25 + run.deck.length * 6
    + run.relics.length * 45 + Math.floor(run.gold / 2);
  if (won) score += 600 + run.hp * 4;
  return score;
}
