# Frostpine Lodge — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tacty/frostpine-lodge-1217/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tacty/frostpine-lodge-1217/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference game for make.fun's
"Make the best spot the difference game" bounty ($100 shared by the
top 50). Two pictures of a snowbound mountain lodge hang side by
side — a log cabin with smoking chimney and string lights, a
snowman in a red scarf, an owl on the grand pine, a deer on the
ridge — but the right-hand picture is not quite a twin. Twelve
named mutations (the moon thins to a crescent, the left window goes
dark, the wreath loses its bow, the owl flies away, the sled is
repainted blue…) are dealt across three levels: Cabin Dusk, First
Light and Aurora Night.

Referral code: `kwg9khhh`

## How to play

Open `game/index.html` in a desktop browser (or serve `game/`
statically). No network, no build step, no library — plain ES
modules and canvas, every pixel drawn with vectors, every sound
synthesised with WebAudio.

- The two near-identical pictures sit **side by side**; click a
  difference in **either** picture and a red marker rings it in
  both, with a check badge on each ring.
- The big counter up top always shows **how many remain**, beside
  the found count, score, streak and miss marks; a found-list names
  each catch and leaves a dashed chip for every one still hidden.
- A **timer bar** counts down; wrong clicks cost 5 seconds, break
  your streak and stamp a red ✕ where you clicked. Streaks raise
  the points per find.
- **Hints** (button or `H`) pulse a golden ring around one hidden
  difference for a few seconds, at a small score cost.
- Win a level for a star rating and time bonus; run out of time and
  the game reveals the ones you missed with dashed golden rings.
- Keyboard play: arrow keys move a crosshair, `Enter` guesses,
  `Tab` switches picture, `P` pauses, `R` restarts.

## Layout

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via the vendored
  make.fun library.
- `game/index.html` — page, HUD, title and result cards.
- `game/src/config.js` — level table and the twelve named
  mutations with their click targets.
- `game/src/scene.js` — the winter scene, drawn twice per frame;
  the right panel applies the active mutations.
- `game/src/main.js` — state, input, markers, timer, hints,
  scoring, win/lose flow, falling snow.
- `game/src/audio.js` — WebAudio synth: sleigh bells, miss thud,
  hint chime, win fanfare.
- `screenshots/` — cover (mid-hunt: 3 found, 5 still hidden, hint
  ring showing), title, Aurora Night, and the result card.
