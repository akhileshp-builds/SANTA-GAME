# Santa's Holiday Games

A responsive festive browser arcade featuring two playable Christmas games behind a shared landing hub ([index.html](index.html)):

1. **Santa's Christmas Adventure** — A 2D side-scrolling endless runner built with **Phaser 3** and Arcade Physics.
2. **Santa's Sky Run** — A 3D endless sleigh runner built with **Three.js** (`r147`) and synthesized **Web Audio** SFX.

---

## Games Overview

### 1. Santa's Christmas Adventure (2D Phaser 3)
- **Dual-Realm Wormholes**: Collect gifts and dash through interdimensional wormholes to warp between the **North Pole** (`winter`) and subterranean **Earth's Core** (`core`), with the first wormhole appearing on the ground and subsequent wormholes spawning in mid-air.
- **5 Lives & Countdown Survival**: Start with `5` lives and `60s` on the clock (`99s` max). Collect **Golden Bells** (`+5s`) and hit **10-Gift Streaks** (`+3s`) to extend your run.
- **Collectibles & Zone Progression**: Gather Red (`+10`), Green (`+20`), and Gold (`+50`) gifts plus Star Coins (`+5`) across 5 escalating speed zones (`North Pole Outskirts` through `Midnight Sleigh Express`).
- **4 Festive Power-Ups**:
  - **Magnet** — Pulls nearby gifts and coins toward Santa.
  - **Shield** — Absorbs one obstacle collision cleanly.
  - **Speed Boost** — Increases speed and smashes obstacles for `+25` bonus points.
  - **2x Gifts** — Doubles points earned while active.
- **Obstacles & Pooled Entities**: Pre-warmed Arcade Physics pools (`SpawnManager`) spawn Snowmen, Frosted Rocks, Pine Trees, Ice Barriers, and Overhead Hanging Icicles (clearance tuned for sliding).
- **Responsive Portrait & Desktop Support**: Dynamically computes logical canvas dimensions via `computeResponsiveSize()` for desktop, tablet, and portrait mobile browsers, with custom swipe controls in `GestureController.js`.

### 2. Santa's Sky Run (3D Three.js)
- **Dual 3D Worlds via Wormholes**: Fly Santa's red sleigh with yellow runners and two animated reindeer across a **Space Solar System** bridge (nebula clouds, sun corona, ringed Saturn, Earth + orbiting moon, Mars, Jupiter, Neptune, glowing Earth Core horizon orb, and drifting crystal asteroids) and warp through portal rings into a **Snowy Forest** night course.
- **5 Lives & Object Pooling**: Dodging cyan ice crystal spires keeps your 5 hearts intact while pre-allocated pools (`giftPool`, `obstaclePool`, `wormholePool`, `burstPool`) prevent runtime allocation spikes.
- **Collectibles**: Wrapped standard gifts (`+10`) and gold halo gifts (`+30`, 3x points).
- **HUD & Pause Flow**: Displays live Score, Distance (`m`), and 5 heart icons, with **Escape** (and top-bar pause forwarding) opening the Resume / Restart / Exit modal.
- **Procedural Audio**: Zero-dependency Web Audio synthesizer (`SoundFX`) for gifts, gold gifts, hits, start chimes, and wormhole warps.

---

## Controls

| Game | Desktop | Mobile / Tablet |
| :--- | :--- | :--- |
| **Santa's Christmas Adventure** | `Arrow Keys` / `WASD` move, `Up` / `W` / `Space` jump & double jump, `Down` / `S` slide / fast fall, `Esc` / `P` pause | Swipe Up (Jump / Double Jump), Swipe Down (Slide / Fast Fall), Swipe Left / Right (Move Backward / Forward) |
| **Santa's Sky Run** | `Arrow Left/Right` / `A`·`D` or Mouse movement steer, `Space` start / restart, `Esc` pause / exit | Touch & drag horizontally to steer smoothly |

---

## Tech Stack

- **Bundler & Dev Server**: Vite (`^6.2.0`)
- **2D Engine**: Phaser 3 (`^3.88.2`, Arcade Physics)
- **3D Engine**: Three.js `r147` (standalone single-file canvas in `public/santas-sky-run.html`)
- **Audio**: Phaser Sound Manager (`.wav` assets in Game 1) + Web Audio API oscillator synthesis (Game 2)
- **Tests**: Node.js built-in test runner (`node --test`)
- **Persistence**: Isolated `localStorage` keys:
  - Game 1: `santas_christmas_adventure_highscore_v1`, `santas_christmas_adventure_best_gifts_v1`, `santas_christmas_adventure_muted_v1`
  - Game 2: `santas_sky_run_best_v1`

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local Vite development server
npm run dev

# 3. Run unit tests (responsive sizing, scoring, gesture controller)
npm test

# 4. Build production bundle into dist/
npm run build

# 5. Preview the production build locally
npm run preview
```

Optional SVG/WAV asset regeneration script:

```bash
npm run generate-assets
```

---

## Project Structure

```text
├── index.html                  # Two-game landing hub + game containers
├── style.css                   # Hub layout and responsive game shell styles
├── package.json
├── vite.config.js
├── public/
│   ├── santas-sky-run.html     # Self-contained Three.js 3D runner
│   └── assets/
│       ├── audio/              # BGM and SFX WAV files for Game 1
│       └── images/             # SVG sprites & game card cover previews
├── scripts/
│   └── generate-assets.mjs     # Procedural SVG/WAV asset generator
├── src/
│   ├── main.js                 # Hub <-> Phaser / Sky Run launcher & resize sync
│   ├── config/
│   │   └── gameConfig.js       # Gameplay constants, zones, storage keys, sizing
│   ├── entities/
│   │   ├── Santa.js            # Player physics, jump/slide, power-up auras
│   │   ├── Gift.js             # Pooled gifts, coins, and bonus time bells
│   │   ├── Obstacle.js         # Pooled obstacles & hitboxes
│   │   ├── PowerUp.js          # Pooled power-up ornaments
│   │   ├── Wormhole.js         # Realm-warping portal entity
│   │   └── entityHelpers.js    # Shared Arcade Physics deactivation helper
│   ├── scenes/
│   │   ├── BootScene.js
│   │   ├── PreloadScene.js
│   │   ├── MainMenuScene.js
│   │   ├── GameScene.js
│   │   └── GameOverScene.js
│   ├── systems/
│   │   ├── AudioManager.js     # Mute persistence & BGM/SFX management
│   │   ├── GestureController.js# Touch swipe recognition (mobile/tablet)
│   │   ├── ScoreManager.js     # Scoring, streaks, zones & best-score storage
│   │   └── SpawnManager.js     # Pre-warmed pools & pattern wave spawner
│   └── ui/
│       ├── FestiveUI.js        # Shared buttons, cards & scene transition helpers
│       ├── HUD.js              # Score, timer, gifts, lives & active power-up UI
│       └── WinterBackdrop.js   # North Pole & Earth's Core parallax worlds
└── tests/
    ├── gameplay.test.mjs       # Responsive sizing & ScoreManager tests
    └── gesture.test.mjs        # GestureController swipe & cleanup tests
```
