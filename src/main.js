import Phaser from 'phaser';
import { createPhaserConfig, computeResponsiveSize } from './config/gameConfig.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const getViewportSize = () => ({
  w: window.innerWidth || document.documentElement.clientWidth || 1280,
  h: window.innerHeight || document.documentElement.clientHeight || 720
});

const vp0 = getViewportSize();
const initialLogical = computeResponsiveSize(vp0.w, vp0.h);

const config = createPhaserConfig(
  Phaser,
  [BootScene, PreloadScene, MainMenuScene, GameScene, GameOverScene],
  initialLogical
);

// Use Phaser.Scale.NONE/FIT with setGameSize matching exact viewport aspect ratio,
// combined with CSS width:100% height:100% so canvas ALWAYS fills 100% of screen!
config.scale.mode = Phaser.Scale.FIT;

const game = new Phaser.Game(config);

const syncGameSize = () => {
  if (!game || !game.scale) return;
  const { w, h } = getViewportSize();
  const next = computeResponsiveSize(w, h);
  if (game.scale.width !== next.width || game.scale.height !== next.height) {
    game.scale.setGameSize(next.width, next.height);
  }
  game.scale.refresh();
};

window.addEventListener('resize', syncGameSize);
window.addEventListener('orientationchange', () => {
  setTimeout(syncGameSize, 140);
});

// Prevent arrow keys & spacebar from scrolling the browser page during gameplay
window.addEventListener(
  'keydown',
  (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(event.key)) {
      event.preventDefault();
    }
  },
  { passive: false }
);
