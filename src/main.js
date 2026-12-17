import Phaser from 'phaser';
import { createPhaserConfig, computeResponsiveSize, STORAGE_KEYS } from './config/gameConfig.js';
import OrientationManager from './systems/OrientationManager.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MainMenuScene from './scenes/MainMenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const SKY_RUN_BEST_KEY = 'santas_sky_run_best_v1';

const hubEl = document.getElementById('arcade-hub');
const adventureContainer = document.getElementById('game-container');
const skyRunContainer = document.getElementById('sky-run-container');
const skyRunFrame = document.getElementById('sky-run-frame');
const backBtn = document.getElementById('back-to-hub-btn');

const playAdventureBtn = document.getElementById('play-adventure-btn');
const playSkyRunBtn = document.getElementById('play-skyrun-btn');
const bestAdventureEl = document.getElementById('hub-best-adventure');
const bestSkyRunEl = document.getElementById('hub-best-skyrun');

let phaserGame = null;
let activeMode = 'hub'; // 'hub' | 'adventure' | 'skyrun'

const getViewportSize = () => ({
  w: window.innerWidth || document.documentElement.clientWidth || 1280,
  h: window.innerHeight || document.documentElement.clientHeight || 720
});

const refreshHubBestScores = () => {
  try {
    const advBest = Number(window.localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || 0) || 0;
    const skyBest = Number(window.localStorage.getItem(SKY_RUN_BEST_KEY) || 0) || 0;
    if (bestAdventureEl) bestAdventureEl.textContent = advBest.toLocaleString();
    if (bestSkyRunEl) bestSkyRunEl.textContent = skyBest.toLocaleString();
  } catch {
    // Ignore storage access errors
  }
};

const syncGameSize = () => {
  if (!phaserGame || !phaserGame.scale) return;
  const { w, h } = getViewportSize();
  const next = computeResponsiveSize(w, h);
  if (phaserGame.scale.width !== next.width || phaserGame.scale.height !== next.height) {
    phaserGame.scale.setGameSize(next.width, next.height);
  }
  phaserGame.scale.refresh();
};

const orientationManager = new OrientationManager({
  onResize: syncGameSize,
  onPauseChange: (shouldPause) => {
    phaserGame?.events?.emit('orientation-pause', shouldPause);
  }
});

const destroyPhaserGame = () => {
  if (!phaserGame) return;
  try {
    const audioManager = phaserGame.registry?.get('audioManager');
    audioManager?.stopMusic?.();
  } catch {
    // Ignore audio cleanup issues
  }
  phaserGame.destroy(true);
  phaserGame = null;
  adventureContainer.innerHTML = '';
};

const showHub = () => {
  orientationManager.setSessionActive(false);
  orientationManager.unlockOrientation();
  destroyPhaserGame();
  skyRunFrame.src = 'about:blank';

  adventureContainer.classList.add('hidden');
  skyRunContainer.classList.add('hidden');
  backBtn.classList.add('hidden');
  hubEl.classList.remove('hidden');

  activeMode = 'hub';
  refreshHubBestScores();
};

const launchAdventure = () => {
  destroyPhaserGame();
  skyRunFrame.src = 'about:blank';

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }

  hubEl.classList.add('hidden');
  skyRunContainer.classList.add('hidden');
  adventureContainer.classList.remove('hidden');
  backBtn.classList.remove('hidden');
  activeMode = 'adventure';

  orientationManager.setSessionActive(true);

  const vp0 = getViewportSize();
  const initialLogical = computeResponsiveSize(vp0.w, vp0.h);
  const config = createPhaserConfig(
    Phaser,
    [BootScene, PreloadScene, MainMenuScene, GameScene, GameOverScene],
    initialLogical
  );
  config.scale.mode = Phaser.Scale.FIT;

  phaserGame = new Phaser.Game(config);
  phaserGame.registry.set('orientationManager', orientationManager);
  window.focus();
};

const launchSkyRun = () => {
  destroyPhaserGame();

  hubEl.classList.add('hidden');
  adventureContainer.classList.add('hidden');
  skyRunContainer.classList.remove('hidden');
  backBtn.classList.remove('hidden');
  activeMode = 'skyrun';

  skyRunFrame.src = './santas-sky-run.html';
  skyRunFrame.addEventListener(
    'load',
    () => {
      try {
        skyRunFrame.contentWindow?.focus();
      } catch {
        // Ignore cross-context focus errors
      }
    },
    { once: true }
  );
};

playAdventureBtn?.addEventListener('click', launchAdventure);
playSkyRunBtn?.addEventListener('click', launchSkyRun);
backBtn?.addEventListener('click', showHub);

window.addEventListener('resize', syncGameSize);
window.addEventListener('orientationchange', () => {
  setTimeout(syncGameSize, 140);
});

// Prevent arrow keys & spacebar from scrolling the browser page in non-Phaser mode;
// Phaser's KeyboardManager ignores events if defaultPrevented is already true before it runs.
window.addEventListener(
  'keydown',
  (event) => {
    if (activeMode === 'skyrun' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(event.key)) {
      event.preventDefault();
    }
  },
  { passive: false }
);

refreshHubBestScores();
