// main.js — game flow and input: screens, rooms, rewards, shops, events,
// keyboard shortcuts, and the deterministic ?shot= states used for
// screenshots (real game states, rendered by the normal renderer).

import { G, newRun, hasRelic, healPlayer, gainGold, addRelic, addPotion, addCard,
  draftCards, randomRelic, randomPotion, upgradeRandomCards, removeRandomCard } from './state.js';
import { CARD_BY_ID, EVENTS, POTION_BY_ID, RELIC_BY_ID } from './data.js';
import { reachableNodes } from './mapgen.js';
import { hooks, startCombat, playCard, endTurn, usePotion, makeEnemy, floatText } from './combat.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

let toastTimer = null;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function go(screen) {
  G.screen = screen;
  render();
}

hooks.onChange = () => {
  render();
  // Repaint once floaters have floated away so they never linger.
  setTimeout(() => { if (G.screen === 'combat') render(); }, 1150);
};

hooks.onEnd = (result) => {
  if (result === 'lost') {
    go('defeat');
    sfx.defeat();
    return;
  }
  const run = G.run;
  const kind = G.combat.kind;
  const rng = run.rng;
  let gold = kind === 'boss' ? 90 : kind === 'elite' ? rng.int(34, 52) : rng.int(14, 28);
  if (hasRelic('coin-purse')) gold = Math.round(gold * 1.4);
  gainGold(gold);
  let potionId = null;
  if (rng.chance(0.38)) {
    potionId = randomPotion(rng);
    if (!addPotion(potionId)) potionId = null;
  }
  let relicId = null;
  if (kind === 'elite' || kind === 'boss') {
    relicId = randomRelic(rng);
    if (relicId) addRelic(relicId);
  }
  G.reward = {
    kind,
    gold,
    potionId,
    relicId,
    cards: draftCards(rng, kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite' : 'normal'),
  };
  go('reward');
};

function enterNode(node) {
  const run = G.run;
  node.visited = true;
  run.currentNode = node.id;
  run.visitedPath.push(node.id);
  run.floor = node.row;
  run.stats.rooms += 1;
  sfx.mapStep();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type, node.row);
    go('combat');
  } else if (node.type === 'rest') {
    go('rest');
  } else if (node.type === 'shop') {
    G.shop = makeShop();
    go('shop');
  } else if (node.type === 'event') {
    G.event = { def: run.rng.pick(EVENTS), result: null };
    go('event');
  } else if (node.type === 'treasure') {
    G.reward = { kind: 'treasure', opened: false, gold: 0, relicId: null, cards: [] };
    go('treasure');
  }
}

function makeShop() {
  const rng = G.run.rng;
  const discount = hasRelic('kiln-key') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const rarityPrice = { common: () => rng.int(44, 62), uncommon: () => rng.int(72, 96), rare: () => rng.int(138, 178) };
  const drafted = [
    ...draftCards(rng, 'normal').slice(0, 2),
    ...draftCards(rng, 'elite').slice(0, 2),
    ...draftCards(rng, 'boss').slice(0, 1),
  ];
  const seen = new Set();
  const cards = [];
  for (const inst of drafted) {
    if (seen.has(inst.id)) continue;
    seen.add(inst.id);
    cards.push({ inst, price: price(rarityPrice[CARD_BY_ID[inst.id].rarity]()), sold: false });
  }
  return {
    cards,
    relic: { id: randomRelic(rng) || 'ember-heart', price: price(rng.int(148, 192)), sold: false },
    potion: { id: randomPotion(rng), price: price(48), sold: false },
    removePrice: price(75),
    removed: false,
  };
}

function resolveEvent(choice) {
  const run = G.run;
  const rng = run.rng;
  let result = 'You climb on, and the spire pretends nothing happened.';
  if (choice.action === 'buyRelic') {
    if (run.gold >= 40) {
      run.gold -= 40;
      const id = randomRelic(rng);
      if (id) { addRelic(id); result = `The kiln door swings open on a ${RELIC_BY_ID[id].name}. "Pleasure doing business," it hums.`; }
    } else result = 'The kiln peers at your purse and sighs a small, disappointed flame.';
  } else if (choice.action === 'bloodUpgrade') {
    run.hp = Math.max(1, run.hp - 8);
    const names = upgradeRandomCards(rng, 1);
    result = names.length ? `It fires your ${names[0]} until it sings. The cut on your palm closes into a neat scar.` : 'It takes the blood and returns only warmth.';
  } else if (choice.action === 'heal') {
    const healed = healPlayer(18);
    result = `The warm bloom opens against your chest. You heal ${healed} HP and smell faintly of rain.`;
    sfx.heal();
  } else if (choice.action === 'rareCard') {
    const [card] = draftCards(rng, 'boss');
    addCard(card.id);
    result = `The humming bloom unfolds into ${CARD_BY_ID[card.id].name}, still warm from whatever garden grows such things.`;
  } else if (choice.action === 'goldBlood') {
    gainGold(60);
    run.hp = Math.max(1, run.hp - 6);
    result = 'The watching bloom bites, politely, and drops 60 gold at your feet. Fair is fair.';
    sfx.coin();
  } else if (choice.action === 'potions') {
    const got = [randomPotion(rng), randomPotion(rng)].filter((id) => addPotion(id));
    result = got.length ? `Two bottles change hands: ${got.map((id) => POTION_BY_ID[id].name).join(' and ')}.` : 'Your potion belt is full. The merchant shrugs with all of its scarves.';
  } else if (choice.action === 'tradeCard') {
    const removed = removeRandomCard(rng);
    if (removed) { gainGold(50); result = `It eats your ${removed} in one gulp and counts out 50 gold, coin by coin.`; }
  } else if (choice.action === 'forge') {
    const names = upgradeRandomCards(rng, 2);
    result = names.length ? `Hammer, whetstone, patience: ${names.join(' and ')} come back sharper.` : 'Your whole deck already gleams. The anvil approves.';
  } else if (choice.action === 'forgeSelf') {
    run.maxHp += 6;
    healPlayer(6);
    result = 'You temper yourself like good steel. Max HP +6.';
  } else if (choice.action === 'gold') {
    gainGold(35);
    result = 'Under the note: 35 gold, left by a climber who understood the assignment.';
    sfx.coin();
  }
  G.event.result = result;
  render();
}

function afterReward() {
  if (G.reward && G.reward.kind === 'boss') {
    G.reward = null;
    go('victory');
    sfx.victory();
  } else {
    G.reward = null;
    go('map');
  }
}

function handleAction(action, el) {
  const run = G.run;
  if (action === 'new-run') {
    newRun();
    sfx.click();
    go('map');
    toast('Choose a glowing room to begin the climb.');
  } else if (action === 'to-title') {
    G.run = null;
    go('title');
  } else if (action === 'help') {
    G.overlay = 'help';
    render();
  } else if (action === 'close-overlay') {
    G.overlay = null;
    render();
  } else if (action === 'map-node') {
    const node = run.map.byId[Number(el.dataset.id)];
    if (node && reachableNodes(run).some((n) => n.id === node.id)) enterNode(node);
  } else if (action === 'card') {
    const index = Number(el.dataset.i);
    const c = G.combat;
    const inst = c.hand[index];
    if (!inst || c.busy) return;
    if (CARD_BY_ID[inst.id].target === 'enemy') {
      c.selected = c.selected === index ? null : index;
      sfx.click();
      render();
    } else {
      playCard(index);
    }
  } else if (action === 'enemy') {
    const c = G.combat;
    if (c && c.selected !== null) playCard(c.selected, Number(el.dataset.i));
  } else if (action === 'end-turn') {
    endTurn();
  } else if (action === 'potion') {
    const slot = Number(el.dataset.slot);
    if (G.screen === 'combat') {
      usePotion(slot);
    } else if (run.potions[slot] === 'mending-salve') {
      run.potions[slot] = null;
      toast(`Mending Salve: healed ${healPlayer(16)} HP.`);
      sfx.heal();
      render();
    }
  } else if (action === 'reward-card') {
    const inst = G.reward.cards[Number(el.dataset.i)];
    addCard(inst.id, inst.up);
    toast(`${CARD_BY_ID[inst.id].name} added to your deck.`);
    sfx.coin();
    afterReward();
  } else if (action === 'reward-skip') {
    afterReward();
  } else if (action === 'rest-heal') {
    const healed = healPlayer(Math.floor(run.maxHp * 0.3));
    toast(`You rest by the coals and heal ${healed} HP.`);
    sfx.heal();
    go('map');
  } else if (action === 'rest-upgrade') {
    G.overlay = 'upgrade';
    render();
  } else if (action === 'upgrade-pick') {
    const inst = run.deck[Number(el.dataset.i)];
    inst.up = true;
    G.overlay = null;
    toast(`${CARD_BY_ID[inst.id].name}+ — re-fired and ready.`);
    sfx.power();
    go('map');
  } else if (action === 'remove-pick') {
    const [removed] = run.deck.splice(Number(el.dataset.i), 1);
    G.overlay = null;
    G.shop.removed = true;
    toast(`${CARD_BY_ID[removed.id].name} eaten. Your deck is leaner.`);
    render();
  } else if (action === 'shop-card') {
    const item = G.shop.cards[Number(el.dataset.i)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      addCard(item.inst.id);
      toast(`${CARD_BY_ID[item.inst.id].name} added to your deck.`);
      sfx.coin();
      render();
    } else sfx.denied();
  } else if (action === 'shop-relic') {
    const item = G.shop.relic;
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      addRelic(item.id);
      toast(`${RELIC_BY_ID[item.id].name} is yours.`);
      sfx.power();
      render();
    } else sfx.denied();
  } else if (action === 'shop-potion') {
    const item = G.shop.potion;
    if (!item.sold && run.gold >= item.price && addPotion(item.id)) {
      run.gold -= item.price;
      item.sold = true;
      toast(`${POTION_BY_ID[item.id].name} added to your belt.`);
      sfx.coin();
      render();
    } else sfx.denied();
  } else if (action === 'shop-remove') {
    if (!G.shop.removed && run.gold >= G.shop.removePrice) {
      run.gold -= G.shop.removePrice;
      G.overlay = 'remove';
      render();
    } else sfx.denied();
  } else if (action === 'event-choice') {
    resolveEvent(G.event.def.choices[Number(el.dataset.i)]);
  } else if (action === 'treasure-open') {
    const rng = run.rng;
    const gold = rng.int(55, 85);
    gainGold(gold);
    const relicId = randomRelic(rng);
    if (relicId) addRelic(relicId);
    G.reward = { kind: 'treasure', opened: true, gold, relicId, cards: [] };
    sfx.coin();
    render();
  } else if (action === 'leave-room') {
    G.shop = null;
    G.event = null;
    G.reward = null;
    go('map');
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && !el.disabled) handleAction(el.dataset.action, el);
});

document.getElementById('btn-deck').addEventListener('click', () => {
  if (G.run && G.screen !== 'title') {
    G.overlay = G.overlay === 'deck' ? null : 'deck';
    render();
  }
});
document.getElementById('btn-help').addEventListener('click', () => {
  G.overlay = G.overlay === 'help' ? null : 'help';
  render();
});
const muteBtn = document.getElementById('btn-mute');
function toggleMute() {
  setMuted(!isMuted());
  muteBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
}
muteBtn.addEventListener('click', toggleMute);

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (key === 'escape') {
    if (G.overlay && G.overlay !== 'upgrade' && G.overlay !== 'remove') {
      G.overlay = null;
      render();
    } else if (G.screen === 'combat' && G.combat.selected !== null) {
      G.combat.selected = null;
      render();
    }
    return;
  }
  if (G.overlay) return;
  if (key === 'd' && G.run && G.screen !== 'title') { G.overlay = 'deck'; render(); return; }
  if (key === 'h') { G.overlay = 'help'; render(); return; }
  const num = Number(key);
  if (G.screen === 'map' && num >= 1 && num <= 9) {
    const options = reachableNodes(G.run);
    if (options[num - 1]) enterNode(options[num - 1]);
  } else if (G.screen === 'reward' && num >= 1 && num <= 3) {
    const inst = G.reward.cards[num - 1];
    if (inst) { addCard(inst.id, inst.up); afterReward(); }
  } else if (G.screen === 'combat') {
    const c = G.combat;
    if ((key === 'e' || key === ' ') && !c.busy) {
      event.preventDefault();
      endTurn();
    } else if (key === 'enter' && c.selected !== null) {
      const first = c.enemies.findIndex((e) => !e.dead);
      if (first >= 0) playCard(c.selected, first);
    } else if (num >= 1 && num <= 9 && c.hand[num - 1] && !c.busy) {
      const index = num - 1;
      const inst = c.hand[index];
      if (CARD_BY_ID[inst.id].target === 'enemy') {
        if (c.selected === index) {
          const first = c.enemies.findIndex((e) => !e.dead);
          if (first >= 0) playCard(index, first);
        } else {
          c.selected = index;
          sfx.click();
          render();
        }
      } else {
        playCard(index);
      }
    }
  } else if (G.screen === 'title' && (key === 'enter' || key === ' ')) {
    newRun();
    go('map');
  }
});

// Drifting embers behind every screen.
function seedEmbers() {
  const field = document.getElementById('ember-field');
  let html = '';
  for (let i = 0; i < 30; i++) {
    const size = 3 + Math.random() * 6;
    const left = Math.random() * 100;
    const dur = 7 + Math.random() * 9;
    const delay = -Math.random() * 14;
    html += `<span class="ember" style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
  }
  field.innerHTML = html;
}

// ---- deterministic screenshot states -------------------------------------
// ?shot=title|map|combat|reward|boss&seed=N builds a rich mid-run state
// through the same code paths as play, then renders it normally.
function enrichRunForShot() {
  const run = G.run;
  run.maxHp = 82;
  run.hp = 58;
  run.gold = 173;
  for (const id of ['cinder-slash', 'wildfire', 'glass-armor', 'molten-core', 'crackle', 'twin-sparks']) {
    run.deck.push({ id, up: id === 'cinder-slash' });
  }
  run.relics = ['ember-heart', 'brass-bell', 'soot-charm'];
  run.potions = ['fire-flask', 'surge-tonic', null];
  run.stats.kills = 11;
  run.stats.cardsTaken = 6;
}

function shotMap() {
  const run = G.run;
  for (let step = 0; step < 6; step++) {
    const options = reachableNodes(run);
    const node = options[Math.floor(options.length / 2)];
    node.visited = true;
    run.currentNode = node.id;
    run.visitedPath.push(node.id);
    run.floor = node.row;
  }
  go('map');
}

function shotCombat(boss) {
  const run = G.run;
  run.floor = boss ? 13 : 7;
  startCombat(boss ? 'boss' : 'battle', run.floor);
  const c = G.combat;
  if (!boss) {
    c.enemies = [makeEnemy('glass-wraith', run.rng), makeEnemy('kiln-golem', run.rng)];
    c.enemies[0].hp = 24;
    c.enemies[0].status.burn = 5;
    c.enemies[0].status.vulnerable = 2;
    c.enemies[1].hp = 47;
    c.enemies[1].block = 8;
    c.enemies[1].status.weak = 1;
    c.enemies[1].status.strength = 2;
  } else {
    c.enemies[0].hp = 121;
    c.enemies[0].status.burn = 7;
    c.enemies[0].status.vulnerable = 1;
  }
  c.turn = 3;
  c.energy = 3;
  c.block = 9;
  c.status.strength = 2;
  c.status.plating = 3;
  c.hand = [
    { id: 'starfire-finale', up: true },
    { id: 'wildfire', up: false },
    { id: 'glass-armor', up: false },
    { id: 'ember-dart', up: false },
    { id: 'crackle', up: false },
  ];
  c.drawPile = run.deck.slice(0, 9).map((inst) => ({ ...inst }));
  c.discard = run.deck.slice(9, 15).map((inst) => ({ ...inst }));
  c.exhaustPile = [{ id: 'fanning', up: false }];
  c.log = [
    'Glass Wraith uses Mirror Cuts.',
    'You play Molten Core. Strength +2.',
    'Burn consumes Glass Wraith for 6.',
    'Kiln Golem uses Overheat. Strength +2.',
  ];
  floatText(0, '-14', 'dmg');
  floatText('player', '+9 Block', 'block');
  go('combat');
}

function init() {
  seedEmbers();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = params.has('seed') ? Number(params.get('seed')) : 20261213;
  if (shot && shot !== 'title') {
    newRun(seed);
    enrichRunForShot();
    if (shot === 'map') shotMap();
    else if (shot === 'combat') shotCombat(false);
    else if (shot === 'boss') shotCombat(true);
    else if (shot === 'reward') {
      G.reward = {
        kind: 'elite',
        gold: 84,
        potionId: 'fire-flask',
        relicId: 'glass-lens',
        cards: [
          { id: 'meteor-clay', up: false },
          { id: 'vitrify', up: false },
          { id: 'masterwork', up: false },
        ],
      };
      go('reward');
    } else {
      go('title');
    }
  } else {
    go('title');
  }
}

init();
