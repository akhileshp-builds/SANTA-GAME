# Santa's Christmas Adventure 🎅

A festive, high-craft HTML5 arcade runner built with **Phaser 3**, **ES6+ JavaScript**, **HTML5**, and **CSS3**.

## Features

- **Main Menu Scene**: Animated winter wonderland with twinkling lights, swaying aurora, parallax mountains and cozy village silhouettes, falling snow, animated Santa, Play button, interactive Instructions modal, and persistent Sound ON/OFF toggle.
- **Dynamic Gameplay**:
  - Smooth 6-frame running animation, jumping, **double-jumping**, horizontal dodging, and **sliding** under overhead icicles.
  - Object-pooled collectibles (**Red, Green & Gold Gifts**, **Peppermint Star Coins**, and **Golden Time Bells**) and obstacles (**Snowmen**, **Frosted Rocks**, **Decorated Pine Trees**, **Crystalline Ice Barriers**, and **Overhead Icicle Gates**).
  - **5 Escalating Difficulty Zones**: *North Pole Outskirts*, *Frosty Pine Woods*, *Crystal Glacier*, *Starlight Village*, and *Midnight Sleigh Express*.
  - **Survival + Countdown System**: Manage 3 lives and race the Christmas Eve countdown clock! Collect Golden Bells (`+5s`) and hit 10-gift delivery streaks (`+3s`) to stay ahead of midnight.
- **4 Festive Power-ups**:
  - **Magnet**: Pulls nearby gifts and coins directly to Santa.
  - **Shield**: Absorbs one obstacle collision with a crystalline shatter effect.
  - **Speed Boost**: Launches Santa into a high-speed Sleigh Dash that smashes obstacles for bonus points.
  - **2x Gifts Multiplier**: Doubles all points earned from gifts and coins.
- **Audio & Persistence**:
  - Original synthesized festive WAV music loop and 9 custom sound effects, respecting browser autoplay unlock rules.
  - Saves High Score, Best Gifts, and Sound Mute preference in `localStorage`.
- **Responsive Controls**:
  - **Desktop**: `Arrow Keys` / `WASD` to move/jump/slide, `Spacebar` to jump/double-jump, `ESC` or `P` to pause, mouse for menus.
  - **Mobile**: Responsive `Phaser.Scale.FIT` scaling, touch prevention for page scrolling, tap-to-jump, and on-screen directional/action pads.

## Installation & Run Commands

```bash
npm install
npm run dev      # Start development server at http://localhost:5173
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build
```

To play on a mobile phone on the same Wi-Fi network:
```bash
npm run dev -- --host
```
Then open the printed **Network** URL on your phone.
