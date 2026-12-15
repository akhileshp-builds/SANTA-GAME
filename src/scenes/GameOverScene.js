import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Displays run summary (final score, collected gifts, localStorage high score,
 * distance & zone reached) with Play Again and Main Menu navigation.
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

    this.backdrop = new WinterBackdrop(this, { showLights: true, snowCount: 65 });

    // Festive Santa & Tree beside the summary card
    this.add.image(155, GROUND_Y + 6, 'obs-tree').setOrigin(0.5, 1).setScale(1.18).setDepth(14);
    this.add.image(GAME_WIDTH - 165, GROUND_Y + 6, 'obs-snowman').setOrigin(0.5, 1).setScale(1.05).setDepth(14);

    // Summary Card
    const cardW = 590;
    const cardH = 470;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2 - 12;

    const card = this.add.graphics().setDepth(30);
    card.fillStyle(0x0b192e, 0.9);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
    card.lineStyle(3, 0xffd166, 0.9);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);

    // Title
    this.add.text(cx, cy - 190, 'GAME OVER', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: '56px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#9b0d1e',
      strokeThickness: 6
    }).setOrigin(0.5).setDepth(31);

    this.add.text(cx, cy - 138, this.summary.reason, {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#bae6fd'
    }).setOrigin(0.5).setDepth(31);

    // New High Score Badge
    if (this.summary.isNewHighScore && this.summary.score > 0) {
      const badge = this.add.text(cx, cy - 102, '✨ NEW HIGH SCORE! ✨', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#071324',
        backgroundColor: '#ffd166',
        padding: { x: 14, y: 5 }
      }).setOrigin(0.5).setDepth(32);

      this.tweens.add({
        targets: badge,
        scale: 1.07,
        duration: 520,
        yoyo: true,
        repeat: -1
      });
    }

    // Score & Stats Grid
    const rows = [
      { label: 'FINAL SCORE', value: this.summary.score.toLocaleString(), color: '#ffd166' },
      { label: 'BEST SCORE', value: this.summary.highScore.toLocaleString(), color: '#fef08a' },
      { label: 'GIFTS COLLECTED', value: `${this.summary.gifts} 🎁`, color: '#4ade80' },
      { label: 'DISTANCE TRAVELED', value: `${this.summary.distance} m`, color: '#38bdf8' },
      { label: 'ZONE REACHED', value: this.summary.zoneName, color: '#e2e8f0' }
    ];

    rows.forEach((row, idx) => {
      const ry = cy - 50 + idx * 42;
      const rowBg = this.add.graphics().setDepth(30);
      rowBg.fillStyle(0x162b4a, 0.72);
      rowBg.fillRoundedRect(cx - 245, ry - 16, 490, 34, 10);

      this.add.text(cx - 226, ry, row.label, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#93c5fd'
      }).setOrigin(0, 0.5).setDepth(31);

      this.add.text(cx + 226, ry, row.value, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: row.color
      }).setOrigin(1, 0.5).setDepth(31);
    });

    // Buttons
    createFestiveButton(this, {
      x: cx - 130,
      y: cy + 178,
      width: 230,
      height: 54,
      label: '↻  PLAY AGAIN',
      fillColor: 0xd90429,
      hoverColor: 0xf43f5e,
      borderColor: 0xffd166,
      fontSize: '21px',
      onClick: () => {
        this.cameras.main.fadeOut(220, 7, 19, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene');
        });
      }
    }).setDepth(35);

    createFestiveButton(this, {
      x: cx + 130,
      y: cy + 178,
      width: 230,
      height: 54,
      label: '🏠  MAIN MENU',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      borderColor: 0xbae6fd,
      fontSize: '20px',
      onClick: () => {
        this.cameras.main.fadeOut(220, 7, 19, 36);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('MainMenuScene');
        });
      }
    }).setDepth(35);

    this.cameras.main.fadeIn(260, 7, 19, 36);
  }

  update(time, delta) {
    this.backdrop.update(delta, time, 90);
  }
}
