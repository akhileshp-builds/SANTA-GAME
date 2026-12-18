import Phaser from 'phaser';
import { getGroundY, POWERUP_CONFIG } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Festive landing menu dynamically sized for portrait or landscape,
 * featuring crisp typography, balanced hierarchy, and open winter scenery.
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
    this.isLaunchingGame = false;

    this.backdrop = new WinterBackdrop(this, { showLights: true, snowCount: 80 });

    // Subtle magical golden bokeh sparkles drifting behind UI
    this.menuSparkleEmitter = this.add.particles(0, 0, 'particle-star', {
      x: { min: 40, max: Math.max(120, w - 40) },
      y: { min: 70, max: groundY - 30 },
      speedY: { min: -18, max: -6 },
      speedX: { min: -8, max: 8 },
      scale: { start: 0.42, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: [0xffd166, 0xfef08a, 0x38bdf8],
      lifespan: 2600,
      frequency: 260,
      quantity: 1
    }).setDepth(12);

    // Decorative Christmas Pine Trees, Snowman & Gold Gift flanking the foreground stage
    this.add.image(Math.min(118, w * 0.12), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 0.95 : 1.24).setDepth(14);
    this.add.image(Math.min(212, w * 0.22), groundY + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(isPortrait ? 0.82 : 0.96).setDepth(14);
    this.add.image(w - Math.min(115, w * 0.12), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 1.0 : 1.28).setDepth(14);
    this.add.image(w - Math.min(220, w * 0.24), groundY + 4, 'gift-gold').setOrigin(0.5, 1).setScale(0.88).setDepth(14);

    // Animated Santa running joyfully across the foreground path
    this.menuSanta = this.add.sprite(w * (isPortrait ? 0.34 : 0.26), groundY + 6, 'santa-run-1')
      .setOrigin(0.5, 1)
      .setScale(isPortrait ? 1.04 : 1.18)
      .setDepth(20);
    this.menuSanta.play('santa-run');

    this.tweens.add({
      targets: this.menuSanta,
      x: w * (isPortrait ? 0.56 : 0.36),
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const titleY = isPortrait ? Math.max(168, h * 0.17) : 128;
    const titleSize = isPortrait ? '54px' : '66px';

    const titleShadow = this.add.text(Math.round(w / 2 + 3), Math.round(titleY + 5), "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: titleSize,
      fontStyle: 'bold',
      color: '#4a0611',
      align: 'center',
      lineSpacing: 4,
      resolution: 2
    }).setOrigin(0.5).setDepth(30);

    const titleText = this.add.text(Math.round(w / 2), Math.round(titleY), "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: titleSize,
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#9b0d1e',
      strokeThickness: 7,
      align: 'center',
      lineSpacing: 4,
      resolution: 2
    }).setOrigin(0.5).setDepth(31);

    this.tweens.add({
      targets: [titleShadow, titleText],
      y: '-=5',
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const subY = titleY + (isPortrait ? 102 : 98);
    const subStr = isPortrait
      ? 'Dash through the snowy North Pole,\ngather gifts & beat midnight!'
      : 'Dash through the snowy North Pole, gather gifts & beat midnight!';

    this.add.text(Math.round(w / 2), Math.round(subY), subStr, {
      fontFamily: 'Nunito, Segoe UI, sans-serif',
      fontSize: isPortrait ? '16px' : '18px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      align: 'center',
      lineSpacing: 4,
      resolution: 2
    }).setOrigin(0.5).setDepth(31);

    // High Score & Best Gifts Trophy Pill
    const pillW = Math.min(400, w - 48);
    const pillY = subY + (isPortrait ? 58 : 46);
    const statsBg = this.add.graphics().setDepth(30);
    statsBg.fillStyle(0x071429, 0.86);
    statsBg.fillRoundedRect(Math.round(w / 2 - pillW / 2), Math.round(pillY - 21), pillW, 42, 21);
    statsBg.lineStyle(1.8, 0xffd166, 0.72);
    statsBg.strokeRoundedRect(Math.round(w / 2 - pillW / 2), Math.round(pillY - 21), pillW, 42, 21);

    this.add.text(
      Math.round(w / 2),
      Math.round(pillY),
      `BEST: ${scoreManager.highScore.toLocaleString()}   •   GIFTS: ${scoreManager.bestGifts}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: isPortrait ? '15px' : '16px',
        fontStyle: 'bold',
        color: '#fef08a',
        letterSpacing: 0.6,
        resolution: 2
      }
    ).setOrigin(0.5).setDepth(31);

    const playY = pillY + (isPortrait ? 78 : 72);

    // Primary Focal CTA: PLAY GAME
    this.playBtn = createFestiveButton(this, {
      x: w / 2,
      y: playY,
      width: Math.min(324, w - 56),
      height: isPortrait ? 64 : 62,
      label: '▶  PLAY GAME',
      fillColor: 0xd90429,
      hoverColor: 0xf43f5e,
      borderColor: 0xffd166,
      fontSize: isPortrait ? '25px' : '24px',
      glowAlpha: 0.18,
      onClick: () => this.handlePlayClick()
    }).setDepth(35);

    this.tweens.add({
      targets: this.playBtn,
      scale: 1.022,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const instrY = playY + (isPortrait ? 74 : 70);
    createFestiveButton(this, {
      x: w / 2,
      y: instrY,
      width: Math.min(284, w - 80),
      height: 48,
      label: 'HOW TO PLAY',
      fillColor: 0x0f766e,
      hoverColor: 0x14b8a6,
      borderColor: 0x99f6e4,
      fontSize: '18px',
      onClick: () => this.openInstructions()
    }).setDepth(35);

    // Compact side-by-side row for Sound & Exit so winter scenery stays open below
    const rowY = instrY + (isPortrait ? 64 : 60);
    const pairBtnW = Math.min(152, (w - 72) / 2);
    const pairOffset = pairBtnW / 2 + 8;

    this.soundBtn = createFestiveButton(this, {
      x: w / 2 - pairOffset,
      y: rowY,
      width: pairBtnW,
      height: 44,
      label: this.getSoundLabel(audioManager.isMuted()),
      fillColor: 0x1e3a5f,
      hoverColor: 0x2b5080,
      borderColor: 0x93c5fd,
      fontSize: '15px',
      onClick: () => {
        const muted = audioManager.toggleMute(this);
        this.soundBtn.setLabel(this.getSoundLabel(muted));
      }
    }).setDepth(35);

    createFestiveButton(this, {
      x: w / 2 + pairOffset,
      y: rowY,
      width: pairBtnW,
      height: 44,
      label: 'EXIT GAME',
      fillColor: 0x334155,
      hoverColor: 0x475569,
      borderColor: 0xcbd5e1,
      fontSize: '15px',
      onClick: () => this.game.events.emit('exit-to-hub')
    }).setDepth(35);

    this.buildInstructionsModal();
    this.cameras.main.fadeIn(260, 7, 19, 36);

    this.onResize = () => {
      if (this.scene.isActive('MainMenuScene') && !this.isLaunchingGame) {
        this.scene.restart();
      }
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize);
      this.menuSparkleEmitter?.destroy();
    });
  }

  handlePlayClick() {
    if (this.isLaunchingGame) return;
    this.isLaunchingGame = true;

    this.cameras.main.fadeOut(220, 7, 19, 36);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene');
    });
  }

  getSoundLabel(muted) {
    return muted ? 'SOUND: OFF' : 'SOUND: ON';
  }

  buildInstructionsModal() {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = w < 900;

    this.modal = this.add.container(0, 0).setDepth(200).setVisible(false);

    const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 0x030914, 0.84)
      .setInteractive();

    const panelW = Math.min(760, w - 36);
    const panelH = Math.min(540, h - 72);
    const px = Math.round(w / 2);
    const py = Math.round(h / 2);

    const card = this.add.graphics();
    card.fillStyle(0x0b192e, 0.98);
    card.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);
    card.lineStyle(3, 0xffd166, 0.92);
    card.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);

    const heading = this.add.text(px, py - panelH / 2 + 40, 'How to Play', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: isPortrait ? '36px' : '42px',
      fontStyle: 'bold',
      color: '#ffd166',
      resolution: 2
    }).setOrigin(0.5);

    const controlsText = this.add.text(
      px - panelW / 2 + 28,
      py - panelH / 2 + 84,
      [
        'CONTROLS',
        '• Desktop: Arrows / WASD + Spacebar jump, ESC / P pause',
        '• Mobile / Tablet: Swipe Up (Jump & Double Jump), Down (Slide / Fast Fall), Left / Right (Move)',
        '',
        'SURVIVAL & COUNTDOWN',
        '• Collect Gifts (+10 to +50) & Coins (+5) before Midnight!',
        '• Golden Bells add +5s! 10-Gift Streaks add +3s!',
        '• Dodge Snowmen, Rocks, Trees, Ice & Hanging Icicles!'
      ].join('\n'),
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '14px' : '15px',
        color: '#e2e8f0',
        wordWrap: { width: panelW - 56 },
        lineSpacing: 6,
        resolution: 2
      }
    );

    const puTitle = this.add.text(px - panelW / 2 + 28, py + 52, 'FESTIVE POWER-UPS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffd166',
      resolution: 2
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
      const ix = px - panelW / 2 + 44 + col * ((panelW - 60) / 2);
      const iy = py + 92 + row * 40;
      const icon = this.add.image(ix, iy, POWERUP_CONFIG[item.type].key).setScale(0.46);
      const label = this.add.text(ix + 24, iy, item.desc, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '14px' : '15px',
        color: '#f8fafc',
        resolution: 2
      }).setOrigin(0, 0.5);
      puElements.push(icon, label);
    });

    const closeBtn = createFestiveButton(this, {
      x: px,
      y: py + panelH / 2 - 42,
      width: 196,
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
