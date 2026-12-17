import Phaser from 'phaser';
import { getGroundY, POWERUP_CONFIG } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Festive landing menu dynamically sized for full-screen portrait or landscape.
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

    const w = this.scale.width;
    const h = this.scale.height;
    const groundY = getGroundY(h);
    const isPortrait = w < 900;

    this.backdrop = new WinterBackdrop(this, { showLights: true, snowCount: 75 });

    // Decorative Christmas Pine Trees flanking the stage
    this.add.image(Math.min(118, w * 0.14), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 1.0 : 1.22).setDepth(14);
    this.add.image(Math.min(210, w * 0.25), groundY + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(isPortrait ? 0.85 : 0.95).setDepth(14);
    this.add.image(w - Math.min(115, w * 0.14), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 1.05 : 1.28).setDepth(14);
    this.add.image(w - Math.min(220, w * 0.28), groundY + 4, 'gift-gold').setOrigin(0.5, 1).setScale(0.85).setDepth(14);

    // Animated Santa running joyfully across the foreground path
    this.menuSanta = this.add.sprite(w * (isPortrait ? 0.36 : 0.26), groundY + 6, 'santa-run-1')
      .setOrigin(0.5, 1)
      .setScale(isPortrait ? 1.08 : 1.16)
      .setDepth(20);
    this.menuSanta.play('santa-run');

    this.tweens.add({
      targets: this.menuSanta,
      x: w * (isPortrait ? 0.56 : 0.34),
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const titleY = isPortrait ? h * 0.22 : 142;
    const titleSize = isPortrait ? '58px' : '72px';

    const titleShadow = this.add.text(w / 2 + 3, titleY + 4, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: titleSize,
      fontStyle: 'bold',
      color: '#5b0b16',
      align: 'center',
      lineSpacing: 2
    }).setOrigin(0.5).setDepth(30);

    const titleText = this.add.text(w / 2, titleY, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: titleSize,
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

    const subY = titleY + (isPortrait ? 105 : 106);
    this.add.text(w / 2, subY, 'Dash through the snowy North Pole,\ngather gifts & beat midnight!', {
      fontFamily: 'Nunito, Segoe UI, sans-serif',
      fontSize: isPortrait ? '17px' : '19px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      align: 'center'
    }).setOrigin(0.5).setDepth(31);

    // High Score Trophy Pill
    const pillW = Math.min(430, w - 48);
    const pillY = subY + (isPortrait ? 62 : 52);
    const statsBg = this.add.graphics().setDepth(30);
    statsBg.fillStyle(0x0b192e, 0.78);
    statsBg.fillRoundedRect(w / 2 - pillW / 2, pillY - 22, pillW, 44, 22);
    statsBg.lineStyle(1.5, 0xffd166, 0.65);
    statsBg.strokeRoundedRect(w / 2 - pillW / 2, pillY - 22, pillW, 44, 22);

    this.add.text(
      w / 2,
      pillY,
      `🏆 Best: ${scoreManager.highScore.toLocaleString()}  |  🎁 Gifts: ${scoreManager.bestGifts}`,
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '16px' : '17px',
        fontStyle: 'bold',
        color: '#fef08a'
      }
    ).setOrigin(0.5).setDepth(31);

    const btnBaseY = isPortrait ? pillY + 84 : 382;
    const btnStep = isPortrait ? 82 : 76;

    createFestiveButton(this, {
      x: w / 2,
      y: btnBaseY,
      width: Math.min(300, w - 64),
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
      x: w / 2,
      y: btnBaseY + btnStep,
      width: Math.min(280, w - 80),
      height: 54,
      label: '📖  INSTRUCTIONS',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      borderColor: 0xbae6fd,
      fontSize: '20px',
      onClick: () => this.openInstructions()
    }).setDepth(35);

    this.soundBtn = createFestiveButton(this, {
      x: w / 2,
      y: btnBaseY + btnStep * 2 - 4,
      width: Math.min(280, w - 80),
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

    // Re-layout cleanly if phone rotates while on Main Menu
    this.onResize = () => {
      if (this.scene.isActive('MainMenuScene')) {
        this.scene.restart();
      }
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize));
  }

  getSoundLabel(muted) {
    return muted ? '🔇  SOUND: OFF' : '🔊  SOUND: ON';
  }

  buildInstructionsModal() {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = w < 900;

    this.modal = this.add.container(0, 0).setDepth(200).setVisible(false);

    const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 0x030914, 0.8)
      .setInteractive();

    const panelW = Math.min(760, w - 36);
    const panelH = Math.min(540, h - 80);
    const px = w / 2;
    const py = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x0b192e, 0.97);
    card.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);
    card.lineStyle(3, 0xffd166, 0.9);
    card.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);

    const heading = this.add.text(px, py - panelH / 2 + 42, '🎅 How to Play', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: isPortrait ? '34px' : '40px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const controlsText = this.add.text(
      px - panelW / 2 + 26,
      py - panelH / 2 + 86,
      [
        'CONTROLS',
        '• Desktop: Arrows / WASD + Spacebar jump, ESC pause',
        '• Mobile: Touch pads (◀ ▶ ▼ ▲) or swipe up/down',
        '',
        'SURVIVAL & COUNTDOWN',
        '• Collect Gifts (+10 to +50) & Coins (+5) before Midnight!',
        '• Golden Bells add +5s! 10-Gift Streaks add +3s!',
        '• Dodge Snowmen, Rocks, Trees, Ice & Hanging Icicles!'
      ].join('\n'),
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '15px' : '16px',
        color: '#e2e8f0',
        wordWrap: { width: panelW - 52 },
        lineSpacing: 6
      }
    );

    const puTitle = this.add.text(px - panelW / 2 + 26, py + 44, 'FESTIVE POWER-UPS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffd166'
    });

    const puItems = [
      { type: 'magnet', desc: 'Magnet: Pulls gifts' },
      { type: 'shield', desc: 'Shield: Blocks 1 hit' },
      { type: 'speed', desc: 'Speed: Dash & smash' },
      { type: 'multiplier', desc: '2x Gifts: Double pts' }
    ];

    const puElements = [];
    puItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = px - panelW / 2 + 42 + col * ((panelW - 60) / 2);
      const iy = py + 86 + row * 44;
      const icon = this.add.image(ix, iy, POWERUP_CONFIG[item.type].key).setScale(0.48);
      const label = this.add.text(ix + 24, iy, item.desc, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '14px' : '15px',
        color: '#f8fafc'
      }).setOrigin(0, 0.5);
      puElements.push(icon, label);
    });

    const closeBtn = createFestiveButton(this, {
      x: px,
      y: py + panelH / 2 - 44,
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
