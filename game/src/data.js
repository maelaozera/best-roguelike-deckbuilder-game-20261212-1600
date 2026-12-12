// data.js — every card, enemy, relic, potion and event in Cinderbound.
// Card effects are plain parameter bags the combat engine interprets:
//   dmg/hits/all  damage (all = every enemy), block, draw, energy, heal
//   burn/burnAll  Burn stacks, weak/vuln (+All variants), str (Strength)
//   thorns/plating  persistent powers, hpLoss, exhaust (card leaves combat)

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = [
  // ---- starter deck -------------------------------------------------------
  { id: 'ember-jab', name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    hue: 24, glyph: 'flame', flavor: 'First lesson of the kiln: poke it while it glows.',
    p: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'clay-guard', name: 'Clay Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    hue: 36, glyph: 'shield', flavor: 'Wet clay, fired hard, held close.',
    p: { block: 5 }, up: { block: 8 } },
  { id: 'kindle', name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy',
    hue: 14, glyph: 'spark', flavor: 'Every inferno begins as an insult.',
    p: { burn: 4 }, up: { burn: 6 } },
  { id: 'spark-scatter', name: 'Spark Scatter', cost: 1, type: 'attack', rarity: 'starter', target: 'all',
    hue: 42, glyph: 'burst', flavor: 'The kiln sneezes. Everyone regrets standing near.',
    p: { dmg: 4, all: true }, up: { dmg: 6, all: true } },

  // ---- common -------------------------------------------------------------
  { id: 'cinder-slash', name: 'Cinder Slash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    hue: 18, glyph: 'blade', flavor: 'An edge that cauterizes its own argument.',
    p: { dmg: 9 }, up: { dmg: 12 } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    hue: 46, glyph: 'twin', flavor: 'They always travel in pairs. So do the burns.',
    p: { dmg: 4, hits: 2 }, up: { dmg: 5, hits: 2 } },
  { id: 'glass-shard', name: 'Glass Shard', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    hue: 190, glyph: 'shard', flavor: 'Free, sharp, and nobody misses it.',
    p: { dmg: 4 }, up: { dmg: 6 } },
  { id: 'kiln-plate', name: 'Kiln Plate', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    hue: 30, glyph: 'plate', flavor: 'Fired at noon, trusted by dusk.',
    p: { block: 8 }, up: { block: 11 } },
  { id: 'ash-veil', name: 'Ash Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    hue: 260, glyph: 'veil', flavor: 'Hard to hit what the ash has already claimed.',
    p: { block: 6, draw: 1 }, up: { block: 8, draw: 1 } },
  { id: 'slag-trap', name: 'Slag Trap', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    hue: 90, glyph: 'trap', flavor: 'Cooling slag grips like a grudge.',
    p: { weak: 2 }, up: { weak: 3 } },
  { id: 'brittle-glaze', name: 'Brittle Glaze', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    hue: 200, glyph: 'crack', flavor: 'A beautiful finish, one tap from shattering.',
    p: { vuln: 2 }, up: { vuln: 3 } },
  { id: 'ember-dart', name: 'Ember Dart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    hue: 8, glyph: 'dart', flavor: 'It keeps cooking after it lands.',
    p: { dmg: 5, burn: 3 }, up: { dmg: 7, burn: 4 } },
  { id: 'clay-fists', name: 'Clay Fists', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    hue: 28, glyph: 'fist', flavor: 'Pottery, weaponized by enthusiasm.',
    p: { dmg: 14 }, up: { dmg: 18 } },
  { id: 'shardstorm', name: 'Shardstorm', cost: 2, type: 'attack', rarity: 'common', target: 'all',
    hue: 175, glyph: 'storm', flavor: 'The window disagreed with everyone at once.',
    p: { dmg: 6, all: true }, up: { dmg: 8, all: true } },
  { id: 'reinforce', name: 'Reinforce', cost: 2, type: 'skill', rarity: 'common', target: 'self',
    hue: 34, glyph: 'wall', flavor: 'Another layer. Another firing. Another day alive.',
    p: { block: 14 }, up: { block: 18 } },
  { id: 'fanning', name: 'Fanning the Coals', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    hue: 50, glyph: 'wind', flavor: 'Ideas, like coals, brighten when disturbed.',
    p: { draw: 2, exhaust: true }, up: { draw: 3, exhaust: true } },
  { id: 'warmth', name: 'Shared Warmth', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    hue: 340, glyph: 'heart', flavor: 'The hearth remembers everyone who fed it.',
    p: { heal: 5, exhaust: true }, up: { heal: 8, exhaust: true } },
  { id: 'stoke', name: 'Stoke', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    hue: 38, glyph: 'bellows', flavor: 'One deep breath for the fire.',
    p: { energy: 1, exhaust: true }, up: { energy: 2, exhaust: true } },
  { id: 'ashen-offering', name: 'Ashen Offering', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    hue: 320, glyph: 'pyre', flavor: 'The kiln accepts small sacrifices and returns big ideas.',
    p: { hpLoss: 2, draw: 2, exhaust: true }, up: { hpLoss: 2, draw: 3, exhaust: true } },

  // ---- uncommon -----------------------------------------------------------
  { id: 'furnace-heart', name: 'Furnace Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    hue: 16, glyph: 'heart', flavor: 'Your ribs become kiln walls.',
    p: { plating: 3 }, up: { plating: 4 } },
  { id: 'thorn-glaze', name: 'Thorn Glaze', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    hue: 130, glyph: 'thorn', flavor: 'Touch the pot, keep the splinter.',
    p: { thorns: 3 }, up: { thorns: 5 } },
  { id: 'molten-core', name: 'Molten Core', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    hue: 10, glyph: 'core', flavor: 'Something inside stops asking permission.',
    p: { str: 2 }, up: { str: 3 } },
  { id: 'wildfire', name: 'Wildfire', cost: 2, type: 'skill', rarity: 'uncommon', target: 'all',
    hue: 6, glyph: 'flame', flavor: 'The spire has opinions about arson. Loud ones.',
    p: { burnAll: 6 }, up: { burnAll: 8 } },
  { id: 'crackle', name: 'Crackle', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    hue: 55, glyph: 'spark', flavor: 'It pops, it bites, it suggests the next idea.',
    p: { dmg: 7, draw: 1 }, up: { dmg: 9, draw: 1 } },
  { id: 'obsidian-edge', name: 'Obsidian Edge', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    hue: 270, glyph: 'blade', flavor: 'Volcanic glass cuts the hand that hurries.',
    p: { dmg: 19, hpLoss: 2 }, up: { dmg: 24, hpLoss: 2 } },
  { id: 'bellows-breath', name: 'Bellows Breath', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    hue: 44, glyph: 'bellows', flavor: 'Inhale ash. Exhale plans.',
    p: { energy: 2, draw: 1, exhaust: true }, up: { energy: 2, draw: 2, exhaust: true } },
  { id: 'pyre', name: 'Pyre', cost: 3, type: 'attack', rarity: 'uncommon', target: 'all',
    hue: 4, glyph: 'pyre', flavor: 'Everything the kiln could not keep, it burns beautifully.',
    p: { dmg: 16, all: true, exhaust: true }, up: { dmg: 21, all: true, exhaust: true } },
  { id: 'glass-armor', name: 'Glass Armor', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    hue: 185, glyph: 'plate', flavor: 'Transparent, tempered, and deeply smug.',
    p: { block: 13, draw: 1 }, up: { block: 16, draw: 1 } },
  { id: 'second-firing', name: 'Second Firing', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    hue: 32, glyph: 'kiln', flavor: 'What survives the kiln twice fears nothing.',
    p: { block: 7, str: 1 }, up: { block: 9, str: 1 } },
  { id: 'triple-spark', name: 'Triple Spark', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    hue: 48, glyph: 'twin', flavor: 'The third spark is the rude one.',
    p: { dmg: 4, hits: 3 }, up: { dmg: 5, hits: 3 } },
  { id: 'soot-choke', name: 'Soot Choke', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all',
    hue: 240, glyph: 'veil', flavor: 'Breathe shallow. Swing softer.',
    p: { weakAll: 2 }, up: { weakAll: 3 } },
  { id: 'overcharge-kiln', name: 'Overcharge Kiln', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    hue: 52, glyph: 'kiln', flavor: 'Red-line the furnace. Apologize to it later.',
    p: { energy: 3, hpLoss: 3, exhaust: true }, up: { energy: 3, hpLoss: 1, exhaust: true } },

  // ---- rare ---------------------------------------------------------------
  { id: 'heart-of-kiln', name: 'Heart of the Kiln', cost: 3, type: 'power', rarity: 'rare', target: 'self',
    hue: 12, glyph: 'core', flavor: 'The spire lends you its heartbeat. Interest applies.',
    p: { str: 3, plating: 2 }, up: { str: 4, plating: 3 } },
  { id: 'meteor-clay', name: 'Meteor Clay', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy',
    hue: 22, glyph: 'meteor', flavor: 'Some pots fall from the sky. This one aims.',
    p: { dmg: 30 }, up: { dmg: 38 } },
  { id: 'phoenix-ash', name: 'Phoenix Ash', cost: 2, type: 'skill', rarity: 'rare', target: 'self',
    hue: 350, glyph: 'phoenix', flavor: 'Ash is just a bird that has not decided yet.',
    p: { heal: 13, block: 6, exhaust: true }, up: { heal: 17, block: 8, exhaust: true } },
  { id: 'starfire-finale', name: 'Starfire Finale', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    hue: 280, glyph: 'star', flavor: 'The kiln saves its loudest color for last.',
    p: { dmg: 8, hits: 3 }, up: { dmg: 10, hits: 3 } },
  { id: 'vitrify', name: 'Vitrify', cost: 2, type: 'skill', rarity: 'rare', target: 'all',
    hue: 195, glyph: 'crack', flavor: 'Turn them to glass, then remind them about gravity.',
    p: { vulnAll: 3, weakAll: 2 }, up: { vulnAll: 4, weakAll: 2 } },
  { id: 'masterwork', name: 'Masterwork', cost: 1, type: 'skill', rarity: 'rare', target: 'self',
    hue: 46, glyph: 'vase', flavor: 'Signed on the base. Priceless in a fight.',
    p: { draw: 3, energy: 1, exhaust: true }, up: { draw: 3, energy: 2, exhaust: true } },
  { id: 'living-glaze', name: 'Living Glaze', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    hue: 150, glyph: 'veil', flavor: 'The glaze crawls. The glaze protects. The glaze judges.',
    p: { thorns: 4, plating: 2 }, up: { thorns: 6, plating: 3 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardParams(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.p, ...def.up } : { ...def.p };
}

export function cardCost(inst) {
  const def = CARD_BY_ID[inst.id];
  if (inst.up && def.up && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}

export function describeCard(inst) {
  const def = CARD_BY_ID[inst.id];
  const p = cardParams(inst);
  const lines = [];
  if (p.dmg) {
    const hits = p.hits || 1;
    const scope = p.all ? ' to ALL enemies' : '';
    lines.push(hits > 1 ? `Deal ${p.dmg} damage ${hits} times${scope}.` : `Deal ${p.dmg} damage${scope}.`);
  }
  if (p.burn) lines.push(`Apply ${p.burn} Burn.`);
  if (p.burnAll) lines.push(`Apply ${p.burnAll} Burn to ALL enemies.`);
  if (p.weak) lines.push(`Apply ${p.weak} Weak.`);
  if (p.weakAll) lines.push(`Apply ${p.weakAll} Weak to ALL enemies.`);
  if (p.vuln) lines.push(`Apply ${p.vuln} Vulnerable.`);
  if (p.vulnAll) lines.push(`Apply ${p.vulnAll} Vulnerable to ALL enemies.`);
  if (p.block) lines.push(`Gain ${p.block} Block.`);
  if (p.str) lines.push(def.type === 'power' || p.block ? `Gain ${p.str} Strength.` : `Gain ${p.str} Strength.`);
  if (p.plating) lines.push(`At the start of your turn, gain ${p.plating} Block.`);
  if (p.thorns) lines.push(`Whenever you are attacked, deal ${p.thorns} damage back.`);
  if (p.draw) lines.push(`Draw ${p.draw} card${p.draw > 1 ? 's' : ''}.`);
  if (p.energy) lines.push(`Gain ${p.energy} Energy.`);
  if (p.heal) lines.push(`Heal ${p.heal} HP.`);
  if (p.hpLoss) lines.push(`Lose ${p.hpLoss} HP.`);
  if (p.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: 'ember-jab', up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: 'clay-guard', up: false });
  deck.push({ id: 'kindle', up: false });
  deck.push({ id: 'spark-scatter', up: false });
  return deck;
}

export function rewardPool(rarity) {
  return CARDS.filter((c) => c.rarity === rarity);
}

// ---- enemies --------------------------------------------------------------
// Move kinds: attack, multi, block, buff, debuff, attackDebuff, attackBurn.
export const ENEMIES = [
  { id: 'ash-imp', name: 'Ash Imp', hp: [27, 33], hue: 18, art: 'imp', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 6, weight: 5, label: 'Poke' },
      { kind: 'attackDebuff', dmg: 4, weak: 1, weight: 2, label: 'Soot in Eyes' },
      { kind: 'buff', str: 1, weight: 2, label: 'Stoke Self' },
    ] },
  { id: 'soot-bat', name: 'Soot Bat', hp: [21, 26], hue: 265, art: 'bat', tier: 'normal',
    moves: [
      { kind: 'multi', dmg: 3, hits: 2, weight: 4, label: 'Flutter Bites' },
      { kind: 'attack', dmg: 8, weight: 3, label: 'Dive' },
      { kind: 'debuff', weak: 1, weight: 1, label: 'Screech' },
    ] },
  { id: 'cinder-hound', name: 'Cinder Hound', hp: [33, 40], hue: 26, art: 'hound', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 8, weight: 5, label: 'Bite' },
      { kind: 'attackBurn', dmg: 5, burn: 2, weight: 3, label: 'Ember Breath' },
      { kind: 'buff', str: 1, weight: 1, label: 'Growl' },
    ] },
  { id: 'ember-sprout', name: 'Ember Sprout', hp: [25, 31], hue: 95, art: 'sprout', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 6, weight: 4, label: 'Seed Pop' },
      { kind: 'buff', str: 1, block: 6, weight: 3, label: 'Photosynthesize' },
      { kind: 'attackBurn', dmg: 4, burn: 2, weight: 2, label: 'Spore Flare' },
    ] },
  { id: 'magma-snail', name: 'Magma Snail', hp: [42, 50], hue: 8, art: 'snail', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 7, weight: 4, label: 'Slime Ram' },
      { kind: 'block', block: 11, weight: 3, label: 'Shell Up' },
      { kind: 'attack', dmg: 12, weight: 2, label: 'Lava Lunge' },
    ] },
  { id: 'glass-wraith', name: 'Glass Wraith', hp: [35, 42], hue: 190, art: 'wraith', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 9, weight: 4, label: 'Shard Kiss' },
      { kind: 'debuff', vuln: 2, weight: 2, label: 'Fracture' },
      { kind: 'multi', dmg: 5, hits: 2, weight: 3, label: 'Mirror Cuts' },
    ] },
  { id: 'slag-crab', name: 'Slag Crab', hp: [44, 52], hue: 200, art: 'crab', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 10, weight: 4, label: 'Pincer' },
      { kind: 'block', block: 12, weight: 3, label: 'Slag Shell' },
      { kind: 'attackDebuff', dmg: 6, weak: 1, weight: 2, label: 'Grit Spray' },
    ] },
  { id: 'kiln-golem', name: 'Kiln Golem', hp: [56, 66], hue: 30, art: 'golem', tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 12, weight: 4, label: 'Clay Slam' },
      { kind: 'block', block: 14, weight: 2, label: 'Re-fire' },
      { kind: 'multi', dmg: 7, hits: 2, weight: 2, label: 'Twin Kilns' },
      { kind: 'buff', str: 2, weight: 1, label: 'Overheat' },
    ] },
  { id: 'obsidian-knight', name: 'Obsidian Knight', hp: [92, 104], hue: 275, art: 'knight', tier: 'elite',
    moves: [
      { kind: 'attack', dmg: 14, weight: 4, label: 'Glassblade' },
      { kind: 'multi', dmg: 6, hits: 3, weight: 3, label: 'Shard Flurry' },
      { kind: 'block', block: 18, weight: 2, label: 'Mirror Guard' },
      { kind: 'attackDebuff', dmg: 9, weak: 2, weight: 2, label: 'Shatter Stance' },
    ] },
  { id: 'furnace-saint', name: 'Furnace Saint', hp: [84, 96], hue: 44, art: 'saint', tier: 'elite',
    moves: [
      { kind: 'attackBurn', dmg: 10, burn: 3, weight: 4, label: 'Censer Swing' },
      { kind: 'buff', str: 2, weight: 2, label: 'Sermon of Coals' },
      { kind: 'attack', dmg: 17, weight: 3, label: 'Judgement Bell' },
      { kind: 'block', block: 15, weight: 2, label: 'Ashen Vestments' },
    ] },
  { id: 'hollow-kiln', name: 'The Hollow Kiln', hp: [188, 188], hue: 14, art: 'kiln', tier: 'boss',
    moves: [
      { kind: 'attack', dmg: 16, weight: 4, label: 'Kiln Maw' },
      { kind: 'multi', dmg: 8, hits: 3, weight: 3, label: 'Cinder Barrage' },
      { kind: 'debuff', vuln: 2, weak: 2, weight: 2, label: 'Crack the Glaze' },
      { kind: 'block', block: 22, weight: 2, label: 'Seal the Door' },
      { kind: 'buff', str: 2, weight: 1, label: 'Stoke the Deep Fire' },
    ] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by depth band. Each entry is a list of enemy ids.
export const ENCOUNTERS = {
  early: [
    ['ash-imp'], ['soot-bat', 'soot-bat'], ['cinder-hound'], ['ember-sprout', 'ash-imp'],
    ['magma-snail'], ['ash-imp', 'ash-imp'],
  ],
  mid: [
    ['glass-wraith'], ['slag-crab'], ['cinder-hound', 'soot-bat'], ['kiln-golem'],
    ['magma-snail', 'ember-sprout'], ['glass-wraith', 'ash-imp'], ['slag-crab', 'soot-bat'],
  ],
  late: [
    ['kiln-golem', 'glass-wraith'], ['slag-crab', 'cinder-hound'], ['glass-wraith', 'glass-wraith'],
    ['kiln-golem', 'ember-sprout'], ['magma-snail', 'glass-wraith'], ['cinder-hound', 'cinder-hound', 'soot-bat'],
  ],
  elite: [['obsidian-knight'], ['furnace-saint']],
  boss: [['hollow-kiln']],
};

// ---- relics ---------------------------------------------------------------
export const RELICS = [
  { id: 'ember-heart', name: 'Ember Heart', glyph: 'heart', hue: 12,
    text: 'On pickup, gain 10 max HP and heal 10.' },
  { id: 'brass-bell', name: 'Brass Bell', glyph: 'bell', hue: 46,
    text: 'Start each combat with 1 extra Energy.' },
  { id: 'clay-idol', name: 'Clay Idol', glyph: 'vase', hue: 30,
    text: 'Start each combat with 8 Block.' },
  { id: 'glass-lens', name: 'Glass Lens', glyph: 'eye', hue: 190,
    text: 'Draw 2 extra cards on the first turn of combat.' },
  { id: 'soot-charm', name: 'Soot Charm', glyph: 'veil', hue: 260,
    text: 'Burn you apply is increased by 1.' },
  { id: 'iron-mitts', name: 'Iron Mitts', glyph: 'fist', hue: 210,
    text: 'Start each combat with 1 Strength.' },
  { id: 'coin-purse', name: 'Coin Purse', glyph: 'coin', hue: 50,
    text: 'Gold rewards are increased by 40%.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', glyph: 'phoenix', hue: 350,
    text: 'Once per run, revive at 30% HP instead of dying.' },
  { id: 'kiln-key', name: 'Kiln Key', glyph: 'key', hue: 40,
    text: 'Shop prices are 25% lower.' },
  { id: 'hourglass', name: 'Cracked Hourglass', glyph: 'hourglass', hue: 175,
    text: 'Every 3rd turn of combat, gain 1 Energy.' },
  { id: 'thorn-crown', name: 'Thorn Crown', glyph: 'thorn', hue: 130,
    text: 'Start each combat with 2 Thorns.' },
  { id: 'warm-blanket', name: 'Warm Blanket', glyph: 'veil', hue: 330,
    text: 'Heal 6 HP after every combat.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ---- potions --------------------------------------------------------------
export const POTIONS = [
  { id: 'fire-flask', name: 'Fire Flask', glyph: 'flame', hue: 14,
    text: 'Deal 14 damage to ALL enemies.', combat: true },
  { id: 'stone-draught', name: 'Stone Draught', glyph: 'shield', hue: 210,
    text: 'Gain 14 Block.', combat: true },
  { id: 'surge-tonic', name: 'Surge Tonic', glyph: 'spark', hue: 50,
    text: 'Gain 2 Energy.', combat: true },
  { id: 'swift-brew', name: 'Swift Brew', glyph: 'wind', hue: 160,
    text: 'Draw 3 cards.', combat: true },
  { id: 'mending-salve', name: 'Mending Salve', glyph: 'heart', hue: 340,
    text: 'Heal 16 HP.', combat: false },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// ---- events ---------------------------------------------------------------
export const EVENTS = [
  { id: 'talking-kiln', title: 'The Talking Kiln', glyph: 'kiln', hue: 24,
    body: 'A squat kiln blocks the stair, humming through its door. "Feed me a memory," it says, "and I will fire you something useful. Or feed me gold. I am not picky. I am a kiln."',
    choices: [
      { label: 'Offer 40 gold', hint: 'Gain a random relic', action: 'buyRelic' },
      { label: 'Offer blood', hint: 'Lose 8 HP, upgrade a random card', action: 'bloodUpgrade' },
      { label: 'Walk around it', hint: 'Nothing happens', action: 'leave' },
    ] },
  { id: 'glass-garden', title: 'The Glass Garden', glyph: 'shard', hue: 175,
    body: 'Flowers of blown glass chime in a draft that smells of rain. One bloom is warm. One is humming. One is watching you, politely.',
    choices: [
      { label: 'Pick the warm bloom', hint: 'Heal 18 HP', action: 'heal' },
      { label: 'Pick the humming bloom', hint: 'Gain a rare card', action: 'rareCard' },
      { label: 'Pick the watching bloom', hint: 'Gain 60 gold, lose 6 HP', action: 'goldBlood' },
    ] },
  { id: 'ash-merchant', title: 'Ash Merchant', glyph: 'coin', hue: 46,
    body: 'A figure made mostly of scarves unrolls a mat of stoppered bottles. "For the climb," it rasps. "No refunds. No questions. One free sample, because you look flammable."',
    choices: [
      { label: 'Take the sample', hint: 'Gain 2 random potions', action: 'potions' },
      { label: 'Trade a card away', hint: 'Remove a random card, gain 50 gold', action: 'tradeCard' },
      { label: 'Bow and leave', hint: 'Nothing happens', action: 'leave' },
    ] },
  { id: 'old-forge', title: 'The Old Forge', glyph: 'fist', hue: 30,
    body: 'An anvil the size of a cart, still warm. Someone left a hammer, a whetstone, and a note: "For whoever climbs next. Hit something you love."',
    choices: [
      { label: 'Forge your deck', hint: 'Upgrade 2 random cards', action: 'forge' },
      { label: 'Forge yourself', hint: 'Gain 6 max HP and heal 6', action: 'forgeSelf' },
      { label: 'Leave the note', hint: 'Gain 35 gold', action: 'gold' },
    ] },
];

export const STATUS_INFO = {
  burn: { name: 'Burn', glyph: 'flame', hue: 14, text: 'Takes damage at the start of its turn, then Burn decreases by 1.' },
  weak: { name: 'Weak', glyph: 'veil', hue: 240, text: 'Deals 25% less attack damage.' },
  vulnerable: { name: 'Vulnerable', glyph: 'crack', hue: 200, text: 'Takes 50% more attack damage.' },
  strength: { name: 'Strength', glyph: 'fist', hue: 20, text: 'Attacks deal that much more damage.' },
  thorns: { name: 'Thorns', glyph: 'thorn', hue: 130, text: 'Attackers take damage back.' },
  plating: { name: 'Plating', glyph: 'plate', hue: 36, text: 'Gains Block at the start of its turn.' },
};
