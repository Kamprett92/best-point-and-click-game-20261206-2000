# The Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Kamprett92/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Kamprett92/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Mara keeps the lighthouse on Gull Rock, and the great lantern has gone dark at dawn. The fog rolls in at dusk, the ships are coming, and only she can relight the light. An original point and click adventure for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) — plain static files, no network requests, mouse and keyboard.

## The story

Dusk is falling over Gull Rock. Mara, the keeper, stands on the footpath with her brass key and a jar of fireflies — and a lantern that will not burn. **Salty**, the gull on the signpost, knows where the lamp oil is kept, and he remembers everything Mara does: talk to him before the chest is open and he points at it; talk to him after, and he tells her what the lantern still needs.

Three beats make the evening:

1. **Open the supply chest** with the brass key and take the lamp oil.
2. **Fill the great lantern** — climb to it in spirit, pour the oil in, and watch it wait.
3. **Give it a spark** from the firefly jar, and the beam turns again over the sea.

## How to play

| Input | Does |
| --- | --- |
| Click a glowing hotspot | Mara walks over and uses it |
| Click open ground | Mara strolls there |
| Click a pocket (or press 1 / 2 / 3) | Select an object; click a hotspot to use it |
| Hover a hotspot | Its ring brightens and its name lights up |
| Esc | Clear the selection |
| R | Restart the evening |
| M | Mute the sounds |

The tide clock on its post tells the time: the fog comes at dusk, so there is no waiting around — but nothing in the game punishes a slow reader. Every line of dialogue is a hint, and Salty's advice changes as the puzzle moves.

## What is on screen

A painted dusk scene: the striped lighthouse, the sea with its sun road, the rock and its footpath, and Mara in her teal coat and red scarf, hand lantern swinging. Four hotspots ring the scene — the great lantern, Salty the gull, the supply chest, the tide clock — each with a glowing ring and a label. Below the scene, a dialogue strip carries Mara's and Salty's words, and a pockets strip holds her brass key, her firefly jar, and whatever she finds along the way.

## Screenshots

Four real renders of the game's own code, taken in desktop Chrome at 1280x720:

| Shot | Moment |
| --- | --- |
| `1-start.jpg` | The title over the dusk scene, Mara on the path, key and fireflies in her pockets |
| `2-play.jpg` | Mid-game: the chest open, oil in hand, Salty giving his next hint |
| `3-lantern.jpg` | The lantern filled and waiting for its spark |
| `4-end.jpg` | The win: the beam turning over the sea |

## Running it

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Open `game/index.html` in desktop Chrome (or any static server). No build step, no network request, no library — the painting, the sounds and the story are all in `game/src/`.

## Files

| File | Job |
| --- | --- |
| `main.ts` | Hands the game in: copies `game/` and `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |
| `game/index.html` | The page: a canvas and the module that starts the game |
| `game/src/main.js` | The loop, the walking, and what each hotspot does |
| `game/src/config.js` | Every tuned number, line of dialogue and colour |
| `game/src/state.js` | The story state: flags, pockets, dialogue |
| `game/src/world.js` | The painted scene and Mara herself |
| `game/src/render.js` | Hotspots, dialogue strip, pockets, title and win banner |
| `game/src/input.js` | Pointer and keyboard: hover, clicks, shortcuts |
| `game/src/audio.js` | Small original sounds from the Web Audio oscillator |
| `game/src/shots.js` | Screenshot presets (`?shot=start|play|lantern|end`) |
| `game/src/random.js` | The seeded generator behind the clouds and waves |
| `screenshots/` | Four real renders of the game's own code |
| `serve.ts` | The local static server for play-testing |
