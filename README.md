[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/maelaozera/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/maelaozera/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Cinderbound

A roguelike deckbuilder about a kiln-witch climbing the Ashen Spire — fourteen
floors of branching rooms, a deck of fire, clay and glass cards that you draft
as you climb, and the Hollow Kiln waiting at the top with its door open.

Built for the make.fun bounty "Make the best roguelike deckbuilder game".
Everything is original: the cards, creatures, art (inline SVG), and sounds
(procedural WebAudio) were made for this game. It runs offline from static
files in desktop Chrome — no build step, no network requests, no libraries.

## How to play

- **The climb:** pick a glowing room on the map (click, or keys `1`–`4`).
  Battles pay gold and a card draft; elites guard relics; rest sites heal or
  upgrade a card; shops sell cards, relics, potions and card removal; mystery
  rooms and treasure break up the road. Every path ends at the boss.
- **Combat:** each turn draw 5 cards and gain 3 Energy. Click a card to play
  it (targeted cards then ask for an enemy), or press `1`–`9` to select,
  `Enter` to strike the first enemy, `E`/`Space` to end the turn, `Esc` to
  cancel. The badge above each enemy is its next move — damage shown is the
  damage coming, after Strength, Weak and Vulnerable.
- **Statuses:** Burn ticks at the start of the victim's turn; Weak cuts attack
  damage 25%; Vulnerable makes attacks hit 50% harder; Strength adds to every
  hit, so multi-hit cards scale hard; Block absorbs and expires; Thorns and
  Plating are powers that last the fight.
- **Deckbuilding:** after every fight draft 1 of 3 cards — or skip to keep the
  deck lean. There are 39 cards, 11 creatures, 12 relics, 5 potions and 4
  mystery events. `D` views your deck, `H` shows help, `M` mutes.

## Running it

```sh
node serve.ts        # then open http://localhost:8080 in Chrome
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. Screenshot states are built in:
`?shot=title|map|combat|reward|boss&seed=20261213`.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/style.css` — the stage, top bar and all styling
- `game/src/data.js` — every card, enemy, relic, potion and event
- `game/src/combat.js` — turn-based combat: energy, intents, statuses
- `game/src/mapgen.js` — the branching fourteen-floor spire
- `game/src/state.js` — the run, drafting and reward rules
- `game/src/render.js` — all screens, painted from game state
- `game/src/art.js` — inline SVG glyphs and creature art
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/rng.js` — seeded randomness; a run is its seed
- `game/src/main.js` — flow, input, rooms, shops, events, screenshot states

## License

MIT — see `LICENSE`.
