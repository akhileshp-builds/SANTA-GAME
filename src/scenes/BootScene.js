import Phaser from 'phaser';
import AudioManager from '../systems/AudioManager.js';
import ScoreManager from '../systems/ScoreManager.js';

/**
 * First scene: initializes persistent managers and kicks off PreloadScene.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    const audioManager = new AudioManager(this.game);
    const scoreManager = new ScoreManager();

    this.registry.set('audioManager', audioManager);
    this.registry.set('scoreManager', scoreManager);

    // Prevent right-click context menu on canvas
    this.input.mouse.disableContextMenu();

    this.scene.start('PreloadScene');
  }
}
