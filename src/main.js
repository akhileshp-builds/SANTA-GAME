import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

// Shared state for the HTML portrait mobile controller deck
window.__mobileDeckInput = {
  left: false,
  right: false,
  slide: false,
  jumpQueued: false
};

const setupMobileDeck = () => {
  const deck = document.getElementById('mobile-deck');
  if (!deck) return;

  const activePointers = new Map();
  const buttons = deck.querySelectorAll('.deck-btn');

  buttons.forEach((btn) => {
    const action = btn.dataset.action;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.classList.add('is-active');
      activePointers.set(e.pointerId, { btn, action });
      if (action === 'jump') {
        window.__mobileDeckInput.jumpQueued = true;
      } else {
        window.__mobileDeckInput[action] = true;
      }
    });
  });

  const releasePointer = (e) => {
    const info = activePointers.get(e.pointerId);
    if (!info) return;
    info.btn.classList.remove('is-active');
    if (info.action !== 'jump') {
      window.__mobileDeckInput[info.action] = false;
    }
    activePointers.delete(e.pointerId);
  };

  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
};

setupMobileDeck();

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
