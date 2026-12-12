// render.js — paints every screen from G. Pure string building: main.js
// owns input through data-action attributes and re-renders on change.

import { G, deckSummary, scoreRun } from './state.js';
import {
  CARD_BY_ID, CARD_TYPES, POTION_BY_ID, RELIC_BY_ID, STATUS_INFO,
  cardCost, describeCard,
} from './data.js';
import { FLOOR_COUNT, NODE_INFO, reachableNodes } from './mapgen.js';
import { intentPreview } from './combat.js';
import { enemyArt, glyphSvg, playerArt } from './art.js';
import { seedLabel } from './rng.js';

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const classes = ['card', `rarity-${def.rarity}`];
  if (opts.big) classes.push('big');
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  const style = `--hue:${def.hue};${opts.tilt !== undefined ? `--tilt:${opts.tilt}deg;--lift:${opts.lift || 0}px;` : ''}`;
  const key = opts.keyLabel ? `<span class="card-key">${opts.keyLabel}</span>` : '';
  return `<div class="${classes.join(' ')}" style="${style}" ${opts.attrs || ''}>
    <div class="card-cost">${cardCost(inst)}</div>
    <div class="card-name">${esc(def.name)}${inst.up ? '+' : ''}</div>
    <div class="card-art">${glyphSvg(def.glyph)}</div>
    <div class="card-type">${CARD_TYPES[def.type]}</div>
    <div class="card-text">${esc(describeCard(inst))}</div>
    <div class="card-flavor">${esc(def.flavor)}</div>
    ${key}
  </div>`;
}

function relicRowHtml() {
  const run = G.run;
  if (!run || run.relics.length === 0) return '<div class="relic-row"></div>';
  const chips = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<div class="relic-chip" style="color:hsl(${relic.hue} 90% 76%)" data-tip="${esc(relic.name)} — ${esc(relic.text)}">${glyphSvg(relic.glyph)}</div>`;
  }).join('');
  return `<div class="relic-row">${chips}</div>`;
}

function potionRowHtml(inCombat) {
  const run = G.run;
  if (!run) return '';
  const chips = run.potions.map((id, slot) => {
    if (!id) return '<div class="potion-chip empty"></div>';
    const potion = POTION_BY_ID[id];
    const usable = inCombat || !potion.combat;
    return `<button class="potion-chip" style="color:hsl(${potion.hue} 90% 76%)"
      data-action="potion" data-slot="${slot}" ${usable ? '' : 'disabled'}
      data-tip="${esc(potion.name)} — ${esc(potion.text)}${usable ? ' (click to use)' : ''}">${glyphSvg(potion.glyph)}</button>`;
  }).join('');
  return `<div class="relic-row">${chips}</div>`;
}

export function renderTopbar() {
  const stats = document.getElementById('run-stats');
  const deckCount = document.getElementById('deck-count');
  const run = G.run;
  if (!run || G.screen === 'title') {
    stats.innerHTML = '<span class="stat" style="color:#c9a87e">A roguelike deckbuilder in one sitting</span>';
    deckCount.textContent = '0';
    return;
  }
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  stats.innerHTML = `
    <span class="stat stat-hp">${glyphSvg('heart')} ${run.hp}/${run.maxHp}</span>
    <span class="hp-bar"><span class="hp-fill" style="display:block;width:${hpPct}%"></span></span>
    <span class="stat stat-gold">${glyphSvg('coin')} ${run.gold}</span>
    <span class="stat stat-floor">${glyphSvg('kiln')} Floor ${Math.min(run.floor + 1, FLOOR_COUNT)}/${FLOOR_COUNT}</span>
    ${relicRowHtml()}
    ${potionRowHtml(G.screen === 'combat')}`;
  deckCount.textContent = String(run.deck.length);
}

function titleScreen() {
  const showcase = [
    { inst: { id: 'wildfire', up: false }, tilt: -6 },
    { inst: { id: 'heart-of-kiln', up: true }, tilt: 0 },
    { inst: { id: 'starfire-finale', up: false }, tilt: 6 },
  ].map(({ inst, tilt }) => cardHtml(inst, { tilt })).join('');
  return `<div class="title-wrap">
    <div>
      <div class="game-logo">CINDERBOUND</div>
      <div class="title-tag" style="text-align:center">Draft a deck. Read their intents. Climb the Ashen Spire — the Hollow Kiln is waiting.</div>
    </div>
    <div class="title-art">
      ${enemyArt('imp', 18)}
      ${playerArt()}
      ${enemyArt('golem', 30)}
    </div>
    <div class="title-cards">${showcase}</div>
    <div class="howto-strip">
      <span><b>Combat:</b> 3 Energy a turn, draw 5. Click a card, then a target — or press <kbd>1</kbd>–<kbd>5</kbd>.</span>
      <span><b>Intents</b> above enemies show their next move. Block the big ones, burn the rest.</span>
      <span><b>After each fight</b> draft 1 of 3 cards. Elites guard relics. The map ends at the boss.</span>
    </div>
    <div class="title-actions">
      <button class="big-btn" data-action="new-run">Begin the Climb</button>
      <button class="ghost-btn" data-action="help">How to Play</button>
    </div>
    <div class="seed-note">Every run is seeded and different — death is permanent, the deck you draft is yours.</div>
  </div>`;
}

function mapScreen() {
  const run = G.run;
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const traveled = new Set();
  for (let i = 0; i + 1 < run.visitedPath.length; i++) {
    traveled.add(`${run.visitedPath[i]}-${run.visitedPath[i + 1]}`);
  }
  const pos = (node) => ({
    x: node.x * 100,
    y: 95 - (node.row * 89) / (FLOOR_COUNT - 1),
  });
  let lines = '';
  for (const node of run.map.nodes) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(run.map.byId[nextId]);
      const cls = traveled.has(`${node.id}-${nextId}`) ? 'traveled'
        : node.id === run.currentNode || (run.currentNode === null && node.row === 0) ? '' : '';
      const open = reachable.has(nextId) && (node.id === run.currentNode || run.currentNode === null);
      lines += `<line class="${open ? 'open-road' : cls}" x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"/>`;
    }
  }
  const reachableList = reachableNodes(run);
  let nodes = '';
  for (const node of run.map.nodes) {
    const info = NODE_INFO[node.type];
    const p = pos(node);
    const isReachable = reachable.has(node.id);
    const keyIndex = reachableList.findIndex((n) => n.id === node.id);
    const classes = ['map-node'];
    if (node.type === 'boss') classes.push('boss-node');
    if (node.visited) classes.push('visited');
    if (node.id === run.currentNode) classes.push('current');
    if (isReachable) classes.push('reachable'); else if (!node.visited) classes.push('locked');
    nodes += `<button class="${classes.join(' ')}" style="--hue:${info.hue};left:${p.x}%;top:${p.y}%"
      ${isReachable ? `data-action="map-node" data-id="${node.id}"` : 'disabled'}
      title="${info.label} — floor ${node.row + 1}">${glyphSvg(info.glyph)}
      ${isReachable ? `<span class="node-key">${keyIndex + 1}</span>` : ''}</button>`;
  }
  let floorTags = '';
  for (let row = 0; row < FLOOR_COUNT; row += 2) {
    const y = 95 - (row * 89) / (FLOOR_COUNT - 1);
    floorTags += `<div class="floor-tag" style="top:${y}%">F${row + 1}</div>`;
  }
  const legend = Object.entries(NODE_INFO).map(([type, info]) =>
    `<div class="legend-item"><span class="legend-dot" style="--hue:${info.hue}">${glyphSvg(info.glyph)}</span>${info.label}</div>`).join('');
  const summary = deckSummary();
  return `<div class="map-wrap">
    <div class="map-main panel">
      <div class="map-board">
        <svg class="map-lines">${lines}</svg>
        ${floorTags}${nodes}
      </div>
    </div>
    <aside class="map-side">
      <div class="panel">
        <h2>The Ashen Spire</h2>
        <p>Choose a glowing room to climb. Every road ends at <b style="color:#ffb347">The Hollow Kiln</b> on floor ${FLOOR_COUNT}. Elites are dangerous — and guard relics.</p>
        <div class="legend">${legend}</div>
      </div>
      <div class="panel">
        <h2>Your Deck</h2>
        <p>${run.deck.length} cards — ${summary.attack} attacks, ${summary.skill} skills, ${summary.power} powers, ${summary.upgraded} upgraded.<br>
        ${run.relics.length} relic${run.relics.length === 1 ? '' : 's'} · ${run.stats.kills} foes felled · seed ${seedLabel(run.seed)}</p>
        <p style="margin-top:8px">Press <kbd>1</kbd>–<kbd>${reachableList.length}</kbd> to take a road, <kbd>D</kbd> to view your deck.</p>
      </div>
    </aside>
  </div>`;
}

function statusChips(status, isPlayer) {
  const order = isPlayer
    ? ['strength', 'plating', 'thorns', 'burn', 'weak', 'vulnerable']
    : ['burn', 'weak', 'vulnerable', 'strength'];
  return order.filter((key) => status[key] > 0).map((key) => {
    const info = STATUS_INFO[key];
    return `<span class="status-chip" style="--hue:${info.hue}" title="${esc(info.text)}">${glyphSvg(info.glyph)}${info.name} ${status[key]}</span>`;
  }).join('');
}

function intentHtml(enemy) {
  if (enemy.dead) return '<div class="intent" style="visibility:hidden">.</div>';
  const preview = intentPreview(enemy);
  const glyph = { attack: 'blade', block: 'shield', buff: 'spark', debuff: 'veil' }[preview.kind] || 'question';
  const extra = enemy.intent.kind === 'attackDebuff' ? '<small>+Weak</small>'
    : enemy.intent.kind === 'attackBurn' ? `<small>+Burn ${enemy.intent.burn}</small>` : '';
  return `<div class="intent intent-${preview.kind}" title="Next move: ${esc(enemy.intent.label)}">${glyphSvg(glyph)}${preview.text}${extra}</div>`;
}

function floatersHtml(where) {
  const now = Date.now();
  return G.combat.floaters
    .filter((f) => f.where === where && now - f.at < 1100)
    .map((f, i) => `<div class="floater ${f.cls}" style="top:${8 + i * 9}%">${esc(f.text)}</div>`)
    .join('');
}

function combatScreen() {
  const run = G.run;
  const c = G.combat;
  const selectedInst = c.selected !== null ? c.hand[c.selected] : null;
  const targeting = selectedInst && CARD_BY_ID[selectedInst.id].target === 'enemy';
  const banner = c.kind === 'boss' ? 'The Hollow Kiln'
    : c.kind === 'elite' ? 'Elite Battle' : `Floor ${c.row + 1} — Battle`;
  const logLines = c.log.slice(-5).map((line) => `<div>${esc(line)}</div>`).join('');

  const enemies = c.enemies.map((enemy, i) => {
    const sizeCls = enemy.tier === 'boss' ? 'boss' : c.enemies.length > 2 ? 'small' : '';
    const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
    const flashing = Date.now() - enemy.flash < 340 ? ' flash-hit' : '';
    return `<div class="combatant enemy ${sizeCls} ${enemy.dead ? 'dead' : ''} ${targeting && !enemy.dead ? 'targetable' : ''}"
        data-action="enemy" data-i="${i}">
      ${intentHtml(enemy)}
      <div class="${flashing.trim()}">${enemyArt(enemy.art, enemy.hue)}</div>
      ${floatersHtml(i)}
      <div class="nameplate">
        <div class="who">${esc(enemy.name)}</div>
        <div class="plate-bar">
          ${enemy.block > 0 ? `<span class="block-badge">${glyphSvg('shield')}${enemy.block}</span>` : ''}
          <span class="plate-hp"><span class="fill" style="display:block;width:${hpPct}%"></span><span>${enemy.hp}/${enemy.maxHp}</span></span>
        </div>
        <div class="status-row">${statusChips(enemy.status, false)}</div>
      </div>
    </div>`;
  }).join('');

  const playerHpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const playerFlash = Date.now() - c.playerFlash < 340 ? ' flash-hit' : '';
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const tilt = (i - mid) * 3.4;
    const lift = -18 + Math.abs(i - mid) * 7;
    return cardHtml(inst, {
      tilt,
      lift,
      selected: c.selected === i,
      unplayable: cardCost(inst) > c.energy || c.busy,
      keyLabel: i < 9 ? String(i + 1) : '',
      attrs: `data-action="card" data-i="${i}" role="button"`,
    });
  }).join('');

  return `<div class="combat-wrap">
    <div class="combat-top">
      <span class="combat-banner">${banner}</span>
      <span class="turn-label">TURN ${c.turn}</span>
      <span class="spacer"></span>
      ${relicRowHtml()}
      ${potionRowHtml(true)}
    </div>
    <div class="arena">
      <div class="arena-floor"></div>
      <div class="combat-log"><div class="log-title">BATTLE LOG</div>${logLines}</div>
      <div class="combatant">
        <div class="intent" style="visibility:hidden">.</div>
        <div class="${playerFlash.trim()}">${playerArt()}</div>
        ${floatersHtml('player')}
        <div class="nameplate">
          <div class="who">You, the Kiln-Witch</div>
          <div class="plate-bar">
            ${c.block > 0 ? `<span class="block-badge">${glyphSvg('shield')}${c.block}</span>` : ''}
            <span class="plate-hp"><span class="fill player" style="display:block;width:${playerHpPct}%"></span><span>${run.hp}/${run.maxHp}</span></span>
          </div>
          <div class="status-row">${statusChips(c.status, true)}</div>
        </div>
      </div>
      <div class="enemies">${enemies}</div>
      ${targeting ? `<div class="target-hint">Choose a target for ${esc(CARD_BY_ID[selectedInst.id].name)} — or press Esc</div>` : ''}
    </div>
    <div class="hand-row">
      <div class="pile">
        <div class="pile-stack">${glyphSvg('flame')}</div>
        <div class="pile-label">Draw</div>
        <div class="pile-count">${c.drawPile.length}</div>
      </div>
      <div class="energy-orb"><span class="energy-num">${c.energy}/${c.maxEnergy}</span><span class="energy-word">ENERGY</span></div>
      <div class="hand">${hand || '<div style="color:#a98d68;font-style:italic;padding-bottom:70px">Your hand is empty — end the turn.</div>'}</div>
      <div class="pile">
        <div class="pile-stack discard-stack">${glyphSvg('veil')}</div>
        <div class="pile-label">Discard</div>
        <div class="pile-count">${c.discard.length}</div>
      </div>
      <div class="end-turn-col">
        <button class="end-turn-btn" data-action="end-turn" ${c.busy || c.over ? 'disabled' : ''}>End Turn</button>
        <div class="end-turn-hint">Exhausted: ${c.exhaustPile.length} cards<br><kbd>E</kbd> or <kbd>Space</kbd></div>
      </div>
    </div>
  </div>`;
}

function rewardScreen() {
  const reward = G.reward;
  const run = G.run;
  const loot = [`<span class="loot-chip">${glyphSvg('coin')} +${reward.gold} gold</span>`];
  if (reward.potionId) {
    const potion = POTION_BY_ID[reward.potionId];
    loot.push(`<span class="loot-chip" style="color:hsl(${potion.hue} 90% 80%)">${glyphSvg(potion.glyph)} ${esc(potion.name)}</span>`);
  }
  if (reward.relicId) {
    const relic = RELIC_BY_ID[reward.relicId];
    loot.push(`<span class="loot-chip" style="color:hsl(${relic.hue} 90% 80%)">${glyphSvg(relic.glyph)} ${esc(relic.name)}</span>`);
  }
  const cards = reward.cards.map((inst, i) => `
    <div>
      <button class="draft-card" data-action="reward-card" data-i="${i}">${cardHtml(inst, { big: true })}</button>
      <div class="draft-key">PRESS ${i + 1}</div>
    </div>`).join('');
  return `<div class="center-wrap">
    <div>
      <div class="screen-title">${reward.kind === 'boss' ? 'THE KILN IS COLD' : reward.kind === 'elite' ? 'ELITE FELLED' : 'VICTORY'}</div>
      <div class="screen-sub">The stair opens. Take your spoils, then draft one card into your deck (${run.deck.length} cards).</div>
    </div>
    <div class="reward-loot">${loot.join('')}</div>
    <div class="draft-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
  </div>`;
}

function restScreen() {
  const run = G.run;
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="center-wrap">
    <div>
      <div class="screen-title">REST SITE</div>
      <div class="screen-sub">A banked hearth, a whetstone, and a moment where nothing is trying to kill you. HP ${run.hp}/${run.maxHp}.</div>
    </div>
    <div class="choice-row">
      <button class="choice-card panel" data-action="rest-heal">
        <span style="color:#ff9d8a">${glyphSvg('campfire')}</span>
        <h3>Rest</h3>
        <p>Sleep beside the coals.<br>Heal <b>${healAmt} HP</b> (30% of max).</p>
      </button>
      <button class="choice-card panel" data-action="rest-upgrade">
        <span style="color:#ffd76a">${glyphSvg('fist')}</span>
        <h3>Smith</h3>
        <p>Re-fire one card in the hearth.<br><b>Upgrade</b> a card in your deck.</p>
      </button>
    </div>
  </div>`;
}

function shopScreen() {
  const shop = G.shop;
  const run = G.run;
  const priceTag = (price, sold) => sold
    ? '<span class="price-tag">SOLD</span>'
    : `<span class="price-tag ${run.gold < price ? 'cant' : ''}">${glyphSvg('coin')} ${price}</span>`;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      <button class="draft-card" data-action="shop-card" data-i="${i}">${cardHtml(item.inst, {})}</button>
      ${priceTag(item.price, item.sold)}
    </div>`).join('');
  const relic = RELIC_BY_ID[shop.relic.id];
  const potion = POTION_BY_ID[shop.potion.id];
  return `<div class="center-wrap" style="justify-content:flex-start;padding-top:20px">
    <div>
      <div class="screen-title">THE SCARF MERCHANT</div>
      <div class="screen-sub">"Cards, relics, bottles. No refunds, no questions." &nbsp;·&nbsp; You carry <b style="color:#ffd76a">${run.gold} gold</b>.</div>
    </div>
    <div class="shop-grid">${cards}</div>
    <div class="choice-row">
      <button class="choice-card panel ${shop.relic.sold ? 'sold' : ''}" data-action="shop-relic" style="width:252px;padding:16px">
        <span style="color:hsl(${relic.hue} 90% 76%)">${glyphSvg(relic.glyph)}</span>
        <h3 style="font-size:19px">${esc(relic.name)}</h3>
        <p>${esc(relic.text)}</p>
        ${priceTag(shop.relic.price, shop.relic.sold)}
      </button>
      <button class="choice-card panel ${shop.potion.sold ? 'sold' : ''}" data-action="shop-potion" style="width:252px;padding:16px">
        <span style="color:hsl(${potion.hue} 90% 76%)">${glyphSvg(potion.glyph)}</span>
        <h3 style="font-size:19px">${esc(potion.name)}</h3>
        <p>${esc(potion.text)}</p>
        ${priceTag(shop.potion.price, shop.potion.sold)}
      </button>
      <button class="choice-card panel ${shop.removed ? 'sold' : ''}" data-action="shop-remove" style="width:252px;padding:16px">
        <span style="color:#c9a8ff">${glyphSvg('veil')}</span>
        <h3 style="font-size:19px">Card Removal</h3>
        <p>The merchant eats one card from your deck. A leaner deck draws its best cards more often.</p>
        ${priceTag(shop.removePrice, shop.removed)}
      </button>
    </div>
    <button class="big-btn" data-action="leave-room">Leave the Shop</button>
  </div>`;
}

function eventScreen() {
  const event = G.event;
  const def = event.def;
  if (event.result) {
    return `<div class="center-wrap">
      <div class="treasure-art" style="color:hsl(${def.hue} 90% 76%)">${glyphSvg(def.glyph)}</div>
      <div class="screen-title">${esc(def.title).toUpperCase()}</div>
      <p class="event-body">${esc(event.result)}</p>
      <button class="big-btn" data-action="leave-room">Climb On</button>
    </div>`;
  }
  const choices = def.choices.map((choice, i) => `
    <button class="event-choice" data-action="event-choice" data-i="${i}">
      <span>${esc(choice.label)}</span><small>${esc(choice.hint)}</small>
    </button>`).join('');
  return `<div class="center-wrap">
    <div class="treasure-art" style="color:hsl(${def.hue} 90% 76%)">${glyphSvg(def.glyph)}</div>
    <div class="screen-title">${esc(def.title).toUpperCase()}</div>
    <p class="event-body">${esc(def.body)}</p>
    <div class="event-choices">${choices}</div>
  </div>`;
}

function treasureScreen() {
  const reward = G.reward;
  if (!reward.opened) {
    return `<div class="center-wrap">
      <div class="treasure-art">${glyphSvg('chest')}</div>
      <div class="screen-title">A FIRED-CLAY CHEST</div>
      <div class="screen-sub">Sealed with wax, warm to the touch. Something inside is humming a tune.</div>
      <button class="big-btn" data-action="treasure-open">Break the Seal</button>
    </div>`;
  }
  const relic = reward.relicId ? RELIC_BY_ID[reward.relicId] : null;
  return `<div class="center-wrap">
    <div class="treasure-art">${glyphSvg('chest')}</div>
    <div class="screen-title">TREASURE</div>
    <div class="reward-loot">
      <span class="loot-chip">${glyphSvg('coin')} +${reward.gold} gold</span>
      ${relic ? `<span class="loot-chip" style="color:hsl(${relic.hue} 90% 80%)">${glyphSvg(relic.glyph)} ${esc(relic.name)}</span>` : ''}
    </div>
    ${relic ? `<p class="event-body">${esc(relic.text)}</p>` : ''}
    <button class="big-btn" data-action="leave-room">Climb On</button>
  </div>`;
}

function endScreen(won) {
  const run = G.run;
  const stats = [
    [won ? 'SUMMIT' : `FLOOR ${run.floor + 1}`, won ? 'The spire is yours' : 'Where you fell'],
    [run.stats.kills, 'Foes felled'],
    [run.deck.length, 'Cards drafted'],
    [run.relics.length, 'Relics held'],
    [run.stats.turns, 'Turns taken'],
    [scoreRun(won), 'Run score'],
  ].map(([num, lbl]) => `<div class="end-stat panel"><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`).join('');
  return `<div class="center-wrap">
    <div class="title-art">${won ? playerArt() : enemyArt('kiln', 14)}</div>
    <div>
      <div class="screen-title" style="font-size:46px">${won ? 'THE KILN GOES COLD' : 'THE SPIRE KEEPS YOU'}</div>
      <div class="screen-sub">${won
        ? 'You fire the last pot on the summit and sign it with ash. The spire, for once, applauds.'
        : 'Your deck scatters like sparks. Somewhere below, another kiln-witch starts climbing.'}</div>
    </div>
    <div class="end-stats">${stats}</div>
    <div class="title-actions">
      <button class="big-btn" data-action="new-run">Climb Again</button>
      <button class="ghost-btn" data-action="to-title">Title Screen</button>
    </div>
    <div class="seed-note">Seed ${seedLabel(run.seed)} · ${run.stats.damageDealt} damage dealt · ${run.stats.goldEarned} gold earned</div>
  </div>`;
}

function helpHtml() {
  return `<div class="overlay-head"><h2>How to Play Cinderbound</h2>
    <button class="ghost-btn" data-action="close-overlay">Close (Esc)</button></div>
  <div class="help-cols">
    <div>
      <h3>The climb</h3>
      <p>Fourteen floors of branching rooms end at <b>The Hollow Kiln</b>. Pick a glowing room on the map (click or <kbd>1</kbd>–<kbd>4</kbd>). Fights pay gold and a card draft; elites guard relics; rests heal or upgrade; shops sell cards, relics and removal.</p>
      <h3>Combat</h3>
      <p>Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b>. Click a card to play it — targeted cards then ask for an enemy. Keys <kbd>1</kbd>–<kbd>9</kbd> select cards, <kbd>E</kbd> or <kbd>Space</kbd> ends the turn, <kbd>Esc</kbd> cancels. Unplayed cards are discarded.</p>
      <h3>Intents</h3>
      <p>The badge above each enemy is its next move, damage already adjusted for Strength, Weak and your Vulnerable. Plan around it: that number is honest.</p>
    </div>
    <div>
      <h3>Statuses</h3>
      <p><b>Burn</b> damages at the start of the victim's turn, then fades by 1. <b>Weak</b> cuts attack damage by 25%. <b>Vulnerable</b> makes attacks hit 50% harder. <b>Strength</b> adds damage to every hit — multi-hit cards love it. <b>Block</b> absorbs damage and expires at the start of your turn. <b>Thorns</b> and <b>Plating</b> are powers that stay all fight.</p>
      <h3>Deckbuilding</h3>
      <p>After every fight, draft <b>1 of 3 cards</b> — or skip to keep the deck lean and draw your best cards more often. Upgrade cards at rest sites; remove weak starters at shops. Powers and Exhaust cards leave combat once played.</p>
      <h3>Keys</h3>
      <p><kbd>D</kbd> deck view · <kbd>H</kbd> help · <kbd>M</kbd> mute · potions are clickable in the top bar and combat header.</p>
    </div>
  </div>`;
}

function deckOverlayHtml(mode) {
  const run = G.run;
  const title = mode === 'upgrade' ? 'Choose a Card to Upgrade'
    : mode === 'remove' ? 'Choose a Card to Remove'
    : `Your Deck — ${run.deck.length} cards`;
  const sorted = run.deck
    .map((inst, index) => ({ inst, index }))
    .sort((a, b) => CARD_BY_ID[a.inst.id].name.localeCompare(CARD_BY_ID[b.inst.id].name));
  const cards = sorted.map(({ inst, index }) => {
    if (mode === 'upgrade' && !inst.up) {
      return `<button class="draft-card" data-action="upgrade-pick" data-i="${index}">${cardHtml({ id: inst.id, up: true }, {})}</button>`;
    }
    if (mode === 'remove') {
      return `<button class="draft-card" data-action="remove-pick" data-i="${index}">${cardHtml(inst, {})}</button>`;
    }
    return cardHtml(inst, {});
  }).join('');
  return `<div class="overlay-head"><h2>${title}</h2>
    ${mode === 'deck' ? '<button class="ghost-btn" data-action="close-overlay">Close (Esc)</button>' : ''}
    </div>
    <div class="deck-grid">${cards}</div>`;
}

export function render() {
  renderTopbar();
  const screen = document.getElementById('screen');
  const builders = {
    title: titleScreen,
    map: mapScreen,
    combat: combatScreen,
    reward: rewardScreen,
    rest: restScreen,
    shop: shopScreen,
    event: eventScreen,
    treasure: treasureScreen,
    victory: () => endScreen(true),
    defeat: () => endScreen(false),
  };
  screen.innerHTML = (builders[G.screen] || titleScreen)();
  const overlay = document.getElementById('overlay');
  if (G.overlay) {
    overlay.classList.remove('hidden');
    const body = G.overlay === 'help' ? helpHtml() : deckOverlayHtml(G.overlay);
    overlay.innerHTML = `<div class="overlay-panel panel">${body}</div>`;
  } else {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }
}
