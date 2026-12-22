# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nguyenhuong74/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nguyenhuong74/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Last Hour** — an escape room in a single frame. Old Maren Voss wound every clock in the harbour, then locked her study, stopped the tower clock, and vanished into the storm. You are her apprentice, the tide is at the door, and the room holds **three locks** in sequence, an **inventory** of found things, and **a clue hidden in plain sight**: the grandfather clock has been stopped at **8:17** — *the hour the light died* — the whole time. Everything is drawn in code on one canvas (storm window with a sweeping harbour light, bookshelf, grandfather clock, painting, desk, iron safe, harbour door, and Biscuit the cat, asleep through all of it), with generated Web Audio sound — rain, clunks, chimes, one purr. Fully offline, no libraries.

## How to play

- **Mouse** — click anything that catches your eye; hover names it. Found items land in the inventory; click one to look closer.
- **Keyboard** — `←`/`→` cycle hotspots, `Enter` examines, digits work the safe's keypad, `H` hint, `M` sound, `R` restart, `Esc` steps back.
- A timer, click count, the three locks' state, and a "right now" objective keep you oriented; progressive hints are always one key away. A first escape takes a few minutes.

## Solution walkthrough (spoilers)

1. **Lock I — the desk drawer.** Lift the rug's corner (twice: once to fold it back, once to take the **brass key**), then open the desk drawer for **Maren's note** and the **matches**. Light the oil lamp and read the painting's plaque: *"the hour the light died."*
2. **Lock II — the iron safe.** The grandfather clock stopped at **8:17**, so the four-dial keypad code is **`0817`**. Inside is a heavy **brass gear** — the clock's missing heart.
3. **Lock III — the harbour door.** Fit the gear back into the grandfather clock; it strikes, and the base compartment springs open with the **iron key**. Unlock the harbour door and step into the dawn. (Pet Biscuit on the way out. She believes in you.)

## Run it

```sh
node serve.ts
# then open http://localhost:8080  (hash scenes: #start #clue #keypad #escaped; #autotest runs a scripted solve)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Tech

Vanilla HTML/CSS/JS under `game/` (`index.html`, `styles.css`, `src/art.js`, `src/game.js`, `src/audio.js`) — no build step, no network, no assets: the room is canvas art, the icons are inline SVG, and every sound is synthesized. `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored `vendor/makefun-game.ts`, copied unchanged from the kit.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6nfavmbn&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
