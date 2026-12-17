import Phaser from 'phaser';

/**
 * Loads all visual and audio assets while showing a festive loading progress bar.
 * Generates lightweight particle textures and registers Santa animations.
 */
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    this.createLoadingUI();

    const svgAssets = [
      ['santa-run-1', 128, 136],
      ['santa-run-2', 128, 136],
      ['santa-run-3', 128, 136],
      ['santa-run-4', 128, 136],
      ['santa-run-5', 128, 136],
      ['santa-run-6', 128, 136],
      ['santa-jump', 128, 136],
      ['santa-slide', 128, 136],
      ['santa-hurt', 128, 136],
      ['gift-red', 64, 64],
      ['gift-green', 64, 64],
      ['gift-gold', 64, 64],
      ['coin-star', 48, 48],
      ['time-bell', 56, 56],
      ['obs-snowman', 86, 104],
      ['obs-rock', 88, 66],
      ['obs-tree', 92, 124],
      ['obs-ice-barrier', 72, 96],
      ['obs-icicle-high', 98, 88],
      ['powerup-magnet', 64, 64],
      ['powerup-shield', 64, 64],
      ['powerup-speed', 64, 64],
      ['powerup-multiplier', 64, 64],
      ['bg-mountains', 640, 260],
      ['bg-forest', 640, 190],
      ['ui-heart', 36, 36],
      ['ui-heart-empty', 36, 36],
      ['ui-snowflake', 32, 32]
    ];

    for (const [key, width, height] of svgAssets) {
      this.load.svg(key, `assets/images/${key}.svg`, { width, height });
    }

    const audioAssets = [
      'bgm-christmas',
      'sfx-jump',
      'sfx-gift',
      'sfx-coin',
      'sfx-powerup',
      'sfx-time',
      'sfx-hit',
      'sfx-shield-break',
      'sfx-click',
      'sfx-gameover'
    ];

    for (const key of audioAssets) {
      this.load.audio(key, `assets/audio/${key}.wav`);
    }
  }

  createLoadingUI() {
    const w = this.scale.width;
    const h = this.scale.height;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x071324, 0x071324, 0x153256, 0x153256, 1);
    bg.fillRect(0, 0, w, h);

    this.add.text(w / 2, h / 2 - 78, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: w < 760 ? '42px' : '48px',
      fontStyle: 'bold',
      color: '#ffd166',
      align: 'center'
    }).setOrigin(0.5);

    this.statusText = this.add.text(w / 2, h / 2 - 12, 'Packing the Sleigh... 0%', {
      fontFamily: 'Nunito, Segoe UI, sans-serif',
      fontSize: '18px',
      color: '#bae6fd'
    }).setOrigin(0.5);

    const barW = Math.min(420, w - 72);
    const barH = 22;
    const barX = w / 2 - barW / 2;
    const barY = h / 2 + 24;

    const frame = this.add.graphics();
    frame.fillStyle(0x0b192e, 0.9);
    frame.fillRoundedRect(barX, barY, barW, barH, 11);
    frame.lineStyle(2, 0xffd166, 0.8);
    frame.strokeRoundedRect(barX, barY, barW, barH, 11);

    const fill = this.add.graphics();

    this.load.on('progress', (value) => {
      fill.clear();
      fill.fillStyle(0xef233c, 1);
      fill.fillRoundedRect(barX + 4, barY + 4, Math.max(8, (barW - 8) * value), barH - 8, 7);
      this.statusText.setText(`Packing the Sleigh... ${Math.round(value * 100)}%`);
    });
  }

  create() {
    this.createParticleTextures();
    this.registerAnimations();

    const audioManager = this.registry.get('audioManager');
    audioManager.bindUnlock(this);

    this.scene.start('MainMenuScene');
  }

  createParticleTextures() {
    if (!this.textures.exists('particle-star')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 6);
      g.generateTexture('particle-star', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('particle-spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 10, 10);
      g.generateTexture('particle-spark', 10, 10);
      g.destroy();
    }
  }

  registerAnimations() {
    if (!this.anims.exists('santa-run')) {
      this.anims.create({
        key: 'santa-run',
        frames: [
          { key: 'santa-run-1' },
          { key: 'santa-run-2' },
          { key: 'santa-run-3' },
          { key: 'santa-run-4' },
          { key: 'santa-run-5' },
          { key: 'santa-run-6' }
        ],
        frameRate: 13,
        repeat: -1
      });
    }
  }
}
