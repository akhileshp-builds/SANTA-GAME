import Phaser from 'phaser';
import { getGroundY } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Responsive Game Over screen displaying run summary and Play Again / Main Menu.
 */
export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.summary = {
      reason: data?.reason || 'Adventure Complete!',
      score: data?.score ?? 0,
      highScore: data?.highScore ?? 0,
      gifts: data?.gifts ?? 0,
      coins: data?.coins ?? 0,
      distance: data?.distance ?? 0,
      zoneName: data?.zoneName || 'North Pole Outskirts',
      isNewHighScore: Boolean(data?.isNewHighScore)
    };
  }

  create() {
    const audioManager = this.registry.get('audioManager');
    audioManager.bindUnlock(this);

    const w = this.scale.width;
    const h = this.scale.height;
    const groundY = getGroundY(h);
    const isPortrait = w < 900;

    this.backdrop = new WinterBackdrop(this, { showLights: true, snowCount: 65 });

    this.add.image(Math.min(155, w * 0.16), groundY + 6, 'obs-tree').setOrigin(0.5, 1).setScale(isPortrait ? 0.95 : 1.18).setDepth(14);
    this.add.image(w - Math.min(165, w * 0.16), groundY + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(isPortrait ? 0.9 : 1.05).setDepth(14);

    const cardW = Math.min(600, w - 36);
    const cardH = isPortrait ? 572 : 526;
    const cx = w / 2;
    const cy = h / 2 - (isPortrait ? 14 : 6);

    const cardGroup = this.add.container(0, 0).setDepth(30).setAlpha(0).setScale(0.94);

    const cardGlow = this.add.graphics();
    cardGlow.fillStyle(0xffd166, 0.08);
    cardGlow.fillRoundedRect(cx - cardW / 2 - 8, cy - cardH / 2 - 8, cardW + 16, cardH + 16, 32);

    const card = this.add.graphics();
    card.fillStyle(0x071429, 0.94);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
    card.lineStyle(3, 0xffd166, 0.92);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);

    const heading = this.add.text(cx, cy - cardH / 2 + 46, 'GAME OVER', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: isPortrait ? '48px' : '56px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#9b0d1e',
      strokeThickness: 6,
      resolution: 2
    }).setOrigin(0.5);

    const reasonText = this.add.text(cx, cy - cardH / 2 + 94, this.summary.reason, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#bae6fd',
      resolution: 2
    }).setOrigin(0.5);

    cardGroup.add([cardGlow, card, heading, reasonText]);

    if (this.summary.isNewHighScore && this.summary.score > 0) {
      const badge = this.add.text(cx, cy - cardH / 2 + 130, '✨ NEW HIGH SCORE! ✨', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#071324',
        backgroundColor: '#ffd166',
        padding: { x: 14, y: 5 }
      }).setOrigin(0.5);

      this.tweens.add({
        targets: badge,
        scale: 1.07,
        duration: 520,
        yoyo: true,
        repeat: -1
      });
      cardGroup.add(badge);
    }

    const rows = [
      { label: 'FINAL SCORE', value: this.summary.score.toLocaleString(), color: '#ffd166' },
      { label: 'BEST SCORE', value: this.summary.highScore.toLocaleString(), color: '#fef08a' },
      { label: 'GIFTS COLLECTED', value: `${this.summary.gifts} 🎁`, color: '#4ade80' },
      { label: 'DISTANCE', value: `${this.summary.distance} m`, color: '#38bdf8' },
      { label: 'ZONE REACHED', value: this.summary.zoneName, color: '#e2e8f0' }
    ];

    const rowW = cardW - 54;
    const startRowY = cy - cardH / 2 + 178;
    rows.forEach((row, idx) => {
      const ry = startRowY + idx * 42;
      const rowBg = this.add.graphics();
      rowBg.fillStyle(0x132746, 0.78);
      rowBg.fillRoundedRect(cx - rowW / 2, ry - 16, rowW, 34, 10);
      rowBg.lineStyle(1, 0x93c5fd, 0.16);
      rowBg.strokeRoundedRect(cx - rowW / 2, ry - 16, rowW, 34, 10);

      const lbl = this.add.text(cx - rowW / 2 + 16, ry, row.label, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#93c5fd',
        resolution: 2
      }).setOrigin(0, 0.5);

      const val = this.add.text(cx + rowW / 2 - 16, ry, row.value, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: row.color,
        resolution: 2
      }).setOrigin(1, 0.5);

      cardGroup.add([rowBg, lbl, val]);
    });

    const btnW = Math.min(236, (cardW - 60) / 2);
    const btnY = cy + cardH / 2 - 110;

    const playAgainBtn = createFestiveButton(this, {
      x: cx - btnW / 2 - 10,
      y: btnY,
      width: btnW,
      height: 52,
      label: '↻  PLAY AGAIN',
      fillColor: 0xd90429,
      hoverColor: 0xf43f5e,
      borderColor: 0xffd166,
      fontSize: isPortrait ? '18px' : '20px',
      glowAlpha: 0.16,
      onClick: () => {
        this.cameras.main.fadeOut(220, 7, 19, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene');
        });
      }
    });

    const menuBtn = createFestiveButton(this, {
      x: cx + btnW / 2 + 10,
      y: btnY,
      width: btnW,
      height: 52,
      label: '🏠  MAIN MENU',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      borderColor: 0xbae6fd,
      fontSize: isPortrait ? '18px' : '19px',
      onClick: () => {
        this.cameras.main.fadeOut(220, 7, 19, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('MainMenuScene');
        });
      }
    });

    const exitBtn = createFestiveButton(this, {
      x: cx,
      y: btnY + 62,
      width: Math.min(260, cardW - 60),
      height: 46,
      label: '🚪  EXIT GAME',
      fillColor: 0x334155,
      hoverColor: 0x475569,
      borderColor: 0xcbd5e1,
      fontSize: '18px',
      onClick: () => this.game.events.emit('exit-to-hub')
    });

    cardGroup.add([playAgainBtn, menuBtn, exitBtn]);
    this.tweens.add({
      targets: cardGroup,
      alpha: 1,
      scale: 1,
      duration: 280,
      ease: 'Back.easeOut'
    });

    this.cameras.main.fadeIn(260, 7, 19, 36);

    this.onResize = () => {
      if (this.scene.isActive('GameOverScene')) {
        this.scene.restart(this.summary);
      }
    };
    this.scale.on('resize', this.onResize);
    this.events.once('shutdown', () => this.scale.off('resize', this.onResize));
  }

  update(time, delta) {
    this.backdrop.update(delta, time, 90);
  }
}
