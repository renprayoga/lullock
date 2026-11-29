# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/renprayoga/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/renprayoga/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) on make.fun.

## The game

One slow session under a sleepy moon. Seven firefly motes ride a ring of light;
seven hollows wait in the night sky. Drag the ring — or hold ← → — and turn it
gently until each mote drifts into its hollow and rests. Every mote that rests
dims the scene a little and quiets the night drone a little. When all seven
rest, the session closes on a short breathing cue: four slow breaths
(in 4s, hold 1s, out 5s), then "Goodnight."

There is no score, no timer, no fail state and no fast action. The whole point
is a calm wind-down for an adult who plays to switch off.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome. No install, no network — every script, style and sound is a file
under `game/` or generated in the browser (WebAudio).

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000/ in desktop Chrome
```

Play with mouse (drag the ring) or keyboard (← → to turn). The sound toggle
is top-right; sound starts only after your first gesture. `?shot=1|2|3`
opens the start, dimmed mid-session, and breathing-cue poses used for the
screenshots.

## How it is built

- `game/index.html` — page shell, canvas, quiet chrome (title, hint, rest dots)
- `game/style.css` — low-contrast page chrome
- `game/src/config.js` — tuning: turn speeds, dimming steps, breath timing
- `game/src/puzzle.js` — the ring, the motes, the hollows, gentle settling
- `game/src/render.js` — night sky, sleepy moon, ring, breathing circle
- `game/src/audio.js` — generated WebAudio: night drone, resting chime, breath swell
- `game/src/breathing.js` — the closing cue: four slow breaths, then goodnight
- `game/src/main.js` — boot, input, session loop, screenshot poses
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` with the kit's `vendor/makefun-game.ts`

All art is drawn on canvas and all sound is synthesized in the browser — the
game is fully original, with no borrowed assets, names or music.

## License

MIT — see [LICENSE](LICENSE).
