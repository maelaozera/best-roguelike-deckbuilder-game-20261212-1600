// combat.js — turn-based card combat: energy, hands, intents, statuses.
// The engine mutates G.combat and calls hooks.onChange() so the renderer
// can repaint; hooks.onEnd(result) fires once when a fight resolves.

import { G, hasRelic, healPlayer } from './state.js';
import { CARD_BY_ID, ENCOUNTERS, ENEMY_BY_ID, cardCost, cardParams } from './data.js';
import { encounterBand } from './mapgen.js';
import { sfx } from './audio.js';

export const hooks = { onChange: () => {}, onEnd: () => {} };

let floaterId = 0;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function log(text) {
  const c = G.combat;
  c.log.push(text);
  if (c.log.length > 40) c.log.shift();
}

export function floatText(where, text, cls = 'dmg') {
  G.combat.floaters.push({ id: floaterId++, where, text, cls, at: Date.now() });
  if (G.combat.floaters.length > 24) G.combat.floaters.shift();
}

export function makeEnemy(id, rng) {
  const def = ENEMY_BY_ID[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  const enemy = {
    defId: id,
    name: def.name,
    art: def.art,
    hue: def.hue,
    tier: def.tier,
    hp,
    maxHp: hp,
    block: 0,
    status: { burn: 0, weak: 0, vulnerable: 0, strength: 0 },
    intent: null,
    history: [],
    dead: false,
    enraged: false,
    flash: 0,
  };
  enemy.intent = chooseIntent(enemy, rng);
  return enemy;
}

export function chooseIntent(enemy, rng) {
  const def = ENEMY_BY_ID[enemy.defId];
  let move = rng.weighted(def.moves.map((m) => [m, m.weight]));
  // Never the same move three turns running: intents should make you plan.
  const lastTwo = enemy.history.slice(-2);
  if (lastTwo.length === 2 && lastTwo.every((label) => label === move.label)) {
    const others = def.moves.filter((m) => m.label !== move.label);
    if (others.length > 0) move = rng.weighted(others.map((m) => [m, m.weight]));
  }
  enemy.history.push(move.label);
  return move;
}

// What an intent will actually do right now, after Strength, Weak and
// the player's Vulnerable. This is the number printed over the enemy.
export function intentPreview(enemy) {
  const move = enemy.intent;
  const c = G.combat;
  if (!move) return { kind: 'none', text: '' };
  if (move.kind === 'attack' || move.kind === 'multi' || move.kind === 'attackDebuff' || move.kind === 'attackBurn') {
    let dmg = move.dmg + enemy.status.strength;
    if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (c && c.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
    const hits = move.hits || 1;
    return { kind: 'attack', dmg, hits, text: hits > 1 ? `${dmg} x ${hits}` : `${dmg}` };
  }
  if (move.kind === 'block') return { kind: 'block', text: `${move.block}` };
  if (move.kind === 'buff') return { kind: 'buff', text: move.str ? `+${move.str} Str` : 'Buff' };
  return { kind: 'debuff', text: 'Debuff' };
}

export function startCombat(kind, row) {
  const run = G.run;
  const rng = run.rng;
  let ids;
  if (kind === 'boss') ids = rng.pick(ENCOUNTERS.boss);
  else if (kind === 'elite') ids = rng.pick(ENCOUNTERS.elite);
  else ids = rng.pick(ENCOUNTERS[encounterBand(row)]);
  G.combat = {
    kind,
    row,
    enemies: ids.map((id) => makeEnemy(id, rng)),
    drawPile: rng.shuffle(run.deck.map((inst) => ({ ...inst }))),
    hand: [],
    discard: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    block: 0,
    status: { strength: 0, weak: 0, vulnerable: 0, thorns: 0, plating: 0, burn: 0 },
    turn: 0,
    selected: null,
    log: [],
    floaters: [],
    busy: false,
    over: null,
    playerFlash: 0,
  };
  if (hasRelic('iron-mitts')) G.combat.status.strength += 1;
  if (hasRelic('thorn-crown')) G.combat.status.thorns += 2;
  const names = G.combat.enemies.map((e) => e.name).join(' and ');
  log(kind === 'boss' ? 'The Hollow Kiln opens its door.' : `${names} block${G.combat.enemies.length > 1 ? '' : 's'} the stair.`);
  beginPlayerTurn(true);
  return G.combat;
}

export function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = G.run.rng.shuffle(c.discard);
      c.discard = [];
      log('Discard shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
    sfx.drawCard();
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  const run = G.run;
  c.turn += 1;
  run.stats.turns += 1;
  c.block = 0;
  if (c.status.plating > 0) c.block += c.status.plating;
  if (first && hasRelic('clay-idol')) c.block += 8;
  c.energy = c.maxEnergy;
  if (first && hasRelic('brass-bell')) c.energy += 1;
  if (c.turn % 3 === 0 && hasRelic('hourglass')) c.energy += 1;
  if (c.status.burn > 0) {
    const burn = c.status.burn;
    c.status.burn -= 1;
    damagePlayer(burn, 'burn');
    log(`Burn sears you for ${burn}.`);
    if (c.over) return;
  }
  drawCards(first && hasRelic('glass-lens') ? 7 : 5);
  c.selected = null;
  hooks.onChange();
}

export function damageEnemy(enemy, amount, source = 'attack') {
  const c = G.combat;
  if (enemy.dead || amount <= 0) return 0;
  let dmg = amount;
  if (source === 'attack' && enemy.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  G.run.stats.damageDealt += dealt;
  const index = c.enemies.indexOf(enemy);
  if (blocked > 0 && dealt === 0) floatText(index, 'Blocked', 'block');
  else floatText(index, `-${dealt}`, source === 'burn' ? 'burn' : 'dmg');
  if (enemy.defId === 'hollow-kiln' && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.status.strength += 3;
    log('The Hollow Kiln cracks open — its fire doubles!');
    floatText(index, 'ENRAGED', 'buff');
    sfx.heavyHit();
  }
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    G.run.stats.kills += 1;
    log(`${enemy.name} crumbles to ash.`);
    sfx.enemyDown();
  }
  return dealt;
}

export function damagePlayer(amount, source = 'attack') {
  const c = G.combat;
  const run = G.run;
  if (amount <= 0 || c.over) return 0;
  let dmg = amount;
  if (source === 'attack' && c.status.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  c.playerFlash = Date.now();
  if (blocked > 0 && dealt === 0) floatText('player', 'Blocked', 'block');
  else if (dealt > 0) floatText('player', `-${dealt}`, source === 'burn' ? 'burn' : 'hurt');
  if (run.hp <= 0) {
    if (hasRelic('phoenix-feather') && !run.featherUsed) {
      run.featherUsed = true;
      run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
      log('The Phoenix Feather burns — you rise from your own ash!');
      floatText('player', 'REBORN', 'heal');
      sfx.heal();
    } else {
      run.hp = 0;
      c.over = 'lost';
      log('The spire keeps another climber.');
    }
  }
  return dealt;
}

function applyBurn(enemy, stacks) {
  const total = stacks + (hasRelic('soot-charm') ? 1 : 0);
  enemy.status.burn += total;
  floatText(G.combat.enemies.indexOf(enemy), `Burn ${total}`, 'burn');
  sfx.burn();
}

export function canPlay(handIndex) {
  const c = G.combat;
  if (!c || c.busy || c.over) return false;
  const inst = c.hand[handIndex];
  return inst && cardCost(inst) <= c.energy;
}

export function playCard(handIndex, targetIndex = null) {
  const c = G.combat;
  const run = G.run;
  if (!canPlay(handIndex)) {
    sfx.denied();
    return false;
  }
  const inst = c.hand[handIndex];
  const def = CARD_BY_ID[inst.id];
  const p = cardParams(inst);
  const living = c.enemies.filter((e) => !e.dead);
  let target = null;
  if (def.target === 'enemy') {
    target = targetIndex !== null && !c.enemies[targetIndex].dead
      ? c.enemies[targetIndex]
      : living[0];
    if (!target) return false;
  }
  c.energy -= cardCost(inst);
  c.hand.splice(handIndex, 1);
  c.selected = null;
  sfx.playCard();
  log(`You play ${def.name}${inst.up ? '+' : ''}.`);

  if (p.dmg) {
    let base = p.dmg + c.status.strength;
    if (c.status.weak > 0) base = Math.floor(base * 0.75);
    const hits = p.hits || 1;
    const targets = p.all ? living : [target];
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) damageEnemy(enemy, base);
    }
    if (base >= 14) sfx.heavyHit(); else sfx.hit();
  }
  if (p.burn && target) applyBurn(target, p.burn);
  if (p.burnAll) for (const enemy of living) applyBurn(enemy, p.burnAll);
  if (p.weak && target) { target.status.weak += p.weak; floatText(c.enemies.indexOf(target), `Weak ${p.weak}`, 'debuff'); }
  if (p.weakAll) for (const enemy of living) enemy.status.weak += p.weakAll;
  if (p.vuln && target) { target.status.vulnerable += p.vuln; floatText(c.enemies.indexOf(target), `Vuln ${p.vuln}`, 'debuff'); }
  if (p.vulnAll) for (const enemy of living) enemy.status.vulnerable += p.vulnAll;
  if (p.block) { c.block += p.block; floatText('player', `+${p.block} Block`, 'block'); sfx.block(); }
  if (p.str) { c.status.strength += p.str; floatText('player', `+${p.str} Strength`, 'buff'); }
  if (p.plating) { c.status.plating += p.plating; floatText('player', `Plating ${p.plating}`, 'buff'); sfx.power(); }
  if (p.thorns) { c.status.thorns += p.thorns; floatText('player', `Thorns ${p.thorns}`, 'buff'); sfx.power(); }
  if (p.energy) { c.energy += p.energy; floatText('player', `+${p.energy} Energy`, 'energy'); }
  if (p.heal) { const healed = healPlayer(p.heal); floatText('player', `+${healed} HP`, 'heal'); sfx.heal(); }
  if (p.hpLoss) damagePlayer(p.hpLoss, 'self');
  if (p.draw) drawCards(p.draw);

  if (def.type === 'power' || p.exhaust) c.exhaustPile.push(inst);
  else c.discard.push(inst);

  hooks.onChange();
  checkVictory();
  return true;
}

export function usePotion(slot) {
  const c = G.combat;
  const run = G.run;
  const id = run.potions[slot];
  if (!id || c.busy || c.over) return false;
  run.potions[slot] = null;
  if (id === 'fire-flask') {
    for (const enemy of c.enemies.filter((e) => !e.dead)) damageEnemy(enemy, 14, 'potion');
    log('The Fire Flask shatters across the room.');
    sfx.heavyHit();
  } else if (id === 'stone-draught') {
    c.block += 14;
    floatText('player', '+14 Block', 'block');
    sfx.block();
  } else if (id === 'surge-tonic') {
    c.energy += 2;
    floatText('player', '+2 Energy', 'energy');
    sfx.power();
  } else if (id === 'swift-brew') {
    drawCards(3);
    sfx.drawCard();
  } else if (id === 'mending-salve') {
    const healed = healPlayer(16);
    floatText('player', `+${healed} HP`, 'heal');
    sfx.heal();
  }
  hooks.onChange();
  checkVictory();
  return true;
}

function checkVictory() {
  const c = G.combat;
  if (c.over) {
    if (c.over === 'lost') hooks.onEnd('lost');
    return true;
  }
  if (c.enemies.every((e) => e.dead)) {
    c.over = 'won';
    if (hasRelic('warm-blanket')) healPlayer(6);
    log('The stair is yours. For now.');
    sfx.victory();
    hooks.onChange();
    setTimeout(() => hooks.onEnd('won'), 650);
    return true;
  }
  return false;
}

function enemyAct(enemy) {
  const c = G.combat;
  const move = enemy.intent;
  log(`${enemy.name} uses ${move.label}.`);
  if (move.kind === 'attack' || move.kind === 'multi' || move.kind === 'attackDebuff' || move.kind === 'attackBurn') {
    let dmg = move.dmg + enemy.status.strength;
    if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      const before = G.run.hp;
      damagePlayer(dmg);
      if (c.status.thorns > 0 && !enemy.dead) damageEnemy(enemy, c.status.thorns, 'thorns');
      if (G.run.hp < before) sfx.hurt(); else sfx.block();
      if (c.over) return;
    }
  }
  if (move.block) {
    enemy.block += move.block;
    floatText(c.enemies.indexOf(enemy), `+${move.block} Block`, 'block');
  }
  if (move.str) {
    enemy.status.strength += move.str;
    floatText(c.enemies.indexOf(enemy), `+${move.str} Strength`, 'buff');
  }
  if (move.weak) { c.status.weak += move.weak; floatText('player', `Weak ${move.weak}`, 'debuff'); }
  if (move.vuln) { c.status.vulnerable += move.vuln; floatText('player', `Vuln ${move.vuln}`, 'debuff'); }
  if (move.burn) { c.status.burn += move.burn; floatText('player', `Burn ${move.burn}`, 'burn'); sfx.burn(); }
}

export async function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selected = null;
  // Unplayed cards are discarded; debuffs on the player tick down.
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.status.weak > 0) c.status.weak -= 1;
  if (c.status.vulnerable > 0) c.status.vulnerable -= 1;
  hooks.onChange();
  await sleep(320);

  // Enemy phase: block expires, Burn bites, then each enemy acts on the
  // intent it showed you.
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    enemy.block = 0;
    if (enemy.status.burn > 0) {
      const burn = enemy.status.burn;
      enemy.status.burn -= 1;
      damageEnemy(enemy, burn, 'burn');
      log(`Burn consumes ${enemy.name} for ${burn}.`);
      hooks.onChange();
      await sleep(360);
      if (checkVictory()) { c.busy = false; return; }
    }
  }
  for (const enemy of c.enemies) {
    if (enemy.dead || c.over) continue;
    enemyAct(enemy);
    hooks.onChange();
    await sleep(460);
    if (c.over) {
      c.busy = false;
      hooks.onEnd('lost');
      return;
    }
    if (checkVictory()) { c.busy = false; return; }
  }
  for (const enemy of c.enemies) {
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.status.vulnerable > 0) enemy.status.vulnerable -= 1;
    if (!enemy.dead) enemy.intent = chooseIntent(enemy, G.run.rng);
  }
  c.busy = false;
  beginPlayerTurn(false);
}
