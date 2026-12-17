import Phaser from 'phaser';
import { getGroundY, POWERUP_CONFIG } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Festive landing menu dynamically sized for portrait or landscape,
 * featuring premium Christmas visual hierarchy and mobile landscape orientation lock on PLAY.
 */
export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    const audioManager = this.registry.get('audioManager');
    const scoreManager = this.registry.get('scoreManager');
    const orientationManager = this.registry.get('orientationManager');

    orientationManager?.setGameplayActive(false);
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
      scale: { start: 0.45, end: 0 },
      alpha: { start: 0.55, end: 0 },
      tint: [0xffd166, 0xfef08a, 0x38bdf8],
      lifespan: 2600,
      frequency: 260,
      quantity: 1
    }).setDepth(12);

    // Decorative Christmas Pine Trees, Snowman & Gold Gift flanking the stage
    this.add.image(Math.min(118, w * 0.14), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 1.0 : 1.24).setDepth(14);
    this.add.image(Math.min(212, w * 0.25), groundY + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(isPortrait ? 0.85 : 0.96).setDepth(14);
    this.add.image(w - Math.min(115, w * 0.14), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 1.05 : 1.28).setDepth(14);
    this.add.image(w - Math.min(220, w * 0.28), groundY + 4, 'gift-gold').setOrigin(0.5, 1).setScale(0.88).setDepth(14);

    // Animated Santa running joyfully across the foreground path
    this.menuSanta = this.add.sprite(w * (isPortrait ? 0.36 : 0.24), groundY + 6, 'santa-run-1')
      .setOrigin(0.5, 1)
      .setScale(isPortrait ? 1.08 : 1.18)
      .setDepth(20);
    this.menuSanta.play('santa-run');

    this.tweens.add({
      targets: this.menuSanta,
      x: w * (isPortrait ? 0.56 : 0.33),
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const titleY = isPortrait ? h * 0.20 : 138;
    const titleSize = isPortrait ? '56px' : '74px';

    const titleShadow = this.add.text(w / 2 + 4, titleY + 5, "Santa's Christmas\nAdventure", {
      fontFamily: 'Mountains of Christmas, Fredoka, Georgia, serif',
      fontSize: titleSize,
      fontStyle: 'bold',
      color: '#4a0611',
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
      duration: 1900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const subY = titleY + (isPortrait ? 102 : 106);
    this.add.text(w / 2, subY, 'Dash through the snowy North Pole, gather gifts & beat midnight!', {
      fontFamily: 'Nunito, Segoe UI, sans-serif',
      fontSize: isPortrait ? '16px' : '19px',
      fontStyle: 'bold',
      color: '#e0f2fe',
      wordWrap: { width: Math.min(540, w - 48) },
      align: 'center'
    }).setOrigin(0.5).setDepth(31);

    // High Score & Best Gifts Trophy Pill
    const pillW = Math.min(440, w - 48);
    const pillY = subY + (isPortrait ? 58 : 48);
    const statsBg = this.add.graphics().setDepth(30);
    statsBg.fillStyle(0x071429, 0.84);
    statsBg.fillRoundedRect(w / 2 - pillW / 2, pillY - 22, pillW, 44, 22);
    statsBg.lineStyle(1.8, 0xffd166, 0.72);
    statsBg.strokeRoundedRect(w / 2 - pillW / 2, pillY - 22, pillW, 44, 22);

    this.add.text(
      w / 2,
      pillY,
      `🏆 Best: ${scoreManager.highScore.toLocaleString()}   |   🎁 Gifts: ${scoreManager.bestGifts}`,
      {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '15px' : '17px',
        fontStyle: 'bold',
        color: '#fef08a'
      }
    ).setOrigin(0.5).setDepth(31);

    const btnBaseY = isPortrait ? pillY + 86 : 374;
    const btnStep = isPortrait ? 82 : 76;

    // Primary Focal CTA: PLAY GAME
    this.playBtn = createFestiveButton(this, {
      x: w / 2,
      y: btnBaseY,
      width: Math.min(326, w - 56),
      height: 68,
      label: '▶  PLAY GAME',
      fillColor: 0xd90429,
      hoverColor: 0xf43f5e,
      borderColor: 0xffd166,
      fontSize: '27px',
      glowAlpha: 0.22,
      onClick: () => this.handlePlayClick()
    }).setDepth(35);

    this.tweens.add({
      targets: this.playBtn,
      scale: 1.025,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    createFestiveButton(this, {
      x: w / 2,
      y: btnBaseY + btnStep + 4,
      width: Math.min(280, w - 80),
      height: 52,
      label: '📖  INSTRUCTIONS',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      borderColor: 0xbae6fd,
      fontSize: '19px',
      onClick: () => this.openInstructions()
    }).setDepth(35);

    this.soundBtn = createFestiveButton(this, {
      x: w / 2,
      y: btnBaseY + btnStep * 2,
      width: Math.min(280, w - 80),
      height: 50,
      label: this.getSoundLabel(audioManager.isMuted()),
      fillColor: 0x1d3557,
      hoverColor: 0x2a4a78,
      borderColor: 0x93c5fd,
      fontSize: '18px',
      onClick: () => {
        const muted = audioManager.toggleMute(this);
        this.soundBtn.setLabel(this.getSoundLabel(muted));
      }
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

    const orientationManager = this.registry.get('orientationManager');
    const launchGameScene = () => {
      if (!this.scene.isActive('MainMenuScene')) return;
      this.cameras.main.fadeOut(220, 7, 19, 36);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    };

    if (orientationManager) {
      orientationManager.ensureLandscapeAndStart(launchGameScene);
    } else {
      launchGameScene();
    }
  }

  getSoundLabel(muted) {
    return muted ? '🔇  SOUND: OFF' : '🔊  SOUND: ON';
  }

  buildInstructionsModal() {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = w < 900;

    this.modal = this.add.container(0, 0).setDepth(200).setVisible(false);

    const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 0x030914, 0.82)
      .setInteractive();

    const panelW = Math.min(760, w - 36);
    const panelH = Math.min(560, h - 72);
    const px = w / 2;
    const py = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x0b192e, 0.97);
    card.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);
    card.lineStyle(3, 0xffd166, 0.92);
    card.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 24);

    const heading = this.add.text(px, py - panelH / 2 + 40, '🎅 How to Play', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: isPortrait ? '34px' : '40px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const controlsText = this.add.text(
      px - panelW / 2 + 26,
      py - panelH / 2 + 80,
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
        wordWrap: { width: panelW - 52 },
        lineSpacing: 5
      }
    );

    const puTitle = this.add.text(px - panelW / 2 + 26, py + 58, 'FESTIVE POWER-UPS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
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
      const iy = py + 96 + row * 40;
      const icon = this.add.image(ix, iy, POWERUP_CONFIG[item.type].key).setScale(0.46);
      const label = this.add.text(ix + 24, iy, item.desc, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: isPortrait ? '14px' : '15px',
        color: '#f8fafc'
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
