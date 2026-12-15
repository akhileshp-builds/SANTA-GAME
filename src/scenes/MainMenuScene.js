import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, POWERUP_CONFIG } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Festive landing menu with animated Santa, twinkling lights, snowfall,
 * Play / Instructions / Sound ON-OFF buttons, and interactive instructions modal.
 */
export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    const audioManager = this.registry.get('audioManager');
    const scoreManager = this.registry.get('scoreManager');
    audioManager.bindUnlock(this);
    audioManager.startMusic(this, 0.34);

    this.backdrop = new WinterBackdrop(this, { showLights: true, snowCount: 75 });

    // Decorative Christmas Pine Trees flanking the stage
    this.add.image(118, GROUND_Y + 6, 'obs-tree').setOrigin(0.5, 1).setScale(1.22).setDepth(14);
    this.add.image(210, GROUND_Y + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(0.95).setDepth(14);
    this.add.image(GAME_WIDTH - 115, GROUND_Y + 6, 'obs-tree').setOrigin(0.5, 1).setScale(1.28).setDepth(14);
    this.add.image(GAME_WIDTH - 220, GROUND_Y + 4, 'gift-gold').setOrigin(0.5, 1).setScale(0.85).setDepth(14);
    this.add.image(GAME_WIDTH - 270, GROUND_Y + 4, 'gift-red').setOrigin(0.5, 1).setScale(0.75).setDepth(14);

    // Animated Santa running joyfully across the foreground path
    this.menuSanta = this.add.sprite(335, GROUND_Y + 6, 'santa-run-1')
      .setOrigin(0.5, 1)
      .setScale(1.16)
      .setDepth(20);
    this.menuSanta.play('santa-run');

    this.tweens.add({
      targets: this.menuSanta,
      x: 410,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Title Banner
    const titleShadow = this.add.text(GAME_WIDTH / 2 + 3, 146, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#5b0b16',
      align: 'center',
      lineSpacing: 2
    }).setOrigin(0.5).setDepth(30);

    const titleText = this.add.text(GAME_WIDTH / 2, 142, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#9b0d1e',
      strokeThickness: 8,
      align: 'center',
      lineSpacing: 2
    }).setOrigin(0.5).setDepth(31);

    this.tweens.add({
      targets: [titleShadow, titleText],
      y: '-=6',
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.add.text(GAME_WIDTH / 2, 248, 'Dash through the snowy North Pole, gather gifts & beat midnight!', {
      fontFamily: 'Nunito, Segoe UI, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#e0f2fe'
    }).setOrigin(0.5).setDepth(31);

    // High Score Trophy Pill
    const statsBg = this.add.graphics().setDepth(30);
    statsBg.fillStyle(0x0b192e, 0.78);
    statsBg.fillRoundedRect(GAME_WIDTH / 2 - 205, 278, 410, 44, 22);
    statsBg.lineStyle(1.5, 0xffd166, 0.65);
    statsBg.strokeRoundedRect(GAME_WIDTH / 2 - 205, 278, 410, 44, 22);

    this.add.text(
      GAME_WIDTH / 2,
      300,
      `🏆 Best Score: ${scoreManager.highScore.toLocaleString()}   |   🎁 Best Gifts: ${scoreManager.bestGifts}`,
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#fef08a'
      }
    ).setOrigin(0.5).setDepth(31);

    // Action Buttons
    createFestiveButton(this, {
      x: GAME_WIDTH / 2,
      y: 382,
      width: 280,
      height: 64,
      label: '▶  PLAY GAME',
      fillColor: 0xd90429,
      hoverColor: 0xf43f5e,
      borderColor: 0xffd166,
      fontSize: '26px',
      onClick: () => {
        this.cameras.main.fadeOut(240, 7, 19, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene');
        });
      }
    }).setDepth(35);

    createFestiveButton(this, {
      x: GAME_WIDTH / 2,
      y: 462,
      width: 260,
      height: 54,
      label: '📖  INSTRUCTIONS',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      borderColor: 0xbae6fd,
      fontSize: '20px',
      onClick: () => this.openInstructions()
    }).setDepth(35);

    this.soundBtn = createFestiveButton(this, {
      x: GAME_WIDTH / 2,
      y: 532,
      width: 260,
      height: 52,
      label: this.getSoundLabel(audioManager.isMuted()),
      fillColor: 0x1d3557,
      hoverColor: 0x2a4a78,
      borderColor: 0x93c5fd,
      fontSize: '19px',
      onClick: () => {
        const muted = audioManager.toggleMute(this);
        this.soundBtn.setLabel(this.getSoundLabel(muted));
      }
    }).setDepth(35);

    this.buildInstructionsModal();
    this.cameras.main.fadeIn(260, 7, 19, 36);
  }

  getSoundLabel(muted) {
    return muted ? '🔇  SOUND: OFF' : '🔊  SOUND: ON';
  }

  buildInstructionsModal() {
    this.modal = this.add.container(0, 0).setDepth(200).setVisible(false);

    const backdrop = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x030914, 0.78)
      .setInteractive();

    const panelW = 760;
    const panelH = 520;
    const px = GAME_WIDTH / 2;
    const py = GAME_HEIGHT / 2;

    const card = this.add.graphics();
    card.fillStyle(0x0b192e, 0.97);
    card.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);
    card.lineStyle(3, 0xffd166, 0.9);
    card.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);

    const heading = this.add.text(px, py - 218, '🎅 How to Play', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const controlsText = this.add.text(
      px - 335,
      py - 165,
      [
        'CONTROLS',
        '• Desktop: Arrow Keys / WASD to Move, Jump & Slide',
        '• Spacebar / Up / W: Jump & Double-Jump!',
        '• Down / S: Slide under high icicles or fast-fall',
        '• ESC / P: Pause game   |   Mobile: On-screen touch pads',
        '',
        'SURVIVAL & COUNTDOWN',
        '• Collect Gifts (+10 to +50 pts) & Coins (+5 pts) before Midnight!',
        '• Golden Bells add +5s! Every 10 Gifts adds +3s Streak Bonus!',
        '• Dodge Snowmen, Rocks, Pine Trees, Ice Barriers & Icicles!'
      ].join('\n'),
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '16px',
        color: '#e2e8f0',
        lineSpacing: 6
      }
    );

    const puTitle = this.add.text(px - 335, py + 76, 'FESTIVE POWER-UPS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffd166'
    });

    const puItems = [
      { type: 'magnet', desc: 'Magnet: Pulls nearby gifts & coins' },
      { type: 'shield', desc: 'Shield: Blocks 1 obstacle hit' },
      { type: 'speed', desc: 'Speed Boost: Dash & smash obstacles' },
      { type: 'multiplier', desc: '2x Gifts: Doubles all points earned' }
    ];

    const puElements = [];
    puItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = px - 315 + col * 345;
      const iy = py + 122 + row * 46;
      const icon = this.add.image(ix, iy, POWERUP_CONFIG[item.type].key).setScale(0.52);
      const label = this.add.text(ix + 26, iy, item.desc, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '15px',
        color: '#f8fafc'
      }).setOrigin(0, 0.5);
      puElements.push(icon, label);
    });

    const closeBtn = createFestiveButton(this, {
      x: px,
      y: py + 220,
      width: 190,
      height: 48,
      label: 'GOT IT!',
      fillColor: 0xd90429,
      hoverColor: 0xef233c,
      borderColor: 0xffd166,
      fontSize: '20px',
      onClick: () => this.modal.setVisible(false)
    });

    this.modal.add([backdrop, card, heading, controlsText, puTitle, ...puElements, closeBtn]);
  }

  openInstructions() {
    this.modal.setVisible(true);
  }

  update(time, delta) {
    this.backdrop.update(delta, time, 110);
  }
}
