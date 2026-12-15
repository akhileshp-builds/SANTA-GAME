import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const config = createPhaserConfig(Phaser, [
  BootScene,
  PreloadScene,
  MainMenuScene,
  GameScene,
  GameOverScene
]);

const game = new Phaser.Game(config);

// Keep responsive Phaser scale synchronized on viewport/orientation changes
const handleResize = () => {
  if (game && game.scale) {
    game.scale.refresh();
  }
};

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => {
  setTimeout(handleResize, 120);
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
